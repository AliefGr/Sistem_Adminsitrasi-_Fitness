<?php

namespace App\Http\Controllers;

use App\Models\DailyVisitor;
use App\Models\Member;
use App\Models\MemberCheckin;
use App\Models\MembershipPlan;
use App\Models\RenewalTransaction;
use App\Models\Invoice;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use Inertia\Inertia;

class KasirController extends Controller
{
    public function index(Request $request)
    {
        // 🔥 1. GET ACTIVE MEMBERSHIP PLANS (UNTUK RENEWAL TAB)
        // GUNAKAN 'is_active' BUKAN 'status' karena migrasi kamu pakai is_active
        $membershipPlans = MembershipPlan::whereIn('type', ['monthly', 'quarterly', 'yearly'])
            ->where('is_active', true)
            ->orderBy('duration_days')
            ->get()
            ->map(function ($plan) {
                return [
                    'id' => $plan->id,
                    'name' => $plan->name,
                    'description' => $plan->description ?? $plan->name . ' Membership',
                    'price' => $plan->price,
                    'duration_days' => $plan->duration_days,
                    'price_formatted' => 'Rp ' . number_format($plan->price, 0, ',', '.'),
                    'duration_formatted' => $this->formatDuration($plan->duration_days),
                    'features' => $plan->features ? json_decode($plan->features, true) : [],
                    'is_active' => $plan->is_active,
                ];
            });

        // 🔥 2. GET DAILY VISITOR PLANS
        $dailyPlans = MembershipPlan::where('type', 'daily')
            ->where('is_active', true) // ✅ PAKAI is_active
            ->orderBy('price')
            ->get()
            ->map(function ($plan) {
                return [
                    'id' => $plan->id,
                    'name' => $plan->name,
                    'price' => $plan->price,
                    'type' => $plan->type,
                    'features' => $plan->features ? json_decode($plan->features, true) : [],
                    'duration_days' => $plan->duration_days,
                    'price_formatted' => 'Rp ' . number_format($plan->price, 0, ',', '.'),
                    'is_active' => $plan->is_active, // ✅ TAMBAHKAN
                ];
            });

        // 🔥 3. TODAY'S STATS
        $todayMemberCheckinsCount = MemberCheckin::whereDate('check_in_time', today())->count();
        $todayDailyVisitorsCount = DailyVisitor::whereDate('check_in_time', today())->count();
        $todayRevenue = DailyVisitor::whereDate('check_in_time', today())->sum('price');

        // Hitung expired members
        $expiredMembersCount = Member::where(function ($query) {
            $query->where('status', 'active')
                ->orWhere('status', 'inactive');
        })
            ->whereDate('membership_expiry', '<', now())
            ->count();

        // Today's renewals
        $todayRenewalsCount = RenewalTransaction::whereDate('created_at', today())->count();
        $todayRenewalRevenue = RenewalTransaction::whereDate('created_at', today())->sum('amount');

        $pendingMembersCount = Member::where('status', 'pending')->count();

        $stats = [
            'today_member_checkins' => $todayMemberCheckinsCount,
            'today_daily_visitors'  => $todayDailyVisitorsCount,
            'today_revenue'         => $todayRevenue,
            'expired_members'       => $expiredMembersCount,
            'pending_members'       => $pendingMembersCount,
            'today_renewals'        => $todayRenewalsCount,
            'renewal_revenue'       => $todayRenewalRevenue,
            'total_revenue'         => $todayRevenue + $todayRenewalRevenue,
        ];

        // 🔥 4. TODAY'S VISITORS (DAILY TAB)
        $todayVisitors = DailyVisitor::with('staff')
            ->whereDate('check_in_time', today())
            ->orderBy('check_in_time', 'desc')
            ->get()
            ->map(function ($visitor) {
                return [
                    'id' => $visitor->id,
                    'visitor_name' => $visitor->visitor_name,
                    'visitor_type' => $visitor->visitor_type,
                    'price' => $visitor->price,
                    'price_formatted' => 'Rp ' . number_format($visitor->price, 0, ',', '.'),
                    'payment_method' => $visitor->payment_method,
                    'receipt_number' => $visitor->receipt_number,
                    'check_in_time' => $visitor->check_in_time->format('Y-m-d H:i:s'),
                    'check_in_time_formatted' => $visitor->check_in_time->format('H:i'),
                    'staff_name' => $visitor->staff->name ?? 'System',
                    'created_at' => $visitor->created_at->format('Y-m-d H:i:s'),
                    'created_at_formatted' => $visitor->created_at->format('H:i'),
                ];
            });

        // 🔥 5. TODAY'S MEMBER CHECK-INS (SCAN TAB)
        $todayMemberCheckins = MemberCheckin::with(['member', 'staff'])
            ->whereDate('check_in_time', today())
            ->orderBy('check_in_time', 'desc')
            ->get()
            ->map(function ($checkin) {
                return [
                    'id' => $checkin->id,
                    'member_id' => $checkin->member_id,
                    'member_name' => $checkin->member?->name ?? 'Unknown',
                    'member_code' => $checkin->member?->member_code ?? 'N/A',
                    'photo_url' => $checkin->member?->photo_url ?? null,
                    'membership_plan_name' => $checkin->member?->membershipPlan?->name ?? '-',
                    'staff_name' => $checkin->staff?->name ?? 'System',
                    'check_in_time' => $checkin->check_in_time->format('H:i'),
                    'check_in_time_full' => $checkin->check_in_time->format('Y-m-d H:i:s'),
                    'method' => $checkin->check_in_method,
                    'card_number' => $checkin->card_number,
                    'notes' => $checkin->notes,
                ];
            });

        // 🔥 6. TODAY'S RENEWALS (RENEWAL TAB STATS)
        $todayRenewals = [];

        // Cek dulu apakah tabel renewal_transactions ada
        if (Schema::hasTable('renewal_transactions')) {
            $todayRenewals = RenewalTransaction::with(['member', 'plan', 'staff'])
                ->whereDate('created_at', today())
                ->orderBy('created_at', 'desc')
                ->limit(10)
                ->get()
                ->map(function ($renewal) {
                    return [
                        'id' => $renewal->id,
                        'member_name' => $renewal->member->name ?? 'Unknown',
                        'plan_name' => $renewal->plan->name ?? 'Unknown',
                        'amount' => $renewal->amount,
                        'amount_formatted' => 'Rp ' . number_format($renewal->amount, 0, ',', '.'),
                        'invoice_number' => $renewal->invoice_number,
                        'payment_method' => $renewal->payment_method,
                        'new_expiry' => $renewal->end_date->format('d M Y'),
                        'staff_name' => $renewal->staff->name ?? 'System',
                        'created_at' => $renewal->created_at->format('H:i'),
                        'created_at_full' => $renewal->created_at->format('Y-m-d H:i:s'),
                    ];
                })->toArray();
        }

        // 🔥 7. SUMMARY DATA
        $summary = [
            'total_visitors' => $todayVisitors->count(),
            'revenue' => $todayVisitors->sum('price'),
            'revenue_formatted' => 'Rp ' . number_format($todayVisitors->sum('price'), 0, ',', '.'),
            'by_type' => $todayVisitors->groupBy('visitor_type')->map(function ($group) {
                return [
                    'count' => $group->count(),
                    'revenue' => $group->sum('price'),
                    'revenue_formatted' => 'Rp ' . number_format($group->sum('price'), 0, ',', '.'),
                ];
            })->toArray(),
        ];

        // 🔥 8. GATHER ALL FLASH MESSAGES
        $flashMessages = [
            // Daily Visitor Tab
            'success' => session('success'),
            'error' => session('error'),
            'receipt_number' => session('receipt_number'),
            'visitor_name' => session('visitor_name'),
            'price_formatted' => session('price_formatted'),
            'visitor_type' => session('visitor_type'),
            'amount' => session('amount'),

            // Scan Member Tab
            'scan_success' => session('scan_success'),
            'scan_error' => session('scan_error'),
            'scan_warning' => session('scan_warning'),
            'checkin_count_today' => session('checkin_count_today'),
            'member_info' => session('member_info'),
            'checkin_info' => session('checkin_info'),

            // Renewal Tab
            'renewal_success' => session('renewal_success'),
            'renewal_error' => session('renewal_error'),
            'invoice_data' => session('invoice_data'),
        ];

        // 🔥 9. GET ACTIVE TAB FROM REQUEST
        $activeTab = $request->get('tab', 'daily');

        // 🔥 10. RETURN ALL DATA TO INERTIA
        return Inertia::render('Kasir/Index', array_merge([
            'activeTab' => $activeTab,
            'stats' => $stats,
            'dailyPlans' => $dailyPlans,
            'todayVisitors' => $todayVisitors,
            'todayMemberCheckins' => $todayMemberCheckins,
            'todayRenewals' => $todayRenewals,
            'summary' => $summary,
            'membership_plans' => $membershipPlans,

            // Additional data for debugging
            'debug' => [
                'membership_plans_count' => $membershipPlans->count(),
                'daily_plans_count' => $dailyPlans->count(),
                'has_renewal_table' => Schema::hasTable('renewal_transactions'),
                'has_invoices_table' => Schema::hasTable('invoices'),
            ],
        ], $flashMessages));
    }

    /**
     * Real-time stats endpoint (JSON) — untuk polling dari frontend
     */
    public function stats()
    {
        $todayMemberCheckins = MemberCheckin::whereDate('check_in_time', today())->count();
        $todayDailyVisitors = DailyVisitor::whereDate('check_in_time', today())->count();
        $dailyVisitorRevenue = DailyVisitor::whereDate('check_in_time', today())->sum('price');
        $renewalRevenue = RenewalTransaction::whereDate('created_at', today())
            ->where('status', 'completed')->sum('amount');

        // Revenue dari registrasi member (transaction type member_registration, completed hari ini)
        $registrationRevenue = 0;
        if (class_exists(\App\Models\Transaction::class)) {
            $registrationRevenue = \App\Models\Transaction::where('type', 'member_registration')
                ->where('status', 'completed')
                ->whereDate('created_at', today())
                ->sum('total_amount');
        }

        $totalRevenue = $dailyVisitorRevenue + $renewalRevenue + $registrationRevenue;

        $expiredMembers = \App\Models\Member::whereIn('status', ['active', 'inactive'])
            ->whereDate('membership_expiry', '<', now())
            ->count();

        $todayRenewals = RenewalTransaction::whereDate('created_at', today())
            ->where('status', 'completed')->count();

        $pendingMembers = Member::where('status', 'pending')->count();

        return response()->json([
            'today_member_checkins'  => $todayMemberCheckins,
            'today_daily_visitors'   => $todayDailyVisitors,
            'today_revenue'          => $totalRevenue,
            'today_revenue_formatted'=> 'Rp ' . number_format($totalRevenue, 0, ',', '.'),
            'daily_visitor_revenue'  => $dailyVisitorRevenue,
            'renewal_revenue'        => $renewalRevenue,
            'registration_revenue'   => $registrationRevenue,
            'expired_members'        => $expiredMembers,
            'pending_members'        => $pendingMembers,
            'today_renewals'         => $todayRenewals,
            'generated_at'           => now()->format('H:i:s'),
        ]);
    }

    /**
     * Daftar member dengan status pending
     */
    public function pendingMembers()
    {
        $members = Member::with(['membershipPlan', 'transactions' => function ($q) {
                $q->where('type', 'member_registration')->latest()->limit(1);
            }])
            ->where('status', 'pending')
            ->latest()
            ->get()
            ->map(function ($m) {
                $transaction = $m->transactions->first();
                return [
                    'id'                    => $m->id,
                    'name'                  => $m->name,
                    'email'                 => $m->email,
                    'phone'                 => $m->phone,
                    'member_code'           => $m->member_code,
                    'card_number'           => $m->card_number,
                    'photo_url'             => $m->photo_url,
                    'payment_status'        => $m->payment_status,
                    'display_status'        => $m->getDisplayStatus(),
                    'membership_plan_name'  => $m->membershipPlan?->name ?? '-',
                    'membership_plan_price' => $m->membershipPlan ? 'Rp ' . number_format($m->membershipPlan->price, 0, ',', '.') : '-',
                    'join_date'             => $m->join_date?->format('d M Y'),
                    'transaction_id'        => $transaction?->id,
                    'transaction_code'      => $transaction?->transaction_code,
                    'snap_token'            => $transaction?->snap_token,
                    'payment_method'        => $transaction?->payment_method,
                    'checkout_url'          => $transaction ? route('payment.checkout', $transaction->id) : null,
                ];
            });

        return response()->json(['success' => true, 'members' => $members]);
    }

    /**
     * Konfirmasi pembayaran cash untuk member pending
     */
    public function confirmPendingCash(Member $member)
    {
        if ($member->status !== 'pending') {
            return response()->json(['success' => false, 'message' => 'Member bukan dalam status pending.'], 422);
        }

        \DB::beginTransaction();
        try {
            $member->update([
                'status'         => 'active',
                'payment_status' => 'paid',
            ]);

            // Tandai transaksi sebagai selesai
            $member->transactions()
                ->where('type', 'member_registration')
                ->where('status', 'pending')
                ->update(['status' => 'completed', 'paid_at' => now()]);

            \DB::commit();

            return response()->json([
                'success' => true,
                'message' => "✅ {$member->name} berhasil diaktifkan. Pembayaran cash dikonfirmasi.",
            ]);
        } catch (\Exception $e) {
            \DB::rollBack();
            \Log::error('Confirm pending cash error: ' . $e->getMessage());
            return response()->json(['success' => false, 'message' => 'Gagal mengaktifkan member.'], 500);
        }
    }

    /**
     * Batalkan registrasi member pending
     */
    public function cancelPending(Member $member)
    {
        if ($member->status !== 'pending') {
            return response()->json(['success' => false, 'message' => 'Member bukan dalam status pending.'], 422);
        }

        \DB::beginTransaction();
        try {
            $member->update([
                'status'         => 'inactive',
                'payment_status' => 'failed',
            ]);

            $member->transactions()
                ->where('type', 'member_registration')
                ->where('status', 'pending')
                ->update(['status' => 'failed']);

            \DB::commit();

            return response()->json([
                'success' => true,
                'message' => "❌ Registrasi {$member->name} dibatalkan.",
            ]);
        } catch (\Exception $e) {
            \DB::rollBack();
            \Log::error('Cancel pending error: ' . $e->getMessage());
            return response()->json(['success' => false, 'message' => 'Gagal membatalkan registrasi.'], 500);
        }
    }

    /**
     * Regenerate Midtrans snap token untuk member pending yang tokennya expired
     */
    public function regenerateToken(Member $member)
    {
        if ($member->status !== 'pending') {
            return response()->json(['success' => false, 'message' => 'Member bukan dalam status pending.'], 422);
        }

        // Cari transaksi terbaru milik member:
        // Bisa 'pending' (belum diproses) atau 'failed' (token expired → callback Midtrans ubah ke failed)
        $transaction = Transaction::where('member_id', $member->id)
            ->where('type', 'member_registration')
            ->whereIn('status', ['pending', 'failed'])
            ->latest()
            ->first();

        if (!$transaction) {
            // Fallback: cari transaksi apapun milik member ini
            $anyTransaction = Transaction::where('member_id', $member->id)
                ->where('type', 'member_registration')
                ->latest()
                ->first();

            $statusInfo = $anyTransaction
                ? "(status transaksi: {$anyTransaction->status})"
                : '(tidak ada transaksi sama sekali)';

            return response()->json([
                'success' => false,
                'message' => "Transaksi registrasi tidak ditemukan {$statusInfo}. Hubungi admin.",
            ], 404);
        }

        try {
            // Setup Midtrans
            \Midtrans\Config::$serverKey    = config('services.midtrans.server_key');
            \Midtrans\Config::$isProduction = config('services.midtrans.is_production', false);
            \Midtrans\Config::$isSanitized  = true;
            \Midtrans\Config::$is3ds        = true;

            // Fix CURL SSL di development (misal: Herd/localhost yang sering "Connection reset").
            // WAJIB sertakan CURLOPT_HTTPHEADER => [] karena Midtrans ApiRequestor
            // mengakses Config::$curlOptions[CURLOPT_HTTPHEADER] TANPA cek isset terlebih dulu
            // → jika tidak ada, PHP lempar "Undefined array key 10023" (CURLOPT_HTTPHEADER = 10023).
            if (!config('services.midtrans.is_production', false)) {
                \Midtrans\Config::$curlOptions = [
                    CURLOPT_SSL_VERIFYPEER => false,
                    CURLOPT_SSL_VERIFYHOST => false,
                    CURLOPT_HTTPHEADER     => [],   // wajib ada!
                ];
            }

            // Buat order_id baru — Midtrans TIDAK bisa reuse order_id yang sudah expired
            $newOrderId = 'REG-' . date('Ymd') . '-' . strtoupper(Str::random(6));

            $params = [
                'transaction_details' => [
                    'order_id'     => $newOrderId,
                    'gross_amount' => (int) $transaction->total_amount,
                ],
                'customer_details' => [
                    'first_name' => $member->name,
                    'email'      => $member->email ?? $transaction->customer_email ?? 'customer@example.com',
                    'phone'      => $member->phone ?? $transaction->customer_phone ?? '081234567890',
                ],
                'item_details' => [[
                    'id'       => 'registration-' . $transaction->id,
                    'price'    => (int) $transaction->total_amount,
                    'quantity' => 1,
                    'name'     => 'Pendaftaran Member Bandy Gym',
                ]],
                'callbacks' => [
                    'finish' => route('payment.finish'),
                ],
            ];

            $newSnapToken = \Midtrans\Snap::getSnapToken($params);

            // Update transaksi: reset status ke pending, pakai order_id baru
            $transaction->update([
                'status'           => 'pending',
                'snap_token'       => $newSnapToken,
                'transaction_code' => $newOrderId,
                'gateway_order_id' => $newOrderId,
                'expired_at'       => now()->addHours(24),
            ]);

            Log::info('Token regenerated for member', [
                'member_id'    => $member->id,
                'old_tx_status'=> $transaction->getOriginal('status'),
                'new_order_id' => $newOrderId,
            ]);

            return response()->json([
                'success'      => true,
                'checkout_url' => route('payment.checkout', $transaction->id),
                'message'      => 'Token baru berhasil dibuat. Mengarahkan ke halaman pembayaran...',
            ]);

        } catch (\Exception $e) {
            Log::error('Regenerate token error: ' . $e->getMessage(), [
                'member_id'      => $member->id,
                'transaction_id' => $transaction->id,
            ]);

            // Pesan yang lebih user-friendly untuk beberapa error umum
            $errorMsg = $e->getMessage();
            if (str_contains($errorMsg, 'CURL') || str_contains($errorMsg, 'Connection')) {
                $errorMsg = 'Tidak dapat terhubung ke Midtrans. Periksa koneksi internet server, lalu coba lagi.';
            } elseif (str_contains($errorMsg, 'Unauthorized') || str_contains($errorMsg, '401')) {
                $errorMsg = 'Server Key Midtrans tidak valid. Hubungi administrator.';
            } elseif (str_contains($errorMsg, 'duplicate')) {
                $errorMsg = 'Order ID duplikat. Coba refresh dan ulangi.';
            }

            return response()->json([
                'success' => false,
                'message' => 'Gagal membuat token pembayaran: ' . $errorMsg,
            ], 500);
        }
    }

    /**
     * Format duration for display
     */
    private function formatDuration($days)
    {
        if ($days >= 365) {
            $years = floor($days / 365);
            return $years . ' Tahun' . ($years > 1 ? '' : '');
        } elseif ($days >= 30) {
            $months = floor($days / 30);
            return $months . ' Bulan' . ($months > 1 ? '' : '');
        } elseif ($days >= 7) {
            $weeks = floor($days / 7);
            return $weeks . ' Minggu' . ($weeks > 1 ? '' : '');
        } else {
            return $days . ' Hari' . ($days > 1 ? '' : '');
        }
    }
}
