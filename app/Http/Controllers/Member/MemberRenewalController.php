<?php

namespace App\Http\Controllers\Member;

use App\Http\Controllers\Controller;
use App\Models\MembershipPlan;
use App\Models\Member;
use App\Models\RenewalTransaction;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Illuminate\Support\Str;
use Carbon\Carbon;

class MemberRenewalController extends Controller
{
    /**
     * Tampilkan halaman pilih paket renewal
     */
    public function index()
    {
        $user = auth()->user();
        $member = $user->member;

        if (!$member) {
            return redirect()->route('member.dashboard')
                ->with('error', 'Member data not found');
        }

        // Ambil paket membership yang aktif (kecuali paket harian yang hanya untuk visitor)
        $plans = MembershipPlan::where('is_active', true)
            ->where('type', '!=', 'daily')
            ->orderBy('price')
            ->get()
            ->map(function ($plan) {
                return [
                    'id' => $plan->id,
                    'name' => $plan->name,
                    'description' => $plan->description,
                    'price' => $plan->price,
                    'price_formatted' => 'Rp ' . number_format($plan->price, 0, ',', '.'),
                    'duration_days' => $plan->duration_days,
                    'duration_formatted' => $this->formatDuration($plan->duration_days),
                    'features' => $plan->features ?? [],
                    'category' => $this->getPlanCategory($plan->name),
                ];
            });

        return Inertia::render('Member/Renew', [
            'member' => [
                'id' => $member->id,
                'name' => $member->name,
                'member_code' => $member->member_code,
                'member_type' => $member->member_type ?? 'umum',
                'current_plan' => $member->membershipPlan ? [
                    'id' => $member->membershipPlan->id,
                    'name' => $member->membershipPlan->name,
                ] : null,
                'current_expiry' => $member->membership_expiry?->isoFormat('DD MMMM YYYY'),
                'days_remaining' => $member->membership_expiry 
                    ? max(0, Carbon::now()->diffInDays($member->membership_expiry, false))
                    : 0,
            ],
            'plans' => $plans,
        ]);
    }

    /**
     * Hitung biaya renewal
     */
    public function calculate(Request $request)
    {
        $request->validate([
            'plan_id' => 'required|exists:membership_plans,id',
        ]);

        $user = auth()->user();
        $member = $user->member;
        $plan = MembershipPlan::findOrFail($request->plan_id);

        // Hitung tanggal expiry baru
        $currentExpiry = $member->membership_expiry ?? now();
        
        // Jika masih aktif, tambah dari tanggal expiry sekarang
        // Jika sudah expired, mulai dari hari ini
        $startDate = $currentExpiry->isPast() ? now() : $currentExpiry;
        $newExpiry = $startDate->copy()->addDays($plan->duration_days);

        $discount = 0;
        $discountReason = '';

        $total = $plan->price - $discount;

        return response()->json([
            'success' => true,
            'calculation' => [
                'plan' => [
                    'id'              => $plan->id,
                    'name'            => $plan->name,
                    'price'           => $plan->price,
                    'price_formatted' => 'Rp ' . number_format($plan->price, 0, ',', '.'),
                ],
                'current_expiry'     => $member->membership_expiry?->isoFormat('DD MMMM YYYY'),
                'new_expiry'         => $newExpiry->isoFormat('DD MMMM YYYY'),
                'new_expiry_raw'     => $newExpiry->format('Y-m-d'),
                'discount'           => $discount,
                'discount_formatted' => 'Rp ' . number_format($discount, 0, ',', '.'),
                'discount_reason'    => $discountReason,
                'total'              => $total,
                'total_formatted'    => 'Rp ' . number_format($total, 0, ',', '.'),
                'duration_days'      => $plan->duration_days,
                'duration_formatted' => $this->formatDuration($plan->duration_days),
            ],
        ]);
    }

    /**
     * Proses renewal
     */
    public function process(Request $request)
    {
        $request->validate([
            'plan_id'        => 'required|exists:membership_plans,id',
            'amount'         => 'required|numeric',
            'payment_method' => 'required|in:midtrans',
        ]);

        $user   = auth()->user();
        $member = $user->member;
        $plan   = MembershipPlan::findOrFail($request->plan_id);

        // ✅ VALIDASI: Member Umum tidak boleh membeli paket Pelajar
        $isPelajarPlan = $this->getPlanCategory($plan->name) === 'pelajar';
        if ($isPelajarPlan && $member->member_type !== 'pelajar') {
            return response()->json([
                'success' => false,
                'message' => 'Paket Pelajar hanya tersedia untuk member yang terdaftar sebagai Pelajar. Hubungi admin untuk mengubah status keanggotaan Anda.',
            ], 403);
        }

        DB::beginTransaction();

        try {
            // Hitung tanggal expiry
            $currentExpiry = $member->membership_expiry ?? now();
            $startDate = $currentExpiry->isPast() ? now() : $currentExpiry;
            $newExpiry = $startDate->copy()->addDays($plan->duration_days);

            // Generate invoice number
            $invoiceNumber = 'REN-' . date('Ymd') . '-' . strtoupper(Str::random(6));

            // 1. BUAT RENEWAL TRANSACTION
            $renewal = RenewalTransaction::create([
                'member_id' => $member->id,
                'membership_plan_id' => $plan->id,
                'staff_id' => null, // self-service
                'start_date' => $startDate,
                'end_date' => $newExpiry,
                'amount' => $request->amount,
                'payment_method' => $request->payment_method,
                'status' => 'pending',
                'invoice_number' => $invoiceNumber,
                'notes' => 'Self renewal via member portal',
            ]);

            // 2. BUAT TRANSACTION UNTUK PAYMENT
            $transaction = Transaction::create([
                'uuid' => Str::uuid(),
                'transaction_code' => 'REN-' . date('Ymd') . '-' . Str::random(6),
                'type' => 'member_renewal',
                'status' => 'pending',
                'amount' => $request->amount,
                'total_amount' => $request->amount,
                'member_id' => $member->id,
                'user_id' => auth()->id(),
                'membership_plan_id' => $plan->id,
                'payment_method' => $request->payment_method,
                'customer_name' => $member->name,
                'customer_email' => $member->email,
                'customer_phone' => $member->phone,
                'renewal_transaction_id' => $renewal->id,
                'expired_at' => now()->addMinutes(16), // Akan diperbarui setelah token dibuat
                'metadata' => [
                    'renewal_months' => floor($plan->duration_days / 30),
                    'old_expiry_date' => $currentExpiry->format('Y-m-d'),
                    'new_expiry_date' => $newExpiry->format('Y-m-d'),
                ],
            ]);

            // 3. GENERATE MIDTRANS TOKEN
            $snapToken = $this->generateMidtransToken($transaction, $plan, $member);

            if (!$snapToken) {
                throw new \Exception('Failed to generate payment token');
            }

            $transaction->update([
                'snap_token' => $snapToken,
                'gateway_order_id' => $transaction->transaction_code,
            ]);

            $renewal->update([
                'midtrans_order_id' => $transaction->transaction_code,
                'midtrans_snap_token' => $snapToken,
            ]);

            DB::commit();

            return response()->json([
                'success' => true,
                'snap_token' => $snapToken,
                'transaction_id' => $transaction->id,
                'order_id' => $transaction->transaction_code,
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Self renewal error: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Renewal failed: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Generate Midtrans token
     */
    private function generateMidtransToken($transaction, $plan, $member)
    {
        try {
            \Midtrans\Config::$serverKey    = config('services.midtrans.server_key');
            \Midtrans\Config::$isProduction = config('services.midtrans.is_production', false);
            \Midtrans\Config::$isSanitized  = true;
            \Midtrans\Config::$is3ds        = true;

            // ✅ FIX: Matikan SSL verification di development (sama seperti PaymentController)
            // Tanpa ini, Midtrans API call gagal di localhost/Herd dengan SSL error
            if (!config('services.midtrans.is_production', false)) {
                \Midtrans\Config::$curlOptions = [
                    CURLOPT_SSL_VERIFYPEER => false,
                    CURLOPT_SSL_VERIFYHOST => false,
                    CURLOPT_HTTPHEADER     => [],
                    CURLOPT_TIMEOUT        => 8,  // Batas waktu 8 detik — cegah PHP timeout 30s
                ];
            } else {
                \Midtrans\Config::$curlOptions = [
                    CURLOPT_HTTPHEADER => [],
                    CURLOPT_TIMEOUT    => 10,
                ];
            }

            // ✅ FIX: Expiry 15 menit — sync dengan custom_expiry Midtrans
            $expiredAt = now()->addMinutes(15);
            $orderTime = now()->format('Y-m-d H:i:s O');

            $params = [
                'transaction_details' => [
                    'order_id'     => $transaction->transaction_code,
                    'gross_amount' => (int) $transaction->total_amount,
                ],
                'customer_details' => [
                    'first_name' => $member->name,
                    'email'      => $member->email ?? 'member@bandygym.com',
                    'phone'      => $member->phone ?? '081234567890',
                ],
                'item_details' => [
                    [
                        'id'       => 'renewal-' . $transaction->id,
                        'price'    => (int) $transaction->total_amount,
                        'quantity' => 1,
                        'name'     => 'Perpanjangan ' . $plan->name . ' - ' . $this->formatDuration($plan->duration_days),
                    ]
                ],
                'callbacks' => [
                    'finish' => route('member.renew.finish'),
                ],
                // Batasi waktu bayar 15 menit via Midtrans custom_expiry
                'custom_expiry' => [
                    'order_time'      => $orderTime,
                    'expiry_duration' => 15,
                    'unit'            => 'minute',
                ],
            ];

            // Retry loop: coba 3x saat network error (CURL timeout, dll)
            $snapToken  = null;
            $lastError  = null;
            $maxRetries = 3;

            for ($attempt = 1; $attempt <= $maxRetries; $attempt++) {
                try {
                    $snapToken = \Midtrans\Snap::getSnapToken($params);
                    break; // berhasil, keluar dari loop
                } catch (\Exception $e) {
                    $lastError = $e;
                    Log::warning("Midtrans token attempt {$attempt}/{$maxRetries} failed: " . $e->getMessage());

                    if ($attempt < $maxRetries) {
                        sleep(1); // tunggu 1 detik sebelum retry
                    }
                }
            }

            if (!$snapToken) {
                throw $lastError ?? new \Exception('Failed after ' . $maxRetries . ' attempts');
            }

            // Update expired_at di DB setelah token berhasil dibuat
            $transaction->update([
                'snap_token'       => $snapToken,
                'gateway_order_id' => $transaction->transaction_code,
                'expired_at'       => $expiredAt,
            ]);

            Log::info('Renewal Midtrans token created', [
                'transaction_id' => $transaction->id,
                'expired_at'     => $expiredAt->toDateTimeString(),
            ]);


            return $snapToken;

        } catch (\Exception $e) {
            Log::error('Midtrans token error (MemberRenewalController): ' . $e->getMessage());
            return null;
        }
    }

    /**
     * Handle finish payment (redirect dari Midtrans)
     */
    public function finish(Request $request)
    {
        $orderId = $request->order_id;
        $transaction = Transaction::where('transaction_code', $orderId)->first();

        if (!$transaction) {
            return redirect()->route('member.dashboard')
                ->with('error', 'Transaction not found');
        }

        return redirect()->route('payment.success', ['transaction' => $transaction->id]);
    }

    /**
     * Format durasi
     */
    private function formatDuration($days)
    {
        if ($days >= 365) {
            $years = floor($days / 365);
            return $years . ' Tahun';
        } elseif ($days >= 30) {
            $months = floor($days / 30);
            return $months . ' Bulan';
        } else {
            return $days . ' Hari';
        }
    }

    /**
     * Tentukan kategori paket berdasarkan nama
     */
    private function getPlanCategory(string $name): string
    {
        $lower = strtolower($name);
        if (str_contains($lower, 'pelajar')) {
            return 'pelajar';
        }
        return 'umum';
    }
}