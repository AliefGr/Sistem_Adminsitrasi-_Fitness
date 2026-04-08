<?php

namespace App\Http\Controllers\Member;

use App\Http\Controllers\Controller;
use App\Models\Member;
use App\Models\MemberCheckin;
use App\Models\Transaction;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;

class MemberDashboardController extends Controller
{
    public function index()
    {
        $user = auth()->user();
        $member = $user->member;
        
        if (!$member) {
            // Handle jika user tidak punya data member
            return redirect()->route('dashboard')->with('error', 'Member data not found');
        }

        // Statistik member
        $totalCheckins = MemberCheckin::where('member_id', $member->id)->count();
        $checkinsThisMonth = MemberCheckin::where('member_id', $member->id)
            ->whereMonth('created_at', Carbon::now()->month)
            ->count();
        
        $lastCheckin = MemberCheckin::where('member_id', $member->id)
            ->latest()
            ->first();

        $recentTransactions = Transaction::where('member_id', $member->id)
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

        $expiryPercentage = $member->membership_expiry && $member->join_date
            ? min(100, round(($daysRemaining / 365) * 100))
            : 0;

        return Inertia::render('Member/Dashboard', [
            'member' => [
                'id' => $member->id,
                'name' => $member->name,
                'member_code' => $member->member_code,
                'email' => $member->email,
                'phone' => $member->phone,
                'photo_url' => $member->photo_url,
                'status' => $member->status,
                'is_active' => $member->isActive(),
                'join_date' => $member->join_date->isoFormat('DD MMMM YYYY'),
                'membership_expiry' => $member->membership_expiry?->isoFormat('DD MMMM YYYY'),
                'days_remaining' => $daysRemaining,
                'expiry_percentage' => $expiryPercentage,
                'plan' => $member->membershipPlan ? [
                    'id' => $member->membershipPlan->id,
                    'name' => $member->membershipPlan->name,
                    'price' => $member->membershipPlan->price,
                    'price_formatted' => 'Rp ' . number_format($member->membershipPlan->price, 0, ',', '.'),
                ] : null,
            ],
            'stats' => [
                'total_checkins' => $totalCheckins,
                'checkins_this_month' => $checkinsThisMonth,
                'last_checkin' => $lastCheckin ? [
                    'date' => $lastCheckin->created_at->isoFormat('DD MMM YYYY, HH:mm'),
                    'duration' => $lastCheckin->duration_minutes ?? '-',
                ] : null,
            ],
            'recent_transactions' => $recentTransactions,
        ]);
    }

    private function formatType($type)
    {
        return match($type) {
            'member_registration' => 'Registrasi',
            'member_renewal' => 'Perpanjangan',
            default => $type,
        };
    }
}