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

    private function getRevenue($startDate, $endDate)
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

        return Transaction::where('status', 'completed')
            ->select('payment_method', DB::raw('count(*) as count'))
            ->groupBy('payment_method')
            ->get()
            ->map(function ($item) use ($total) {
                return [
                    'method' => $item->payment_method ?? 'cash',
                    'count' => $item->count,
                    'percentage' => round(($item->count / $total) * 100, 1),
                ];
            });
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
}