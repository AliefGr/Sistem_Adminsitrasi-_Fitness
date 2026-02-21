<?php

namespace App\Http\Controllers;

use App\Services\ReportService;
use Inertia\Inertia;
use Illuminate\Http\Request;
use Carbon\Carbon;

class ReportController extends Controller
{
    protected $reportService;

    public function __construct(ReportService $reportService)
    {
        $this->reportService = $reportService;
    }

    public function revenue(Request $request)
    {
        // Default date range (30 hari terakhir)
        $endDate = Carbon::now();
        $startDate = Carbon::now()->subDays(29);

        // Override jika ada filter
        if ($request->filled('start_date')) {
            $startDate = Carbon::parse($request->start_date);
        }
        if ($request->filled('end_date')) {
            $endDate = Carbon::parse($request->end_date);
        }

        // Filters
        $filters = [
            'type' => $request->get('type'),
            'payment_method' => $request->get('payment_method'),
            'status' => $request->get('status', 'completed'),
        ];

        // Ambil data
        $stats = $this->reportService->getRevenueStats($startDate, $endDate);
        $chartData = $this->reportService->getRevenueChartData($startDate, $endDate);
        $transactions = $this->reportService->getTransactions($startDate, $endDate, $filters);

        return Inertia::render('Reports/Revenue', [
            'stats' => $stats,
            'chartData' => $chartData,
            'transactions' => $transactions,
            'filters' => [
                'start_date' => $startDate->format('Y-m-d'),
                'end_date' => $endDate->format('Y-m-d'),
                'type' => $filters['type'],
                'payment_method' => $filters['payment_method'],
                'status' => $filters['status'],
            ],
            'presets' => [
                ['label' => '7 Hari', 'days' => 7],
                ['label' => '30 Hari', 'days' => 30],
                ['label' => '90 Hari', 'days' => 90],
                ['label' => 'Tahun Ini', 'days' => 365],
            ],
        ]);
    }
}