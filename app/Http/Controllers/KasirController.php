<?php

namespace App\Http\Controllers;

use App\Models\DailyVisitor;
use App\Models\MemberCheckin; // ✅ TAMBAH IMPORT
use App\Models\MembershipPlan;
use Illuminate\Http\Request;
use Inertia\Inertia;

class KasirController extends Controller
{
    public function index(Request $request) // ✅ TAMBAH Request $request
    {
        // Get active membership plans from database
        $membershipPlans = MembershipPlan::where('is_active', true)
            ->select('id', 'name', 'price', 'duration_days', 'is_active')
            ->get();
        
        $dailyPlans = MembershipPlan::where('type', 'daily')
            ->where('is_active', true)
            ->orderBy('price')
            ->get(['id', 'name', 'price', 'type', 'features', 'duration_days']);

        // Today's stats
        $stats = [
            'today_member_checkins' => 0, // Akan diupdate nanti
            'today_daily_visitors' => 0,  
            'today_revenue' => 0,         
            'expired_members' => 0,       
        ];

        // Get today's visitors for the daily tab
        $todayVisitors = DailyVisitor::with('staff')
            ->today()
            ->orderBy('check_in_time', 'desc')
            ->get();

        // ✅ TAMBAH: Get today's member check-ins for scan tab
        $todayMemberCheckins = MemberCheckin::with(['member', 'staff'])
            ->whereDate('check_in_time', today())
            ->orderBy('check_in_time', 'desc')
            ->get()
            ->map(function ($checkin) {
                return [
                    'id' => $checkin->id,
                    'member_name' => $checkin->member->name ?? 'Unknown',
                    'member_code' => $checkin->member->member_code ?? 'N/A',
                    'staff_name' => $checkin->staff->name ?? 'Unknown',
                    'check_in_time' => $checkin->check_in_time->format('Y-m-d H:i:s'),
                    'check_in_time_formatted' => $checkin->check_in_time->format('H:i'),
                    'method' => $checkin->check_in_method,
                    'card_number' => $checkin->card_number,
                ];
            });

        // Update stats dengan data real
        $stats['today_member_checkins'] = $todayMemberCheckins->count();
        $stats['today_daily_visitors'] = $todayVisitors->count();
        $stats['today_revenue'] = $todayVisitors->sum('price');

        $summary = [
            'total' => $todayVisitors->count(),
            'revenue' => $todayVisitors->sum('price'),
            'by_type' => [
                'pelajar' => $todayVisitors->where('visitor_type', 'pelajar')->count(),
                'umum' => $todayVisitors->where('visitor_type', 'umum')->count(),
                'executive' => $todayVisitors->where('visitor_type', 'executive')->count(),
            ]
        ];

        // ✅ KIRIM SEMUA DATA KE INERTIA DENGAN SESSION FLASH
        return Inertia::render('Kasir/Index', [
            'activeTab' => $request->get('tab', 'daily'), // ✅ AMBIL TAB DARI REQUEST
            'stats' => $stats,
            'todayVisitors' => $todayVisitors,
            'todayMemberCheckins' => $todayMemberCheckins, // ✅ DATA UNTUK SCAN TAB
            'summary' => $summary,
            'membership_plans' => $membershipPlans,
            'dailyPlans' => $dailyPlans,
            // 'member_info' => $memberData,

            
            // ✅ SESSION FLASH MESSAGES UNTUK SEMUA TAB
            // Daily Visitor Tab
            // 'success' => session('success'),
            // 'error' => session('error'),
            // 'receipt_number' => session('receipt_number'),
            // 'visitor_name' => session('visitor_name'),
            // 'price_formatted' => session('price_formatted'),
            // 'visitor_type' => session('visitor_type'),
            // 'amount' => session('amount'),
            
            // ✅ Scan Member Tab
            // 'scan_success' => session('scan_success'),
            // 'scan_error' => session('scan_error'),
            // 'member_info' => session('member_info'),
            // 'checkin_info' => session('checkin_info'),
            
            // ✅ Member Card Tab (jika ada)
            // 'card_success' => session('card_success'),
            // 'card_error' => session('card_error'),
            
            // ✅ Renewal Tab (jika ada)
            // 'renewal_success' => session('renewal_success'),
            // 'renewal_error' => session('renewal_error'),
        ]);
    }
}