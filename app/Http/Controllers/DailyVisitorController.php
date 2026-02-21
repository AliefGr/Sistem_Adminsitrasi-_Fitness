<?php

namespace App\Http\Controllers;

use App\Models\DailyVisitor;
use App\Models\MembershipPlan;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Inertia\Inertia;

class DailyVisitorController extends Controller
{
     public function index(Request $request)
    {
        // ✅ Ambil daily visitors untuk summary
        $todayVisitors = DailyVisitor::with('staff')
            ->today()
            ->orderBy('check_in_time', 'desc')
            ->get();

        // ✅ Ambil daily plans dari database
        $dailyPlans = MembershipPlan::where('type', 'daily')
            ->where('is_active', true)
            ->orderBy('price')
            ->get(['id', 'name', 'price', 'type', 'features', 'duration_days']);

        $summary = [
            'total' => $todayVisitors->count(),
            'revenue' => $todayVisitors->sum('price'),
            'by_type' => [
                'pelajar' => $todayVisitors->where('visitor_type', 'pelajar')->count(),
                'umum' => $todayVisitors->where('visitor_type', 'umum')->count(),
                'executive' => $todayVisitors->where('visitor_type', 'executive')->count(),
            ]
        ];

        // ✅ Kirim dailyPlans ke Inertia
        return Inertia::render('Kasir/Index', [
            'activeTab' => $request->get('tab', 'daily'),
            'todayVisitors' => $todayVisitors,
            'dailyPlans' => $dailyPlans, // ✅ INI YANG PENTING
            'summary' => $summary,
            'success' => session('success'),
            'error' => session('error'),
            'receipt_number' => session('receipt_number'),
            'visitor_name' => session('visitor_name'),
            'price_formatted' => session('price_formatted'),
            'visitor_type' => session('visitor_type'),
            'amount' => session('amount'),
        ]);
    }

public function checkIn(Request $request)
{
    $validated = $request->validate([
        'visitor_name' => 'required|string|max:100',
        'visitor_type_id' => 'required|exists:membership_plans,id',
        'payment_method' => 'required|in:cash,midtrans',
    ]);

    try {
        $plan = MembershipPlan::findOrFail($validated['visitor_type_id']);
        
        // Tentukan status awal berdasarkan payment method
        $initialStatus = $validated['payment_method'] === 'cash' ? 'completed' : 'pending';

        // 1. Buat daily visitor
        $dailyVisitor = DailyVisitor::create([
            'visitor_name' => $validated['visitor_name'],
            'visitor_type' => $plan->name,
            'price' => $plan->price,
            'payment_method' => $validated['payment_method'],
            'receipt_number' => DailyVisitor::generateReceiptNumber(),
            'check_in_time' => now(),
            'staff_id' => auth()->id(),
            'status' => $initialStatus, // ✅ Berubah sesuai payment method
        ]);

        // 2. Panggil PaymentController
        $paymentRequest = new Request([
            'type' => 'daily_visitor',
            'payable_id' => $dailyVisitor->id,
            'payment_method' => $validated['payment_method'],
            'amount' => $plan->price,
        ]);

        $paymentController = app(\App\Http\Controllers\PaymentController::class);
        return $paymentController->createPayment($paymentRequest);

    } catch (\Exception $e) {
        Log::error('Daily visitor error: ' . $e->getMessage());
        return redirect()->route('kasir.index', ['tab' => 'daily'])
            ->with('error', 'Gagal check-in: ' . $e->getMessage())
            ->withInput();
    }
}



    public function statistics(Request $request)
    {
        $startDate = $request->input('start_date', now()->startOfMonth());
        $endDate = $request->input('end_date', now()->endOfMonth());

        $visitors = DailyVisitor::with('staff')
            ->whereBetween('check_in_time', [$startDate, $endDate])
            ->orderBy('check_in_time', 'desc')
            ->get();

        $statistics = [
            'total_visitors' => $visitors->count(),
            'total_revenue' => $visitors->sum('price'),
            'by_type' => [
                'pelajar' => [
                    'count' => $visitors->where('visitor_type', 'pelajar')->count(),
                    'revenue' => $visitors->where('visitor_type', 'pelajar')->sum('price'),
                ],
                'umum' => [
                    'count' => $visitors->where('visitor_type', 'umum')->count(),
                    'revenue' => $visitors->where('visitor_type', 'umum')->sum('price'),
                ],
            ],
            'period' => [
                'start' => $startDate,
                'end' => $endDate,
            ]
        ];

        return Inertia::render('Admin/Reports/DailyVisitors', [
            'visitors' => $visitors,
            'statistics' => $statistics,
        ]);
    }


}