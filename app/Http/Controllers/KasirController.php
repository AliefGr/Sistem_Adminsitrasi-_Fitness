<?php

namespace App\Http\Controllers;

use App\Models\MembershipPlan;
use Illuminate\Http\Request;
use Inertia\Inertia;

class KasirController extends Controller
{
    //
        // Render halaman kasir
        public function index()
    {
        // Get active membership plans from database
        $membershipPlans = MembershipPlan::where('is_active', true)
            ->select('id', 'name', 'price', 'duration_days', 'is_active')
            ->get();

        // Today's stats (you can implement this based on your needs)
        $stats = [
            'today_member_checkins' => 0, // Implement based on your attendance records
            'today_daily_visitors' => 0,  // Implement based on daily_visitors table
            'today_revenue' => 0,         // Implement based on payments table
            'expired_members' => 0,       // Implement based on members table
        ];

        return Inertia::render('Kasir/Index', [
            'stats' => $stats,
            'membership_plans' => $membershipPlans, // Pass real data to frontend
        ]);
    }

}
