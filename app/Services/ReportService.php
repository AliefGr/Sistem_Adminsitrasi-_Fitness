<?php

namespace App\Services;

use App\Models\Transaction;
use App\Models\Member;
use App\Models\DailyVisitor;
use App\Models\RenewalTransaction;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class ReportService
{
    public function getDashboardStats()
    {
        $today = Carbon::today();
        $thisMonth = Carbon::now()->startOfMonth();
        $thisYear = Carbon::now()->startOfYear();
        $lastMonth = Carbon::now()->subMonth()->startOfMonth();

        // Revenue stats
        $revenueThisMonth = $this->getRevenue($thisMonth, Carbon::now());
        $revenueLastMonth = $this->getRevenue($lastMonth, Carbon::now()->subMonth()->endOfMonth());
        
        $growth = $revenueLastMonth > 0 
            ? round((($revenueThisMonth - $revenueLastMonth) / $revenueLastMonth) * 100, 1)
            : 100;

        return [
            'revenue' => [
                'today' => $this->getRevenue($today, Carbon::tomorrow()),
                'month' => $revenueThisMonth,
                'year' => $this->getRevenue($thisYear, Carbon::now()),
                'growth' => $growth,
            ],
            'members' => [
                'total' => Member::count(),
                'active' => Member::where('status', 'active')->count(),
                'expired' => Member::where('status', 'expired')->count(),
                'pending' => Member::where('status', 'pending')->count(),
            ],
            'renewals' => [
                'today' => RenewalTransaction::whereDate('created_at', $today)->count(),
                'week' => RenewalTransaction::whereBetween('created_at', [Carbon::now()->startOfWeek(), Carbon::now()])->count(),
                'month' => RenewalTransaction::whereMonth('created_at', Carbon::now()->month)->count(),
            ],
            'visitors' => [
                'today' => DailyVisitor::whereDate('created_at', $today)->count(),
                'week' => DailyVisitor::whereBetween('created_at', [Carbon::now()->startOfWeek(), Carbon::now()])->count(),
                'avg_per_day' => $this->getAverageVisitorsPerDay(),
            ],
        ];
    }

    public function getRevenue($startDate, $endDate)
    {
        return Transaction::whereBetween('created_at', [$startDate, $endDate])
            ->where('status', 'completed')
            ->sum('total_amount');
    }

    public function getRevenueChartData($months = 6)
    {
        $data = [];
        for ($i = $months - 1; $i >= 0; $i--) {
            $date = Carbon::now()->subMonths($i);
            $revenue = Transaction::whereMonth('created_at', $date->month)
                ->whereYear('created_at', $date->year)
                ->where('status', 'completed')
                ->sum('total_amount');

            $data[] = [
                'month' => $date->format('M Y'),
                'revenue' => $revenue,
            ];
        }
        return $data;
    }

    public function getMemberChartData($months = 6)
    {
        $data = [];
        for ($i = $months - 1; $i >= 0; $i--) {
            $date = Carbon::now()->subMonths($i);
            $newMembers = Member::whereMonth('created_at', $date->month)
                ->whereYear('created_at', $date->year)
                ->count();

            $data[] = [
                'month' => $date->format('M Y'),
                'new_members' => $newMembers,
            ];
        }
        return $data;
    }

    public function getPaymentMethodStats()
    {
        $total = Transaction::where('status', 'completed')->count();
        
        if ($total == 0) {
            return [];
        }

        $rows = Transaction::where('status', 'completed')
            ->select('payment_method', DB::raw('count(*) as count'))
            ->groupBy('payment_method')
            ->get();

        // Gabungkan 'midtrans' dan 'online' jadi satu
        $merged = [];
        foreach ($rows as $item) {
            $label = $this->normalizePaymentMethod($item->payment_method);
            if (!isset($merged[$label])) {
                $merged[$label] = 0;
            }
            $merged[$label] += $item->count;
        }

        return collect($merged)->map(function ($count, $method) use ($total) {
            return [
                'method'     => $method,
                'count'      => $count,
                'percentage' => round(($count / $total) * 100, 1),
            ];
        })->values();
    }

    public function getRecentTransactions($limit = 10)
    {
        return Transaction::with(['member'])
            ->where('status', 'completed')
            ->orderBy('created_at', 'desc')
            ->limit($limit)
            ->get()
            ->map(function ($transaction) {
                return [
                    'id' => $transaction->id,
                    'code' => $transaction->transaction_code,
                    'type' => $transaction->type,
                    'member_name' => $transaction->member->name ?? 'Guest',
                    'amount' => $transaction->total_amount,
                    'amount_formatted' => 'Rp ' . number_format($transaction->total_amount, 0, ',', '.'),
                    'payment_method' => $transaction->payment_method,
                    'date' => $transaction->created_at->isoFormat('D MMM YYYY HH:mm'),
                ];
            });
    }

    public function getRecentMembers($limit = 10)
    {
        return Member::with(['membershipPlan'])
            ->orderBy('created_at', 'desc')
            ->limit($limit)
            ->get()
            ->map(function ($member) {
                return [
                    'id' => $member->id,
                    'code' => $member->member_code,
                    'name' => $member->name,
                    'plan' => $member->membershipPlan->name ?? 'Tidak ada',
                    'status' => $member->status,
                    'expiry' => $member->membership_expiry?->isoFormat('D MMM YYYY'),
                    'join_date' => $member->join_date->isoFormat('D MMM YYYY'),
                ];
            });
    }

    private function getAverageVisitorsPerDay()
    {
        $total = DailyVisitor::count();
        $days = DailyVisitor::select(DB::raw('COUNT(DISTINCT DATE(created_at)) as days'))->first()->days;
        
        return $days > 0 ? round($total / $days, 1) : 0;
    }
    
    /**
     * Get revenue stats berdasarkan filter tanggal
     */
    public function getRevenueStats($startDate, $endDate)
    {
        $transactions = Transaction::whereBetween('created_at', [$startDate, $endDate])
            ->where('status', 'completed')
            ->get();

        $totalRevenue = $transactions->sum('total_amount');
        $totalTransactions = $transactions->count();
        $avgTransaction = $totalTransactions > 0 ? $totalRevenue / $totalTransactions : 0;

        // Breakdown by type
        $byType = [
            'registration' => $transactions->where('type', 'member_registration')->sum('total_amount'),
            'renewal' => $transactions->where('type', 'member_renewal')->sum('total_amount'),
            'visitor' => $transactions->where('type', 'daily_visitor')->sum('total_amount'),
        ];

        // Breakdown by payment method — gabungkan 'midtrans' & 'online'
        $methodGroups = [];
        foreach ($transactions as $tx) {
            $label = $this->normalizePaymentMethod($tx->payment_method);
            if (!isset($methodGroups[$label])) {
                $methodGroups[$label] = ['method' => $label, 'total' => 0, 'count' => 0];
            }
            $methodGroups[$label]['total'] += $tx->total_amount;
            $methodGroups[$label]['count']++;
        }
        $byPaymentMethod = collect(array_values($methodGroups));

        // Growth compared to previous period
        $daysDiff = Carbon::parse($endDate)->diffInDays(Carbon::parse($startDate)) + 1;
        $previousStart = Carbon::parse($startDate)->subDays($daysDiff);
        $previousEnd = Carbon::parse($startDate)->subDay();
        
        $previousRevenue = Transaction::whereBetween('created_at', [$previousStart, $previousEnd])
            ->where('status', 'completed')
            ->sum('total_amount');

        $growth = $previousRevenue > 0 
            ? round((($totalRevenue - $previousRevenue) / $previousRevenue) * 100, 1)
            : 100;

        return [
            'total_revenue' => $totalRevenue,
            'total_transactions' => $totalTransactions,
            'average_transaction' => $avgTransaction,
            'by_type' => $byType,
            'by_payment_method' => $byPaymentMethod,
            'growth' => $growth,
            'formatted' => [
                'total_revenue' => 'Rp ' . number_format($totalRevenue, 0, ',', '.'),
                'average_transaction' => 'Rp ' . number_format($avgTransaction, 0, ',', '.'),
                'registration' => 'Rp ' . number_format($byType['registration'], 0, ',', '.'),
                'renewal' => 'Rp ' . number_format($byType['renewal'], 0, ',', '.'),
                'visitor' => 'Rp ' . number_format($byType['visitor'], 0, ',', '.'),
            ],
        ];
    }

    /**
     * Get revenue chart data (daily) untuk periode tertentu
     */
    public function getRevenueChartDataByDate($startDate, $endDate)
    {
        $results = Transaction::whereBetween('created_at', [$startDate, $endDate])
            ->where('status', 'completed')
            ->select(
                DB::raw('DATE(created_at) as date'),
                DB::raw('SUM(total_amount) as total'),
                DB::raw('COUNT(*) as count')
            )
            ->groupBy('date')
            ->orderBy('date')
            ->get();

        $chartData = [];
        $period = Carbon::parse($startDate)->daysUntil($endDate);

        foreach ($period as $date) {
            $dateStr = $date->format('Y-m-d');
            $dayData = $results->firstWhere('date', $dateStr);
            
            $chartData[] = [
                'date' => $date->isoFormat('D MMM'),
                'full_date' => $dateStr,
                'revenue' => $dayData ? (float) $dayData->total : 0,
                'transactions' => $dayData ? $dayData->count : 0,
            ];
        }

        return $chartData;
    }

    /**
     * Get transactions detail untuk tabel dengan filter
     */
    public function getTransactions($startDate, $endDate, $filters = [], $perPage = 20)
    {
        $query = Transaction::with(['member', 'dailyVisitor'])
            ->whereBetween('created_at', [$startDate, $endDate])
            ->orderBy('created_at', 'desc');

        // Apply filters
        if (!empty($filters['type']) && $filters['type'] !== 'all') {
            $query->where('type', $filters['type']);
        }

        if (!empty($filters['payment_method']) && $filters['payment_method'] !== 'all') {
            $query->where('payment_method', $filters['payment_method']);
        }

        if (!empty($filters['status']) && $filters['status'] !== 'all') {
            $query->where('status', $filters['status']);
        }

        return $query->paginate($perPage)
            ->through(function ($transaction) {
                return [
                    'id' => $transaction->id,
                    'date' => $transaction->created_at->isoFormat('DD MMM YYYY HH:mm'),
                    'invoice' => $transaction->transaction_code,
                    'customer' => $transaction->member->name ?? $transaction->dailyVisitor->visitor_name ?? 'Guest',
                    'type' => $this->formatType($transaction->type),
                    'type_raw' => $transaction->type,
                    'payment_method' => $this->formatPaymentMethod($transaction->payment_method),
                    'payment_method_raw' => $transaction->payment_method,
                    'status' => $transaction->status,
                    'amount' => $transaction->total_amount,
                    'amount_formatted' => 'Rp ' . number_format($transaction->total_amount, 0, ',', '.'),
                ];
            });
    }

    /**
     * Normalisasi nama metode pembayaran — merge 'midtrans' & 'online' jadi 'Online'
     */
    private function normalizePaymentMethod(?string $method): string
    {
        return match(strtolower($method ?? 'cash')) {
            'midtrans', 'online' => 'Online',
            'cash'               => 'Tunai',
            'transfer'           => 'Transfer',
            'qris'               => 'QRIS',
            default              => ucfirst($method ?? 'Tunai'),
        };
    }

    /**
     * Format tipe transaksi untuk tampilan
     */
    private function formatType($type)
    {
        return match($type) {
            'member_registration' => 'Registrasi',
            'member_renewal'      => 'Perpanjangan',
            'daily_visitor'       => 'Kunjungan Harian',
            default               => $type,
        };
    }

    /**
     * Format metode pembayaran untuk tampilan
     */
    private function formatPaymentMethod($method)
    {
        return $this->normalizePaymentMethod($method);
    }

    // app/Services/ReportService.php

/**
 * Get member stats berdasarkan filter
 */
public function getMemberStats($startDate = null, $endDate = null)
{
    if (!$startDate) $startDate = Carbon::now()->startOfMonth();
    if (!$endDate) $endDate = Carbon::now();

    // Member baru dalam periode
    $newMembers = Member::whereBetween('created_at', [$startDate, $endDate])->count();

    // Member aktif (status active)
    $activeMembers = Member::where('status', 'active')->count();

    // Member expired
    $expiredMembers = Member::where('status', 'expired')->count();

    // Member pending
    $pendingMembers = Member::where('status', 'pending')->count();

    // Total member
    $totalMembers = Member::count();

    // Member by plan
    $membersByPlan = Member::with('membershipPlan')
        ->get()
        ->groupBy(function ($member) {
            return $member->membershipPlan->name ?? 'No Plan';
        })
        ->map(function ($members, $plan) {
            return [
                'plan' => $plan,
                'count' => $members->count(),
                'percentage' => round(($members->count() / Member::count()) * 100, 1),
            ];
        })
        ->values();

    // Member yang akan expired dalam 7 hari
    $expiringSoon = Member::where('status', 'active')
        ->whereBetween('membership_expiry', [Carbon::now(), Carbon::now()->addDays(7)])
        ->count();

    // Retention rate (sederhana)
    $totalEver = Member::count();
    $retentionRate = $totalEver > 0 
        ? round(($activeMembers / $totalEver) * 100, 1)
        : 0;

    return [
        'total' => $totalMembers,
        'active' => $activeMembers,
        'expired' => $expiredMembers,
        'pending' => $pendingMembers,
        'new_members' => $newMembers,
        'expiring_soon' => $expiringSoon,
        'retention_rate' => $retentionRate,
        'by_plan' => $membersByPlan,
        'formatted' => [
            'total' => number_format($totalMembers, 0, ',', '.'),
            'active' => number_format($activeMembers, 0, ',', '.'),
            'expired' => number_format($expiredMembers, 0, ',', '.'),
            'pending' => number_format($pendingMembers, 0, ',', '.'),
            'new_members' => number_format($newMembers, 0, ',', '.'),
        ],
    ];
}

/**
 * Get member growth chart data
 */
public function getMemberGrowthChartData($months = 12)
{
    $data = [];
    for ($i = $months - 1; $i >= 0; $i--) {
        $date = Carbon::now()->subMonths($i);
        $startOfMonth = $date->copy()->startOfMonth();
        $endOfMonth = $date->copy()->endOfMonth();

        $newMembers = Member::whereBetween('created_at', [$startOfMonth, $endOfMonth])->count();
        
        // Cumulative members sampai akhir bulan itu
        $cumulative = Member::where('created_at', '<=', $endOfMonth)->count();

        $data[] = [
            'month' => $date->format('M Y'),
            'new_members' => $newMembers,
            'cumulative' => $cumulative,
        ];
    }
    return $data;
}

/**
 * Get members list dengan filter
 */
    public function getMembers($filters = [], $perPage = 20)
    {
        $query = Member::with(['membershipPlan', 'user'])
            ->orderBy('created_at', 'desc');

        // Filter by status
        if (!empty($filters['status']) && $filters['status'] !== 'all') {
            $query->where('status', $filters['status']);
        }

        // Filter by plan
        if (!empty($filters['plan_id']) && $filters['plan_id'] !== 'all') {
            $query->where('membership_plan_id', $filters['plan_id']);
        }

        // Filter by date range
        if (!empty($filters['start_date'])) {
            $query->whereDate('created_at', '>=', $filters['start_date']);
        }
        if (!empty($filters['end_date'])) {
            $query->whereDate('created_at', '<=', $filters['end_date']);
        }

        // Search
        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                ->orWhere('member_code', 'like', "%{$search}%")
                ->orWhere('email', 'like', "%{$search}%")
                ->orWhere('phone', 'like', "%{$search}%");
            });
        }

        return $query->paginate($perPage)
            ->through(function ($member) {
                return [
                    'id' => $member->id,
                    'code' => $member->member_code,
                    'name' => $member->name,
                    'email' => $member->email,
                    'phone' => $member->phone,
                    'plan' => $member->membershipPlan->name ?? 'N/A',
                    'status' => $member->status,
                    'join_date' => $member->join_date->isoFormat('DD MMM YYYY'),
                    'expiry_date' => $member->membership_expiry?->isoFormat('DD MMM YYYY'),
                    'days_remaining' => $member->membership_expiry 
                        ? Carbon::now()->diffInDays($member->membership_expiry, false) 
                        : null,
                ];
            });
    }

/**
 * Get membership plans for filter dropdown
 */
    public function getMembershipPlans()
    {
        return \App\Models\MembershipPlan::where('is_active', true)
            ->get(['id', 'name'])
            ->map(function ($plan) {
                return [
                    'value' => $plan->id,
                    'label' => $plan->name,
                ];
            });
    }

    // app/Services/ReportService.php

/**
 * Get visitor stats berdasarkan filter
 */

    public function getVisitorStats($startDate, $endDate)
    {
        $visitors = DailyVisitor::whereBetween('created_at', [$startDate, $endDate])->get();

        $totalVisitors = $visitors->count();
        $daysDiff = Carbon::parse($endDate)->diffInDays(Carbon::parse($startDate)) + 1;
        $avgPerDay = $daysDiff > 0 ? round($totalVisitors / $daysDiff, 1) : 0;

        // Total revenue dari visitor
        $totalRevenue = $visitors->sum('price');

        // Peak day (hari dengan visitor terbanyak)
        $peakDay = $visitors->groupBy(function ($item) {
                return $item->created_at->format('Y-m-d');
            })
            ->map(function ($dayVisitors, $date) {
                return [
                    'date' => $date,
                    'count' => $dayVisitors->count(),
                    'formatted_date' => Carbon::parse($date)->isoFormat('dddd, D MMM YYYY'),
                ];
            })
            ->sortByDesc('count')
            ->first();

        // Peak hour (jam dengan visitor terbanyak)
        $peakHour = $visitors->groupBy(function ($item) {
                return $item->created_at->format('H');
            })
            ->map(function ($hourVisitors, $hour) {
                return [
                    'hour' => $hour . ':00 - ' . ($hour + 1) . ':00',
                    'count' => $hourVisitors->count(),
                ];
            })
            ->sortByDesc('count')
            ->first();

        // Visitor by type
        $byType = $visitors->groupBy('visitor_type')
            ->map(function ($items, $type) use ($totalVisitors) {
                return [
                    'type' => $type,
                    'count' => $items->count(),
                    'revenue' => $items->sum('price'),
                    'percentage' => $totalVisitors > 0 
                        ? round(($items->count() / $totalVisitors) * 100, 1) 
                        : 0,
                ];
            })
            ->values();

        return [
            'total_visitors' => $totalVisitors,
            'avg_per_day' => $avgPerDay,
            'total_revenue' => $totalRevenue,
            'total_revenue_formatted' => 'Rp ' . number_format($totalRevenue, 0, ',', '.'),
            'peak_day' => $peakDay,
            'peak_hour' => $peakHour,
            'by_type' => $byType,
            'formatted' => [
                'total_visitors' => number_format($totalVisitors, 0, ',', '.'),
                'avg_per_day' => number_format($avgPerDay, 1, ',', '.'),
            ],
        ];
    }

/**
 * Get visitor chart data (daily)
 */
    public function getVisitorChartData($startDate, $endDate)
    {
        $results = DailyVisitor::whereBetween('created_at', [$startDate, $endDate])
            ->select(
                DB::raw('DATE(created_at) as date'),
                DB::raw('COUNT(*) as count'),
                DB::raw('SUM(price) as revenue')
            )
            ->groupBy('date')
            ->orderBy('date')
            ->get();

        $chartData = [];
        $period = Carbon::parse($startDate)->daysUntil($endDate);

        foreach ($period as $date) {
            $dateStr = $date->format('Y-m-d');
            $dayData = $results->firstWhere('date', $dateStr);
            
            $chartData[] = [
                'date' => $date->isoFormat('D MMM'),
                'full_date' => $dateStr,
                'visitors' => $dayData ? $dayData->count : 0,
                'revenue' => $dayData ? (float) $dayData->revenue : 0,
            ];
        }

        return $chartData;
    }

/**
 * Get peak hours distribution
 */
    public function getPeakHoursData($startDate, $endDate)
    {
        $visitors = DailyVisitor::whereBetween('created_at', [$startDate, $endDate])->get();

        $hours = [];
        for ($i = 0; $i < 24; $i++) {
            $hours[$i] = [
                'hour' => $i . ':00 - ' . ($i + 1) . ':00',
                'count' => 0,
            ];
        }

        foreach ($visitors as $visitor) {
            $hour = (int) $visitor->created_at->format('H');
            $hours[$hour]['count']++;
        }

        return array_values($hours);
    }

/**
 * Get visitors list with filter
 */
    public function getVisitors($startDate, $endDate, $filters = [], $perPage = 20)
    {
        $query = DailyVisitor::with(['staff'])
            ->whereBetween('created_at', [$startDate, $endDate])
            ->orderBy('created_at', 'desc');

        // Filter by type
        if (!empty($filters['type']) && $filters['type'] !== 'all') {
            $query->where('visitor_type', $filters['type']);
        }

        // Filter by payment method
        if (!empty($filters['payment_method']) && $filters['payment_method'] !== 'all') {
            $query->where('payment_method', $filters['payment_method']);
        }

        // Search by name
        if (!empty($filters['search'])) {
            $query->where('visitor_name', 'like', '%' . $filters['search'] . '%');
        }

        return $query->paginate($perPage)
            ->through(function ($visitor) {
                return [
                    'id' => $visitor->id,
                    'name' => $visitor->visitor_name,
                    'type' => $visitor->visitor_type,
                    'type_label' => ucfirst($visitor->visitor_type),
                    'payment_method' => $this->formatPaymentMethod($visitor->payment_method),
                    'price' => $visitor->price,
                    'price_formatted' => 'Rp ' . number_format($visitor->price, 0, ',', '.'),
                    'date' => $visitor->created_at->isoFormat('DD MMM YYYY'),
                    'time' => $visitor->created_at->isoFormat('HH:mm'),
                    'datetime' => $visitor->created_at->isoFormat('DD MMM YYYY HH:mm'),
                    'staff' => $visitor->staff->name ?? 'System',
                    'receipt' => $visitor->receipt_number,
                ];
            });
    }

/**
 * Get visitor types for filter dropdown
 */
    public function getVisitorTypes()
    {
        return [
            ['value' => 'pelajar', 'label' => 'Pelajar'],
            ['value' => 'umum', 'label' => 'Umum'],
            ['value' => 'executive', 'label' => 'Executive'],
        ];
    }


    // app/Services/ReportService.php

/**
 * Get renewal stats berdasarkan filter
 */
    public function getRenewalStats($startDate, $endDate)
    {
        $renewals = RenewalTransaction::with(['member', 'plan'])
            ->whereBetween('created_at', [$startDate, $endDate])
            ->get();

        $totalRenewals = $renewals->count();
        $totalRevenue = $renewals->sum('amount');
        $avgTransaction = $totalRenewals > 0 ? $totalRevenue / $totalRenewals : 0;

        // Hitung renewal rate (berapa % member yang renew)
        $totalActiveMembers = Member::where('status', 'active')->count();
        $renewalRate = $totalActiveMembers > 0 
            ? round(($totalRenewals / $totalActiveMembers) * 100, 1) 
            : 0;

        // Popular plan (paket paling banyak direnew)
        $popularPlan = $renewals->groupBy('membership_plan_id')
            ->map(function ($items, $planId) {
                $plan = $items->first()->plan;
                return [
                    'plan_id' => $planId,
                    'plan_name' => $plan->name ?? 'Unknown',
                    'count' => $items->count(),
                    'revenue' => $items->sum('amount'),
                ];
            })
            ->sortByDesc('count')
            ->first();

        // Renewal by month (untuk chart)
        $byMonth = $renewals->groupBy(function ($item) {
                return $item->created_at->format('Y-m');
            })
            ->map(function ($items, $month) {
                return [
                    'month' => Carbon::parse($month . '-01')->isoFormat('MMM YYYY'),
                    'count' => $items->count(),
                    'revenue' => $items->sum('amount'),
                ];
            })
            ->values();

        // Top members by renewal count
        $topMembers = $renewals->groupBy('member_id')
            ->map(function ($items, $memberId) {
                $member = $items->first()->member;
                return [
                    'member_id' => $memberId,
                    'member_name' => $member->name ?? 'Unknown',
                    'member_code' => $member->member_code ?? '-',
                    'renewal_count' => $items->count(),
                    'total_spent' => $items->sum('amount'),
                ];
            })
            ->sortByDesc('renewal_count')
            ->take(10)
            ->values();

        return [
            'total_renewals' => $totalRenewals,
            'total_revenue' => $totalRevenue,
            'total_revenue_formatted' => 'Rp ' . number_format($totalRevenue, 0, ',', '.'),
            'avg_transaction' => $avgTransaction,
            'avg_transaction_formatted' => 'Rp ' . number_format($avgTransaction, 0, ',', '.'),
            'renewal_rate' => $renewalRate,
            'popular_plan' => $popularPlan,
            'by_month' => $byMonth,
            'top_members' => $topMembers,
            'formatted' => [
                'total_renewals' => number_format($totalRenewals, 0, ',', '.'),
            ],
        ];
    }

/**
 * Get popular plans chart data
 */
    public function getPopularPlansData($startDate, $endDate)
    {
        $renewals = RenewalTransaction::with(['plan'])
            ->whereBetween('created_at', [$startDate, $endDate])
            ->get();

        return $renewals->groupBy('membership_plan_id')
            ->map(function ($items, $planId) {
                $plan = $items->first()->plan;
                return [
                    'plan' => $plan->name ?? 'Unknown',
                    'count' => $items->count(),
                    'revenue' => $items->sum('amount'),
                ];
            })
            ->sortByDesc('count')
            ->values();
    }

/**
 * Get renewals list with filter
 */
    public function getRenewals($startDate, $endDate, $filters = [], $perPage = 20)
    {
        $query = RenewalTransaction::with(['member', 'plan', 'staff'])
            ->whereBetween('created_at', [$startDate, $endDate])
            ->orderBy('created_at', 'desc');

        // Filter by plan
        if (!empty($filters['plan_id']) && $filters['plan_id'] !== 'all') {
            $query->where('membership_plan_id', $filters['plan_id']);
        }

        // Filter by status
        if (!empty($filters['status']) && $filters['status'] !== 'all') {
            $query->where('status', $filters['status']);
        }

        // Search by member name/code
        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->whereHas('member', function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                ->orWhere('member_code', 'like', "%{$search}%");
            });
        }

        return $query->paginate($perPage)
            ->through(function ($renewal) {
                return [
                    'id' => $renewal->id,
                    'date' => $renewal->created_at->isoFormat('DD MMM YYYY'),
                    'time' => $renewal->created_at->isoFormat('HH:mm'),
                    'datetime' => $renewal->created_at->isoFormat('DD MMM YYYY HH:mm'),
                    'member_name' => $renewal->member->name ?? 'Unknown',
                    'member_code' => $renewal->member->member_code ?? '-',
                    'plan' => $renewal->plan->name ?? 'Unknown',
                    'old_expiry' => $renewal->old_expiry_date?->isoFormat('DD MMM YYYY'),
                    'new_expiry' => $renewal->new_expiry_date?->isoFormat('DD MMM YYYY'),
                    'amount' => $renewal->amount,
                    'amount_formatted' => 'Rp ' . number_format($renewal->amount, 0, ',', '.'),
                    'payment_method' => $this->formatPaymentMethod($renewal->payment_method),
                    'status' => $renewal->status,
                    'staff' => $renewal->staff->name ?? 'System',
                    'invoice' => $renewal->invoice_number,
                ];
            });
    }
    
}