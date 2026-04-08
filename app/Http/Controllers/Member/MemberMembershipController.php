<?php

namespace App\Http\Controllers\Member;

use App\Http\Controllers\Controller;
use App\Models\RenewalTransaction;
use Carbon\Carbon;
use Inertia\Inertia;

class MemberMembershipController extends Controller
{
    public function index()
    {
        $user = auth()->user();
        $member = $user->member;

        // Riwayat perpanjangan
        $renewals = RenewalTransaction::with(['plan'])
            ->where('member_id', $member->id)
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($renewal) {
                return [
                    'id' => $renewal->id,
                    'date' => $renewal->created_at->isoFormat('DD MMM YYYY'),
                    'plan' => $renewal->plan->name ?? 'Unknown',
                    'old_expiry' => $renewal->old_expiry_date?->isoFormat('DD MMM YYYY'),
                    'new_expiry' => $renewal->new_expiry_date?->isoFormat('DD MMM YYYY'),
                    'amount' => $renewal->amount,
                    'amount_formatted' => 'Rp ' . number_format($renewal->amount, 0, ',', '.'),
                    'payment_method' => $renewal->payment_method,
                    'status' => $renewal->status,
                ];
            });

        $daysRemaining = $member->membership_expiry 
            ? max(0, Carbon::now()->diffInDays($member->membership_expiry, false))
            : 0;

        $totalDays = $member->join_date && $member->membership_expiry
            ? $member->join_date->diffInDays($member->membership_expiry)
            : 365;

        $progressPercentage = $totalDays > 0
            ? min(100, round(($daysRemaining / $totalDays) * 100))
            : 0;

        return Inertia::render('Member/Membership', [
            'member' => [
                'name' => $member->name,
                'member_code' => $member->member_code,
                'join_date' => $member->join_date->isoFormat('DD MMMM YYYY'),
                'membership_expiry' => $member->membership_expiry?->isoFormat('DD MMMM YYYY'),
                'days_remaining' => $daysRemaining,
                'progress_percentage' => $progressPercentage,
                'plan' => $member->membershipPlan ? [
                    'id' => $member->membershipPlan->id,
                    'name' => $member->membershipPlan->name,
                    'description' => $member->membershipPlan->description,
                    'price' => $member->membershipPlan->price,
                    'price_formatted' => 'Rp ' . number_format($member->membershipPlan->price, 0, ',', '.'),
                    'duration_days' => $member->membershipPlan->duration_days,
                ] : null,
            ],
            'renewals' => $renewals,
        ]);
    }
}