<?php

namespace App\Http\Controllers;

use App\Models\Member;
use App\Models\MembershipPlan;
use App\Models\RenewalTransaction;
use App\Models\Invoice;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Carbon\Carbon;
use Illuminate\Support\Str;

class RenewalController extends Controller
{
    // Search member for renewal
    public function search(Request $request)
    {
        try {
            $request->validate([
                'card_number' => 'required|string|min:2|max:255',
            ]);

            $query = trim($request->card_number);

            // Search by card_number, member_code, name, dan phone
            $members = Member::query()
                ->where(function ($q) use ($query) {
                    $q->where('card_number', 'LIKE', "%{$query}%")
                        ->orWhere('member_code', 'LIKE', "%{$query}%")
                        ->orWhere('name', 'LIKE', "%{$query}%")
                        ->orWhere('phone', 'LIKE', "%{$query}%");
                })
                ->with(['membershipPlan'])
                ->orderBy('created_at', 'desc')
                ->take(10)
                ->get();

            if ($members->isEmpty()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Member tidak ditemukan. Periksa nomor kartu atau nama.',
                    'results' => []
                ]);
            }

            $formattedMembers = $members->map(function ($member) {
                return $this->formatMemberData($member);
            });

            // If only one result, auto-select
            if ($members->count() === 1) {
                return response()->json([
                    'success' => true,
                    'message' => 'Member ditemukan!',
                    'member' => $formattedMembers->first(),
                    'results' => []
                ]);
            }

            return response()->json([
                'success' => true,
                'message' => 'Ditemukan ' . $members->count() . ' member',
                'member' => null,
                'results' => $formattedMembers
            ]);

        } catch (\Exception $e) {
            Log::error('Member search error: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Terjadi kesalahan sistem. Silakan coba lagi.',
                'results' => []
            ], 500);
        }
    }

    // Calculate renewal
    public function calculate(Request $request)
    {
        try {
            $request->validate([
                'member_id' => 'required|exists:members,id',
                'plan_id' => 'required|exists:membership_plans,id',
            ]);

            $member = Member::with(['membershipPlan'])->findOrFail($request->member_id);
            $plan = MembershipPlan::findOrFail($request->plan_id);

            // Calculate dates
            $currentExpiry = $member->membership_expiry ?? now();
            if ($currentExpiry instanceof \Illuminate\Support\Carbon) {
                $currentExpiry = Carbon::parse($currentExpiry);
            }

            if ($currentExpiry->isPast()) {
                $startDate = now();
            } else {
                $startDate = $currentExpiry;
            }

            $newExpiry = $startDate->copy()->addDays($plan->duration_days);

            // Calculate amount
            $subtotal = $plan->price;
            $tax = 0; // No tax for now
            $total = $subtotal + $tax;

            // Check for member discounts
            $discount = 0;
            $discountReason = '';

            $isPelajarPlan = str_contains(strtolower($plan->name), 'pelajar');
            if ($isPelajarPlan) {
                $discount = $subtotal * 0.1; // 10% diskon pelajar
                $discountReason = 'Diskon Pelajar (10%)';
            }

            $finalTotal = $total - $discount;

            return response()->json([
                'success' => true,
                'calculation' => [
                    'member' => $this->formatMemberData($member),
                    'plan' => [
                        'id' => $plan->id,
                        'name' => $plan->name,
                        'description' => $plan->description,
                        'duration_days' => $plan->duration_days,
                        'duration_formatted' => $this->formatDuration($plan->duration_days),
                        'price' => $plan->price,
                        'price_formatted' => 'Rp ' . number_format((float) $plan->price, 0, ',', '.'),
                    ],
                    'dates' => [
                        'current_expiry' => $member->membership_expiry ? $member->membership_expiry->format('Y-m-d') : null,
                        'current_expiry_formatted' => $member->membership_expiry ? $member->membership_expiry->isoFormat('D MMMM YYYY') : 'Tidak ada',
                        'start_date' => $startDate->format('Y-m-d'),
                        'new_expiry' => $newExpiry->format('Y-m-d'),
                        'new_expiry_formatted' => $newExpiry->isoFormat('D MMMM YYYY'),
                        'days_added' => $plan->duration_days,
                    ],
                    'pricing' => [
                        'subtotal' => $subtotal,
                        'subtotal_formatted' => 'Rp ' . number_format((float) $subtotal, 0, ',', '.'),
                        'tax' => $tax,
                        'tax_formatted' => 'Rp ' . number_format($tax, 0, ',', '.'),
                        'discount' => $discount,
                        'discount_formatted' => 'Rp ' . number_format($discount, 0, ',', '.'),
                        'discount_reason' => $discountReason,
                        'total' => $finalTotal,
                        'total_formatted' => 'Rp ' . number_format($finalTotal, 0, ',', '.'),
                    ],
                ]
            ]);

        } catch (\Exception $e) {
            Log::error('Calculate renewal error: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Gagal menghitung renewal: ' . $e->getMessage()
            ], 500);
        }
    }

    // Process renewal
// Process renewal - PERBAIKI VERSION
    public function renew(Request $request)
    {
        DB::beginTransaction();

        try {
            $request->validate([
                'member_id' => 'required|exists:members,id',
                'plan_id' => 'required|exists:membership_plans,id',
                'payment_method' => 'required|in:cash,online',
                'notes' => 'nullable|string|max:500',
            ]);

            // ===== Ambil data =====
            $member = Member::findOrFail($request->member_id);
            $plan = MembershipPlan::findOrFail($request->plan_id);

            // ===== Validasi status member =====
            // Hanya block member yang SUSPENDED
            // Member expired (status='active' tapi expiry sudah lewat) BOLEH diperpanjang
            if ($member->status === 'suspended') {
                throw new \Exception('Member dalam status SUSPENDED. Hubungi admin untuk membuka blokir.');
            }

            if (!in_array($member->status, ['active', 'inactive', 'expired'])) {
                throw new \Exception('Member tidak dapat diperpanjang. Status tidak dikenali: ' . $member->status);
            }

            // ===== Hitung tanggal =====
            $currentExpiry = $member->membership_expiry ?? now();
            $startDate = $currentExpiry->isPast() ? now() : $currentExpiry;
            $newExpiry = $startDate->copy()->addDays($plan->duration_days);

            // ===== Hitung harga =====
            $subtotal = $plan->price;
            $discount = 0;

            $isPelajarPlan = str_contains(strtolower($plan->name), 'pelajar');
            if ($isPelajarPlan) {
                $discount = $subtotal * 0.1;
            }

            $total = $subtotal - $discount;

            // ===== Invoice & status =====
            $invoiceNumber = $this->generateInvoiceNumber();
            $status = $request->payment_method === 'online' ? 'pending' : 'completed';

            // ===== ⭐⭐ CREATE TRANSACTION (NEW!) ⭐⭐ =====
            $transaction = Transaction::create([
                'uuid' => Str::uuid(),
                'transaction_code' => Transaction::generateCode('member_renewal'),
                'type' => 'member_renewal',
                'status' => $status,
                'amount' => $total,
                'total_amount' => $total,
                'member_id' => $member->id,
                'user_id' => auth()->id(),
                'membership_plan_id' => $plan->id,
                'payment_method' => $request->payment_method,
                'customer_name' => $member->name,
                'customer_email' => $member->email,
                'customer_phone' => $member->phone,
                'metadata' => [
                    'renewal_months' => floor($plan->duration_days / 30),
                    'old_expiry_date' => $currentExpiry->format('Y-m-d'),
                    'new_expiry_date' => $newExpiry->format('Y-m-d'),
                    'discount_amount' => $discount,
                    'discount_reason' => $member->member_type === 'pelajar' ? 'Pelajar 10%' : null,
                ],
                'expired_at' => now()->addHours(24),
            ]);

            // ===== Simpan renewal (EXISTING) =====
            $renewal = RenewalTransaction::create([
                'member_id' => $member->id,
                'membership_plan_id' => $plan->id,
                'staff_id' => auth()->id(),
                'start_date' => $startDate,
                'end_date' => $newExpiry,
                'amount' => $total,
                'payment_method' => $request->payment_method,
                'status' => $status,
                'invoice_number' => $invoiceNumber,
                'notes' => $request->notes,
                'transaction_id' => $transaction->id, // ⭐ LINK TO TRANSACTION
            ]);

            // ===== Simpan invoice =====
            $invoice = Invoice::create([
                'invoice_number' => $invoiceNumber,
                'renewal_transaction_id' => $renewal->id,
                'member_id' => $member->id,
                'transaction_id' => $transaction->id, // ⭐ LINK TO TRANSACTION
                'items' => json_encode([
                    [
                        'description' => $plan->name . ' Membership - ' . $this->formatDuration($plan->duration_days),
                        'quantity' => 1,
                        'unit_price' => $plan->price,
                        'total' => $plan->price,
                    ],
                ]),
                'subtotal' => $subtotal,
                'discount' => $discount,
                'tax' => 0,
                'total' => $total,
                'status' => $status === 'completed' ? 'paid' : 'pending',
                'due_date' => now()->addDays(7),
                'paid_at' => $status === 'completed' ? now() : null,
            ]);

            // ===== ONLINE PAYMENT =====
            if ($request->payment_method === 'online') {
                try {
                    $midtransData = $this->processMidtransPayment($transaction, $plan, $member);

                    $transaction->update([
                        'snap_token' => $midtransData['snap_token'],
                        'gateway_order_id' => $midtransData['order_id'],
                        'payment_gateway' => 'midtrans',
                    ]);

                    $renewal->update([
                        'midtrans_order_id' => $midtransData['order_id'],
                        'midtrans_snap_token' => $midtransData['snap_token'],
                        'midtrans_payment_type' => 'online',
                    ]);

                    DB::commit();

                    Log::info('Online renewal payment created:', [
                        'transaction_id' => $transaction->id,
                        'renewal_id' => $renewal->id,
                        'order_id' => $midtransData['order_id'],
                    ]);

                    $checkoutUrl = route('payment.checkout', ['transaction' => $transaction->id]);

                    // Kirim JSON untuk axios/AJAX, redirect untuk browser biasa
                    if ($request->wantsJson() || $request->ajax()) {
                        return response()->json([
                            'success' => true,
                            'redirect_url' => $checkoutUrl,
                            'message' => 'Silakan selesaikan pembayaran online.',
                        ]);
                    }

                    return redirect()->to($checkoutUrl);

                } catch (\Exception $e) {
                    DB::rollBack();
                    Log::error('Midtrans failed:', ['error' => $e->getMessage()]);

                    if ($request->wantsJson() || $request->ajax()) {
                        return response()->json([
                            'success' => false,
                            'message' => 'Payment gateway error: ' . $e->getMessage(),
                        ], 422);
                    }

                    return redirect()->route('kasir.index', ['tab' => 'renew'])
                        ->with('renewal_error', '❌ Payment gateway error: ' . $e->getMessage());
                }
            }

            // ===== CASH/QRIS/TRANSFER PAYMENT =====
            // Complete renewal untuk non-online payment
            $newMemberType = str_contains(strtolower($plan->name), 'pelajar') ? 'pelajar' : 'umum';
            $member->update([
                'membership_expiry' => $newExpiry,
                'membership_plan_id' => $plan->id,
                'status' => 'active',
                'last_checkin' => now(),
                'member_type' => $newMemberType,
            ]);

            $renewal->update([
                'status' => 'completed',
                'paid_at' => now(),
            ]);

            $transaction->update([
                'status' => 'completed',
                'paid_at' => now(),
            ]);

            if ($renewal->invoice) {
                $renewal->invoice->update([
                    'status' => 'paid',
                    'paid_at' => now(),
                ]);
            }

            DB::commit();

            $this->sendEmailReceipt($member, $renewal, $invoice);

            $successUrl = route('payment.success', ['transaction' => $transaction->id]);

            // Jika request dari axios/AJAX, kembalikan JSON
            if ($request->wantsJson() || $request->ajax()) {
                return response()->json([
                    'success' => true,
                    'redirect_url' => $successUrl,
                    'message' => 'Perpanjangan berhasil!',
                ]);
            }

            return redirect()->to($successUrl)
                ->with([
                    'invoice_number' => $invoiceNumber,
                    'member_name' => $member->name,
                    'member_code' => $member->member_code,
                    'plan_name' => $plan->name,
                    'duration' => $this->formatDuration($plan->duration_days),
                    'transaction_date' => ($transaction->paid_at ?? now())->isoFormat('D MMMM YYYY HH:mm'),
                    'new_expiry' => $newExpiry->isoFormat('D MMMM YYYY'),
                    'payment_method_formatted' => strtoupper($request->payment_method),
                    'staff_name' => auth()->user()?->name,
                    'discount' => (float) $discount,
                    'discount_formatted' => $discount > 0 ? ('Rp ' . number_format($discount, 0, ',', '.')) : 'Rp 0',
                    'total_formatted' => 'Rp ' . number_format($total, 0, ',', '.'),
                ]);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Renewal error: ' . $e->getMessage());

            if ($request->wantsJson() || $request->ajax()) {
                return response()->json([
                    'success' => false,
                    'message' => $e->getMessage(),
                ], 422);
            }

            return redirect()
                ->route('kasir.index', ['tab' => 'renew'])
                ->with('renewal_error', '❌ ' . $e->getMessage());
        }
    }

    // Process Midtrans payment
    private function processMidtransPayment($transaction, $plan, $member)
    {
        try {
            // FIX: Gunakan path 'services.midtrans' yang benar (sesuai config/services.php)
            \Midtrans\Config::$serverKey = config('services.midtrans.server_key');
            \Midtrans\Config::$clientKey = config('services.midtrans.client_key');
            \Midtrans\Config::$isProduction = config('services.midtrans.is_production', false);
            \Midtrans\Config::$isSanitized = true;
            \Midtrans\Config::$is3ds = true;

            // Gunakan transaction_code sebagai order_id
            $orderId = $transaction->transaction_code;

            $transactionDetails = [
                'order_id' => $orderId,
                'gross_amount' => (int) $transaction->total_amount,
            ];

            $customerDetails = [
                'first_name' => $member->name,
                'email' => $member->email ?? 'member@bandygym.com',
                'phone' => $member->phone ?? '081234567890',
            ];

            // Calculate months
            $months = $plan->duration_days >= 30 ? floor($plan->duration_days / 30) : 1;

            $itemDetails = [
                [
                    'id' => $plan->id,
                    'price' => (int) $transaction->total_amount,
                    'quantity' => 1,
                    'name' => 'Perpanjangan ' . $plan->name . ' - ' . $months . ' bulan',
                ]
            ];

            $snapToken = \Midtrans\Snap::getSnapToken([
                'transaction_details' => $transactionDetails,
                'customer_details' => $customerDetails,
                'item_details' => $itemDetails,
            ]);

            return [
                'snap_token' => $snapToken,
                'order_id' => $orderId,
                'client_key' => config('services.midtrans.client_key'),
            ];

        } catch (\Exception $e) {
            Log::error('Midtrans Error:', [
                'error' => $e->getMessage(),
                'transaction_id' => $transaction->id,
            ]);

            throw new \Exception('Midtrans payment failed: ' . $e->getMessage());
        }
    }

    // Generate invoice number
    private function generateInvoiceNumber()
    {
        $prefix = 'INV';
        $date = now()->format('Ymd');

        $lastInvoice = RenewalTransaction::where('invoice_number', 'like', $prefix . '-' . $date . '-%')
            ->orderBy('id', 'desc')
            ->first();

        $sequence = 1;
        if ($lastInvoice) {
            $lastSequence = (int) substr($lastInvoice->invoice_number, -4);
            $sequence = $lastSequence + 1;
        }

        return $prefix . '-' . $date . '-' . str_pad($sequence, 4, '0', STR_PAD_LEFT);
    }

    // Format member data
    private function formatMemberData($member)
    {
        $currentExpiry = $member->membership_expiry;
        $isExpired = $currentExpiry ? $currentExpiry->isPast() : true;
        $daysUntilExpiry = $currentExpiry ? $currentExpiry->diffInDays(now(), false) * -1 : -999;

        return [
            'id' => $member->id,
            'name' => $member->name,
            'email' => $member->email,
            'phone' => $member->phone,
            'member_code' => $member->member_code,
            'card_number' => $member->card_number,
            'member_type' => $member->member_type,
            'photo_url' => $member->photo_url,
            'status' => $member->status,
            'is_active' => $member->isActive(),
            'current_plan' => $member->membershipPlan ? $member->membershipPlan->name : 'Tidak ada',
            'current_expiry' => $currentExpiry ? $currentExpiry->format('Y-m-d') : null,
            'current_expiry_formatted' => $currentExpiry ? $currentExpiry->isoFormat('D MMMM YYYY') : 'Tidak ada',
            'is_expired' => $isExpired,
            'days_until_expiry' => $daysUntilExpiry,
            'days_until_expiry_formatted' => $daysUntilExpiry > 0 ?
                $daysUntilExpiry . ' hari lagi' :
                ($daysUntilExpiry === 0 ? 'Hari ini' : 'EXPIRED'),
        ];
    }

    // Format duration
    private function formatDuration($days)
    {
        if ($days >= 365) {
            $years = floor($days / 365);
            $remainingDays = $days % 365;
            if ($remainingDays > 0) {
                $months = floor($remainingDays / 30);
                return $years . ' Tahun' . ($months > 0 ? ' ' . $months . ' Bulan' : '');
            }
            return $years . ' Tahun';
        } elseif ($days >= 30) {
            $months = floor($days / 30);
            $remainingDays = $days % 30;
            if ($remainingDays > 0) {
                return $months . ' Bulan ' . $remainingDays . ' Hari';
            }
            return $months . ' Bulan';
        } else {
            return $days . ' Hari';
        }
    }

    // Send email receipt
    private function sendEmailReceipt($member, $renewal, $invoice)
    {
        try {
            // Check if member has email
            if (!$member->email) {
                return;
            }

            // Prepare email data
            $emailData = [
                'member_name' => $member->name,
                'invoice_number' => $renewal->invoice_number,
                'plan_name' => $renewal->plan->name,
                'duration' => $this->formatDuration($renewal->plan->duration_days),
                'new_expiry' => $renewal->end_date->isoFormat('D MMMM YYYY'),
                'amount' => $renewal->amount,
                'amount_formatted' => 'Rp ' . number_format($renewal->amount, 0, ',', '.'),
                'payment_method' => $renewal->payment_method,
                'transaction_date' => $renewal->created_at->isoFormat('D MMMM YYYY HH:mm'),
            ];

            // Send email (implement your email service here)
            // Mail::to($member->email)->send(new RenewalReceiptMail($emailData));

            Log::info('Email receipt prepared for: ' . $member->email);

        } catch (\Exception $e) {
            Log::error('Email sending error: ' . $e->getMessage());
        }
    }

    // Get recent renewals
// Di RenewalController::recent()
    public function recent(Request $request)
    {
        try {
            // Tampilkan SEMUA status, bukan hanya completed
            $recentRenewals = RenewalTransaction::with(['member', 'plan', 'staff'])
                ->orderBy('created_at', 'desc')
                ->take(10)
                ->get()
                ->map(function ($renewal) {
                    $statusColor = $renewal->status === 'completed' ? 'text-green-600' :
                        ($renewal->status === 'pending' ? 'text-yellow-600' : 'text-red-600');

                    return [
                        'id' => $renewal->id,
                        'invoice_number' => $renewal->invoice_number,
                        'member_name' => $renewal->member->name ?? 'Unknown',
                        'plan_name' => $renewal->plan->name ?? 'Unknown',
                        'amount_formatted' => 'Rp ' . number_format($renewal->amount, 0, ',', '.'),
                        'payment_method' => strtoupper($renewal->payment_method),
                        'status' => $renewal->status,
                        'status_color' => $statusColor,
                        'date' => $renewal->created_at->isoFormat('D MMM HH:mm'),
                        'staff_name' => $renewal->staff->name ?? 'System',
                    ];
                });

            return response()->json([
                'success' => true,
                'recent_renewals' => $recentRenewals
            ]);

        } catch (\Exception $e) {
            Log::error('Get recent renewals error: ' . $e->getMessage());
            return response()->json(['success' => false, 'recent_renewals' => []]);
        }
    }

    // Get renewal statistics
    public function stats(Request $request)
    {
        try {
            $today = now()->startOfDay();
            $tomorrow = now()->addDay()->startOfDay();

            // Today's renewals count
            $todayRenewals = RenewalTransaction::where('status', 'completed')
                ->whereBetween('created_at', [$today, $tomorrow])
                ->count();

            // Pending renewals (online payments)
            $pendingRenewals = RenewalTransaction::where('status', 'pending')
                ->count();

            // Today's revenue
            $todayRevenue = RenewalTransaction::where('status', 'completed')
                ->whereBetween('created_at', [$today, $tomorrow])
                ->sum('amount');

            return response()->json([
                'success' => true,
                'stats' => [
                    'today' => $todayRenewals,
                    'pending' => $pendingRenewals,
                    'revenue' => (float) $todayRevenue,
                    'revenue_formatted' => 'Rp ' . number_format($todayRevenue, 0, ',', '.'),
                ]
            ]);

        } catch (\Exception $e) {
            Log::error('Get stats error: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'stats' => [
                    'today' => 0,
                    'pending' => 0,
                    'revenue' => 0,
                    'revenue_formatted' => 'Rp 0',
                ],
                'error' => $e->getMessage()
            ], 500);
        }
    }

    private function completeRenewal($renewal, $member, $plan, $newExpiry)
    {
        DB::beginTransaction();
        try {
            $renewal->update([
                'status' => 'completed',
                'paid_at' => now(),
            ]);

            $member->update([
                'membership_expiry' => $newExpiry,
                'membership_plan_id' => $plan->id,
                'status' => 'active',
            ]);

            if ($renewal->invoice) {
                $renewal->invoice->update([
                    'status' => 'paid',
                    'paid_at' => now(),
                ]);
            }

            DB::commit();
            return true;

        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    private function handlePaymentSuccess($transaction, $payable, $request)
    {
        // Update transaction
        $transaction->update([
            'status' => 'completed',
            'payment_method' => 'midtrans',
            'gateway_transaction_id' => $request->transaction_id,
            'gateway_payment_type' => $request->payment_type,
            'gateway_response' => json_encode($request->all()),
            'paid_at' => now(),
        ]);

        // RenewalController hanya menangani type member_renewal
        if ($transaction->type === 'member_renewal') {
            $this->completeMemberRenewal($transaction);
        } else {
            Log::warning('RenewalController::handlePaymentSuccess called with unexpected type: ' . $transaction->type);
        }
    }

    private function completeMemberRenewal($transaction)
    {
        DB::beginTransaction();

        try {
            // Cari renewal yang terkait
            $renewal = RenewalTransaction::where('transaction_id', $transaction->id)->first();

            if ($renewal && $transaction->member) {
                // Update renewal
                $renewal->update([
                    'status' => 'completed',
                    'paid_at' => now(),
                    'midtrans_order_id' => $transaction->gateway_order_id,
                    'midtrans_snap_token' => $transaction->snap_token,
                ]);

                // Update member + sync member_type berdasarkan plan baru
                $newPlan = MembershipPlan::find($transaction->membership_plan_id);
                $newMemberType = $newPlan && str_contains(strtolower($newPlan->name), 'pelajar') ? 'pelajar' : 'umum';
                $transaction->member->update([
                    'membership_expiry' => $renewal->end_date,
                    'membership_plan_id' => $transaction->membership_plan_id,
                    'status' => 'active',
                    'member_type' => $newMemberType,
                ]);

                // Update invoice jika ada
                if ($renewal->invoice) {
                    $renewal->invoice->update([
                        'status' => 'paid',
                        'paid_at' => now(),
                    ]);
                }

                Log::info('Renewal completed via callback:', [
                    'transaction_id' => $transaction->id,
                    'renewal_id' => $renewal->id,
                    'member_id' => $transaction->member_id,
                ]);
            }

            DB::commit();

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Renewal completion error: ' . $e->getMessage());
            throw $e;
        }
    }


    /**
     * GET /renewal/expired-members
     * Daftar member yang sudah expired atau akan expired dalam 7 hari
     */
    public function expiredMembers()
    {
        try {
            $today = Carbon::today();

            $members = Member::with(['membershipPlan'])
                ->where(function ($q) use ($today) {
                    $q->whereDate('membership_expiry', '<', $today)          // sudah expired
                        ->orWhereDate('membership_expiry', '<=', $today->copy()->addDays(7)); // akan expired 7 hari
                })
                ->whereIn('status', ['active', 'expired'])
                ->orderByRaw("CASE WHEN membership_expiry < ? THEN 0 ELSE 1 END", [$today]) // expired dulu
                ->orderBy('membership_expiry', 'asc')
                ->take(30)
                ->get()
                ->map(function ($m) use ($today) {
                    $expiry = $m->membership_expiry ? Carbon::parse($m->membership_expiry) : null;
                    $isExpired = $expiry && $expiry->lt($today);
                    $daysUntilExpiry = $expiry ? (int) $today->diffInDays($expiry, false) : null;

                    return [
                        'id' => $m->id,
                        'name' => $m->name,
                        'member_code' => $m->member_code,
                        'card_number' => $m->card_number,
                        'phone' => $m->phone,
                        'photo_url' => $m->photo_url ?? null,
                        'status' => $m->status,
                        'is_expired' => $isExpired,
                        'days_until_expiry' => $daysUntilExpiry, // negatif = sudah expired N hari lalu
                        'membership_expiry_formatted' => $expiry ? $expiry->format('d M Y') : '-',
                        'membership_plan_name' => $m->membershipPlan?->name ?? '-',
                        'member_type' => $m->member_type ?? 'regular',
                    ];
                });

            return response()->json([
                'success' => true,
                'members' => $members,
            ]);
        } catch (\Exception $e) {
            Log::error('expiredMembers error: ' . $e->getMessage());
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

}
