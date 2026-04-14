<?php

namespace App\Http\Controllers;

use App\Models\DailyVisitor;
use App\Models\Member;
use App\Models\MemberCheckin;
use App\Models\MembershipPlan;
use App\Models\RenewalTransaction;
use App\Models\Invoice;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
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

        $stats = [
            'today_member_checkins' => $todayMemberCheckinsCount,
            'today_daily_visitors' => $todayDailyVisitorsCount,
            'today_revenue' => $todayRevenue,
            'expired_members' => $expiredMembersCount,
            'today_renewals' => $todayRenewalsCount,
            'renewal_revenue' => $todayRenewalRevenue,
            'total_revenue' => $todayRevenue + $todayRenewalRevenue,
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

        return response()->json([
            'today_member_checkins' => $todayMemberCheckins,
            'today_daily_visitors' => $todayDailyVisitors,
            'today_revenue' => $totalRevenue,
            'today_revenue_formatted' => 'Rp ' . number_format($totalRevenue, 0, ',', '.'),
            'daily_visitor_revenue' => $dailyVisitorRevenue,
            'renewal_revenue' => $renewalRevenue,
            'registration_revenue' => $registrationRevenue,
            'expired_members' => $expiredMembers,
            'today_renewals' => $todayRenewals,
            'generated_at' => now()->format('H:i:s'),
        ]);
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
