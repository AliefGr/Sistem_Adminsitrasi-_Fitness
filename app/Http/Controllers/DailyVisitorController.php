<?php

namespace App\Http\Controllers;

use App\Models\DailyVisitor;
use App\Models\MembershipPlan;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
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
            'visitor_type_id' => 'required|exists:membership_plans,id', // ✅ PAKAI ID
            'payment_method' => 'required|in:cash,qris,debit,credit',
            'payment_reference' => 'nullable|string|max:100',
        ]);

        try {
            // Cari membership plan berdasarkan ID
            $plan = MembershipPlan::findOrFail($validated['visitor_type_id']);
            
            // Validasi: pastikan plan adalah type 'daily'
            if ($plan->type !== 'daily') {
                return redirect()->route('kasir.index', ['tab' => 'daily'])
                    ->with('error', 'Hanya boleh memilih plan untuk daily visitor')
                    ->withInput();
            }
            
            // Validasi: pastikan plan aktif
            if (!$plan->is_active) {
                return redirect()->route('kasir.index', ['tab' => 'daily'])
                    ->with('error', 'Plan ini tidak aktif')
                    ->withInput();
            }

            // Gunakan harga dari plan
            $price = $plan->price;
            
            // Create daily visitor
            $dailyVisitor = DailyVisitor::create([
                'visitor_name' => $validated['visitor_name'],
                'visitor_type' => $plan->name, // Simpan nama plan
                'price' => $price,
                'payment_method' => $validated['payment_method'],
                'payment_reference' => $validated['payment_reference'] ?? null,
                'receipt_number' => DailyVisitor::generateReceiptNumber(),
                'check_in_time' => now(),
                'staff_id' => auth()->id(),
            ]);

            return redirect()->route('kasir.index', ['tab' => 'daily'])
                ->with('success', 'Check-in berhasil!')
                ->with('receipt_number', $dailyVisitor->receipt_number)
                ->with('visitor_name', $dailyVisitor->visitor_name)
                ->with('price_formatted', 'Rp ' . number_format($price, 0, ',', '.'))
                ->with('visitor_type', $dailyVisitor->visitor_type)
                ->with('amount', $price);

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
                'executive' => [
                    'count' => $visitors->where('visitor_type', 'executive')->count(),
                    'revenue' => $visitors->where('visitor_type', 'executive')->sum('price'),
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