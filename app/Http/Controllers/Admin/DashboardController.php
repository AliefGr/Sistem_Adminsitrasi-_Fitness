<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\ReportService;
use Inertia\Inertia;
use Illuminate\Http\Request;
use Carbon\Carbon;

class DashboardController extends Controller
{
    protected $reportService;

    public function __construct(ReportService $reportService)
    {
        $this->reportService = $reportService;
    }

    public function index(Request $request)
    {
        $user = $request->user();
        
        // Cek apakah user adalah staff (Super Admin, Admin, atau Kasir)
        $isStaff = $user->hasAnyRole(['super-admin', 'admin', 'kasir']);
        
        if ($isStaff) {
            $data = [
                'stats' => $this->reportService->getDashboardStats(),
                'revenueChart' => $this->reportService->getRevenueChartData(6),
                'memberChart' => $this->reportService->getMemberChartData(6),
                'paymentMethods' => $this->reportService->getPaymentMethodStats(),
                'recentTransactions' => $this->reportService->getRecentTransactions(10),
                'recentMembers' => $this->reportService->getRecentMembers(5),
                'isStaff' => true,
            ];
            return Inertia::render('Admin/Dashboard/Index', $data);
        }
        $member = \App\Models\Member::where('user_id', $user->id)->first();
        if (!$member) {
            $data = [
                'member' => [
                    'id' => null,
                    'name' => $user->name,
                    'member_code' => null,
                    'email' => $user->email,
                    'phone' => null,
                    'photo_url' => null,
                    'status' => 'pending',
                    'is_active' => false,
                    'join_date' => null,
                    'membership_expiry' => null,
                    'days_remaining' => 0,
                    'plan' => null,
                ],
                'stats' => [
                    'total_checkins' => 0,
                    'checkins_this_month' => 0,
                    'last_checkin' => null,
                ],
                'recent_transactions' => [],
                'isStaff' => false,
            ];
            return Inertia::render('Member/Dashboard', $data);
        }
        $totalCheckins = \App\Models\MemberCheckin::where('member_id', $member->id)->count();
        $checkinsThisMonth = \App\Models\MemberCheckin::where('member_id', $member->id)
            ->whereMonth('created_at', Carbon::now()->month)
            ->count();
        $lastCheckin = \App\Models\MemberCheckin::where('member_id', $member->id)
            ->latest()
            ->first();

        $recentTransactions = \App\Models\Transaction::where('member_id', $member->id)
            ->where('status', 'completed')
            ->latest()
            ->limit(5)
            ->get()
            ->map(function ($tx) {
                return [
                    'id' => $tx->id,
                    'code' => $tx->transaction_code,
                    'type' => $tx->type,
                    'type_label' => $this->formatType($tx->type),
                    'amount' => $tx->total_amount,
                    'amount_formatted' => 'Rp ' . number_format($tx->total_amount, 0, ',', '.'),
                    'date' => $tx->created_at->isoFormat('DD MMM YYYY'),
                ];
            });

        $daysRemaining = $member->membership_expiry 
            ? max(0, Carbon::now()->diffInDays($member->membership_expiry, false))
            : 0;

        $data = [
            'member' => [
                'id'                          => $member->id,
                'name'                        => $member->name,
                'member_code'                 => $member->member_code,
                'email'                       => $member->email,
                'phone'                       => $member->phone,
                'photo_url'                   => $member->photo_url,
                'status'                      => $member->status,
                'display_status'              => $member->getDisplayStatus(),
                'is_active'                   => $member->isActive(),
                'is_expired'                  => $member->isExpired(),
                'join_date'                   => $member->join_date?->isoFormat('DD MMMM YYYY'),
                'membership_expiry'           => $member->membership_expiry?->isoFormat('DD MMMM YYYY'),
                'membership_expiry_formatted' => $member->membership_expiry?->format('d M Y'),
                'days_remaining'              => $daysRemaining,
                'days_until_expiry'           => $member->daysUntilExpiry(),
                'plan' => $member->membershipPlan ? [
                    'name' => $member->membershipPlan->name,
                ] : null,
            ],
            'stats' => [
                'total_checkins'       => $totalCheckins,
                'checkins_this_month'  => $checkinsThisMonth,
                'last_checkin'         => $lastCheckin ? [
                    'date' => $lastCheckin->created_at->isoFormat('DD MMM YYYY, HH:mm'),
                ] : null,
            ],
            'recent_transactions' => $recentTransactions,
            'isStaff' => false,
        ];
        return Inertia::render('Member/Dashboard', $data);
    }

    private function formatType($type)
    {
        return match($type) {
            'member_registration' => 'Registrasi',
            'member_renewal' => 'Perpanjangan',
            'daily_visitor' => 'Visitor',
            default => $type,
        };
    }
}
