<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\ReportService;
use Inertia\Inertia;
use Illuminate\Http\Request;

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
        $isStaff = $user->hasAnyRole(['super-admin', 'admin', 'kasir']);
        
        $data = [
            'user' => $user,
            'isStaff' => $isStaff,
        ];

        if ($isStaff) {
            $data['stats'] = $this->reportService->getDashboardStats();
            $data['revenueChart'] = $this->reportService->getRevenueChartData();
            $data['memberChart'] = $this->reportService->getMemberChartData();
            $data['paymentMethods'] = $this->reportService->getPaymentMethodStats();
            $data['recentTransactions'] = $this->reportService->getRecentTransactions(10);
            $data['recentMembers'] = $this->reportService->getRecentMembers(10);
        } else {
            $data['member'] = $user->member;
            $data['recentCheckins'] = $user->member ? $user->member->recentCheckins(5) : [];
            $data['memberTransactions'] = $user->member ? $user->member->transactions()->latest()->limit(5)->get() : [];
        }

        return Inertia::render('dashboard', $data);
    }
}
