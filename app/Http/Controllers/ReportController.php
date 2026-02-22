<?php

namespace App\Http\Controllers;

use App\Exports\MembersExport;
use App\Exports\RenewalsExport;
use App\Exports\TransactionsExport;
use App\Exports\VisitorsExport;
use App\Models\DailyVisitor;
use App\Models\Member;
use App\Models\MembershipPlan;
use App\Models\RenewalTransaction;
use App\Models\Transaction;
use App\Services\ReportService;
use Barryvdh\DomPDF\Facade\Pdf;
use Inertia\Inertia;
use Illuminate\Http\Request;
use Carbon\Carbon;
use Maatwebsite\Excel\Facades\Excel;

class ReportController extends Controller
{
    protected $reportService;

    public function __construct(ReportService $reportService)
    {
        $this->reportService = $reportService;
    }

    /**
     * Revenue Report Page
     */
    public function revenue(Request $request)
    {
        // Default date range (30 hari terakhir)
        $endDate = Carbon::now();
        $startDate = Carbon::now()->subDays(29)->startOfDay();

        // Override jika ada filter
        if ($request->filled('start_date')) {
            $startDate = Carbon::parse($request->start_date)->startOfDay();
        }
        if ($request->filled('end_date')) {
            $endDate = Carbon::parse($request->end_date)->endOfDay();
        }

        // Filters
        $filters = [
            'type' => $request->get('type', 'all'),
            'payment_method' => $request->get('payment_method', 'all'),
            'status' => $request->get('status', 'completed'),
        ];

        // Ambil data
        $stats = $this->reportService->getRevenueStats($startDate, $endDate);
        $chartData = $this->reportService->getRevenueChartDataByDate($startDate, $endDate);
        $transactions = $this->reportService->getTransactions($startDate, $endDate, $filters, 15);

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


    public function exportExcel(Request $request)
    {
        // Get date range
        $endDate = $request->filled('end_date') 
            ? Carbon::parse($request->end_date)->endOfDay() 
            : Carbon::now();
        
        $startDate = $request->filled('start_date') 
            ? Carbon::parse($request->start_date)->startOfDay() 
            : Carbon::now()->subDays(29)->startOfDay();

        // Filters
        $filters = [
            'type' => $request->get('type', 'all'),
            'payment_method' => $request->get('payment_method', 'all'),
            'status' => $request->get('status', 'completed'),
        ];

        // Get transactions
        $query = Transaction::with(['member', 'dailyVisitor'])
            ->whereBetween('created_at', [$startDate, $endDate]);

        if (!empty($filters['type']) && $filters['type'] !== 'all') {
            $query->where('type', $filters['type']);
        }

        if (!empty($filters['payment_method']) && $filters['payment_method'] !== 'all') {
            $query->where('payment_method', $filters['payment_method']);
        }

        if (!empty($filters['status']) && $filters['status'] !== 'all') {
            $query->where('status', $filters['status']);
        }

        $transactions = $query->orderBy('created_at', 'desc')->get();

        // Export to Excel
        $export = new TransactionsExport(
            $transactions, 
            $startDate->format('d/m/Y'), 
            $endDate->format('d/m/Y')
        );

        return Excel::download(
            $export, 
            'revenue-report-' . now()->format('Y-m-d') . '.xlsx'
        );
    }

/**
 * Export to PDF
 */
    public function exportPDF(Request $request)
    {
        // Get date range
        $endDate = $request->filled('end_date') 
            ? Carbon::parse($request->end_date)->endOfDay() 
            : Carbon::now();
        
        $startDate = $request->filled('start_date') 
            ? Carbon::parse($request->start_date)->startOfDay() 
            : Carbon::now()->subDays(29)->startOfDay();

        // Filters
        $filters = [
            'type' => $request->get('type', 'all'),
            'payment_method' => $request->get('payment_method', 'all'),
            'status' => $request->get('status', 'completed'),
        ];

        // Get transactions
        $query = Transaction::with(['member', 'dailyVisitor'])
            ->whereBetween('created_at', [$startDate, $endDate]);

        if (!empty($filters['type']) && $filters['type'] !== 'all') {
            $query->where('type', $filters['type']);
        }

        if (!empty($filters['payment_method']) && $filters['payment_method'] !== 'all') {
            $query->where('payment_method', $filters['payment_method']);
        }

        if (!empty($filters['status']) && $filters['status'] !== 'all') {
            $query->where('status', $filters['status']);
        }

        $transactions = $query->orderBy('created_at', 'desc')->get();
        
        // Get stats for summary
        $stats = $this->reportService->getRevenueStats($startDate, $endDate);

        // Generate PDF
        $pdf = Pdf::loadView('exports.revenue-pdf', [
            'transactions' => $transactions,
            'stats' => $stats,
            'startDate' => $startDate->format('d/m/Y'),
            'endDate' => $endDate->format('d/m/Y'),
        ]);

        // Download PDF
        return $pdf->download('revenue-report-' . now()->format('Y-m-d') . '.pdf');
    }

    // app/Http/Controllers/ReportController.php

/**
 * Member Report Page
 */
    public function members(Request $request)
    {
        // Default date range (30 hari terakhir)
        $endDate = Carbon::now();
        $startDate = Carbon::now()->subDays(29)->startOfDay();

        if ($request->filled('start_date')) {
            $startDate = Carbon::parse($request->start_date)->startOfDay();
        }
        if ($request->filled('end_date')) {
            $endDate = Carbon::parse($request->end_date)->endOfDay();
        }

        // Filters
        $filters = [
            'status' => $request->get('status', 'all'),
            'plan_id' => $request->get('plan_id', 'all'),
            'search' => $request->get('search', ''),
            'start_date' => $request->get('start_date'),
            'end_date' => $request->get('end_date'),
        ];

        // Get data
        $stats = $this->reportService->getMemberStats($startDate, $endDate);
        $growthChart = $this->reportService->getMemberGrowthChartData(12);
        $members = $this->reportService->getMembers($filters, 15);
        $plans = $this->reportService->getMembershipPlans();

        return Inertia::render('Reports/Members', [
            'stats' => $stats,
            'growthChart' => $growthChart,
            'members' => $members,
            'plans' => $plans,
            'filters' => $filters,
            'presets' => [
                ['label' => '7 Hari', 'days' => 7],
                ['label' => '30 Hari', 'days' => 30],
                ['label' => '90 Hari', 'days' => 90],
                ['label' => 'Tahun Ini', 'days' => 365],
            ],
        ]);
    }


    public function exportMembersExcel(Request $request)
    {
        // Filters
        $filters = [
            'status' => $request->get('status', 'all'),
            'plan_id' => $request->get('plan_id', 'all'),
            'search' => $request->get('search', ''),
            'start_date' => $request->get('start_date'),
            'end_date' => $request->get('end_date'),
        ];

        // Get members
        $query = Member::with(['membershipPlan', 'user'])
            ->orderBy('created_at', 'desc');

        if (!empty($filters['status']) && $filters['status'] !== 'all') {
            $query->where('status', $filters['status']);
        }

        if (!empty($filters['plan_id']) && $filters['plan_id'] !== 'all') {
            $query->where('membership_plan_id', $filters['plan_id']);
        }

        if (!empty($filters['start_date'])) {
            $query->whereDate('created_at', '>=', $filters['start_date']);
        }
        if (!empty($filters['end_date'])) {
            $query->whereDate('created_at', '<=', $filters['end_date']);
        }

        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                ->orWhere('member_code', 'like', "%{$search}%")
                ->orWhere('email', 'like', "%{$search}%")
                ->orWhere('phone', 'like', "%{$search}%");
            });
        }

        $members = $query->get();

        // Export to Excel
        $export = new MembersExport($members, $filters);

        return Excel::download(
            $export, 
            'member-report-' . now()->format('Y-m-d') . '.xlsx'
        );
    }

/**
 * Export Members to PDF
 */
    public function exportMembersPDF(Request $request)
    {
        // Filters
        $filters = [
            'status' => $request->get('status', 'all'),
            'plan_id' => $request->get('plan_id', 'all'),
            'search' => $request->get('search', ''),
            'start_date' => $request->get('start_date'),
            'end_date' => $request->get('end_date'),
        ];

        // Get members
        $query = Member::with(['membershipPlan', 'user'])
            ->orderBy('created_at', 'desc');

        if (!empty($filters['status']) && $filters['status'] !== 'all') {
            $query->where('status', $filters['status']);
        }

        if (!empty($filters['plan_id']) && $filters['plan_id'] !== 'all') {
            $query->where('membership_plan_id', $filters['plan_id']);
        }

        if (!empty($filters['start_date'])) {
            $query->whereDate('created_at', '>=', $filters['start_date']);
        }
        if (!empty($filters['end_date'])) {
            $query->whereDate('created_at', '<=', $filters['end_date']);
        }

        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                ->orWhere('member_code', 'like', "%{$search}%")
                ->orWhere('email', 'like', "%{$search}%")
                ->orWhere('phone', 'like', "%{$search}%");
            });
        }

        $members = $query->get();
        
        // Get stats for summary
        $startDate = $filters['start_date'] ? Carbon::parse($filters['start_date']) : Carbon::now()->startOfMonth();
        $endDate = $filters['end_date'] ? Carbon::parse($filters['end_date']) : Carbon::now();
        $stats = $this->reportService->getMemberStats($startDate, $endDate);

        // Generate PDF
        $pdf = Pdf::loadView('exports.member-pdf', [
            'members' => $members,
            'stats' => $stats,
            'filters' => $filters,
        ]);

        return $pdf->download('member-report-' . now()->format('Y-m-d') . '.pdf');
    }

    // app/Http/Controllers/ReportController.php

    // app/Http/Controllers/ReportController.php

/**
 * Visitor Report Page
 */
    public function visitors(Request $request)
    {
        // Default date range (30 hari terakhir)
        $endDate = Carbon::now();
        $startDate = Carbon::now()->subDays(29)->startOfDay();

        if ($request->filled('start_date')) {
            $startDate = Carbon::parse($request->start_date)->startOfDay();
        }
        if ($request->filled('end_date')) {
            $endDate = Carbon::parse($request->end_date)->endOfDay();
        }

        // Filters
        $filters = [
            'type' => $request->get('type', 'all'),
            'payment_method' => $request->get('payment_method', 'all'),
            'search' => $request->get('search', ''),
        ];

        // Get data
        $stats = $this->reportService->getVisitorStats($startDate, $endDate);
        $chartData = $this->reportService->getVisitorChartData($startDate, $endDate);
        $peakHoursData = $this->reportService->getPeakHoursData($startDate, $endDate);
        $visitors = $this->reportService->getVisitors($startDate, $endDate, $filters, 15);
        $visitorTypes = $this->reportService->getVisitorTypes();

        return Inertia::render('Reports/Visitors', [
            'stats' => $stats,
            'chartData' => $chartData,
            'peakHoursData' => $peakHoursData,
            'visitors' => $visitors,
            'visitorTypes' => $visitorTypes,
            'filters' => array_merge($filters, [
                'start_date' => $startDate->format('Y-m-d'),
                'end_date' => $endDate->format('Y-m-d'),
            ]),
            'presets' => [
                ['label' => '7 Hari', 'days' => 7],
                ['label' => '30 Hari', 'days' => 30],
                ['label' => '90 Hari', 'days' => 90],
            ],
        ]);
    }

    public function exportVisitorsExcel(Request $request)
    {
        $endDate = $request->filled('end_date') 
            ? Carbon::parse($request->end_date)->endOfDay() 
            : Carbon::now();
        
        $startDate = $request->filled('start_date') 
            ? Carbon::parse($request->start_date)->startOfDay() 
            : Carbon::now()->subDays(29)->startOfDay();

        $filters = [
            'type' => $request->get('type', 'all'),
            'payment_method' => $request->get('payment_method', 'all'),
            'search' => $request->get('search', ''),
        ];

        $query = DailyVisitor::with(['staff'])
            ->whereBetween('created_at', [$startDate, $endDate])
            ->orderBy('created_at', 'desc');

        if (!empty($filters['type']) && $filters['type'] !== 'all') {
            $query->where('visitor_type', $filters['type']);
        }

        if (!empty($filters['payment_method']) && $filters['payment_method'] !== 'all') {
            $query->where('payment_method', $filters['payment_method']);
        }

        if (!empty($filters['search'])) {
            $query->where('visitor_name', 'like', '%' . $filters['search'] . '%');
        }

        $visitors = $query->get();

        $export = new VisitorsExport($visitors, array_merge($filters, [
            'start_date' => $startDate->format('d/m/Y'),
            'end_date' => $endDate->format('d/m/Y'),
        ]));

        return Excel::download(
            $export, 
            'visitor-report-' . now()->format('Y-m-d') . '.xlsx'
        );
    }

    public function exportVisitorsPDF(Request $request)
    {
        $endDate = $request->filled('end_date') 
            ? Carbon::parse($request->end_date)->endOfDay() 
            : Carbon::now();
        
        $startDate = $request->filled('start_date') 
            ? Carbon::parse($request->start_date)->startOfDay() 
            : Carbon::now()->subDays(29)->startOfDay();

        $filters = [
            'type' => $request->get('type', 'all'),
            'payment_method' => $request->get('payment_method', 'all'),
            'search' => $request->get('search', ''),
        ];

        $query = DailyVisitor::with(['staff'])
            ->whereBetween('created_at', [$startDate, $endDate])
            ->orderBy('created_at', 'desc');

        if (!empty($filters['type']) && $filters['type'] !== 'all') {
            $query->where('visitor_type', $filters['type']);
        }

        if (!empty($filters['payment_method']) && $filters['payment_method'] !== 'all') {
            $query->where('payment_method', $filters['payment_method']);
        }

        if (!empty($filters['search'])) {
            $query->where('visitor_name', 'like', '%' . $filters['search'] . '%');
        }

        $visitors = $query->get();
        
        $stats = $this->reportService->getVisitorStats($startDate, $endDate);

        $pdf = Pdf::loadView('exports.visitor-pdf', [
            'visitors' => $visitors,
            'stats' => $stats,
            'startDate' => $startDate->format('d/m/Y'),
            'endDate' => $endDate->format('d/m/Y'),
        ]);

        return $pdf->download('visitor-report-' . now()->format('Y-m-d') . '.pdf');
    }

    // app/Http/Controllers/ReportController.php

    // app/Http/Controllers/ReportController.php

/**
 * Renewal Report Page
 */
    public function renewals(Request $request)
    {
        // Default date range (30 hari terakhir)
        $endDate = Carbon::now();
        $startDate = Carbon::now()->subDays(29)->startOfDay();

        if ($request->filled('start_date')) {
            $startDate = Carbon::parse($request->start_date)->startOfDay();
        }
        if ($request->filled('end_date')) {
            $endDate = Carbon::parse($request->end_date)->endOfDay();
        }

        // Filters
        $filters = [
            'plan_id' => $request->get('plan_id', 'all'),
            'status' => $request->get('status', 'all'),
            'search' => $request->get('search', ''),
        ];

        // Get membership plans for filter
        $plans = MembershipPlan::where('is_active', true)
            ->get(['id', 'name'])
            ->map(function ($plan) {
                return [
                    'value' => $plan->id,
                    'label' => $plan->name,
                ];
            });

        // Get data
        $stats = $this->reportService->getRenewalStats($startDate, $endDate);
        $popularPlansData = $this->reportService->getPopularPlansData($startDate, $endDate);
        $renewals = $this->reportService->getRenewals($startDate, $endDate, $filters, 15);

        return Inertia::render('Reports/Renewals', [
            'stats' => $stats,
            'popularPlansData' => $popularPlansData,
            'renewals' => $renewals,
            'plans' => $plans,
            'filters' => array_merge($filters, [
                'start_date' => $startDate->format('Y-m-d'),
                'end_date' => $endDate->format('Y-m-d'),
            ]),
            'presets' => [
                ['label' => '7 Hari', 'days' => 7],
                ['label' => '30 Hari', 'days' => 30],
                ['label' => '90 Hari', 'days' => 90],
            ],
        ]);
    }

public function exportRenewalsExcel(Request $request)
{
    $endDate = $request->filled('end_date') 
        ? Carbon::parse($request->end_date)->endOfDay() 
        : Carbon::now();
    
    $startDate = $request->filled('start_date') 
        ? Carbon::parse($request->start_date)->startOfDay() 
        : Carbon::now()->subDays(29)->startOfDay();

    $filters = [
        'plan_id' => $request->get('plan_id', 'all'),
        'status' => $request->get('status', 'all'),
        'search' => $request->get('search', ''),
    ];

    $query = RenewalTransaction::with(['member', 'plan', 'staff'])
        ->whereBetween('created_at', [$startDate, $endDate])
        ->orderBy('created_at', 'desc');

    if (!empty($filters['plan_id']) && $filters['plan_id'] !== 'all') {
        $query->where('membership_plan_id', $filters['plan_id']);
    }

    if (!empty($filters['status']) && $filters['status'] !== 'all') {
        $query->where('status', $filters['status']);
    }

    if (!empty($filters['search'])) {
        $search = $filters['search'];
        $query->whereHas('member', function ($q) use ($search) {
            $q->where('name', 'like', "%{$search}%")
              ->orWhere('member_code', 'like', "%{$search}%");
        });
    }

    $renewals = $query->get();

    $export = new RenewalsExport($renewals, array_merge($filters, [
        'start_date' => $startDate->format('d/m/Y'),
        'end_date' => $endDate->format('d/m/Y'),
    ]));

    return Excel::download(
        $export, 
        'renewal-report-' . now()->format('Y-m-d') . '.xlsx'
    );
}

public function exportRenewalsPDF(Request $request)
{
    $endDate = $request->filled('end_date') 
        ? Carbon::parse($request->end_date)->endOfDay() 
        : Carbon::now();
    
    $startDate = $request->filled('start_date') 
        ? Carbon::parse($request->start_date)->startOfDay() 
        : Carbon::now()->subDays(29)->startOfDay();

    $filters = [
        'plan_id' => $request->get('plan_id', 'all'),
        'status' => $request->get('status', 'all'),
        'search' => $request->get('search', ''),
    ];

    $query = RenewalTransaction::with(['member', 'plan', 'staff'])
        ->whereBetween('created_at', [$startDate, $endDate])
        ->orderBy('created_at', 'desc');

    if (!empty($filters['plan_id']) && $filters['plan_id'] !== 'all') {
        $query->where('membership_plan_id', $filters['plan_id']);
    }

    if (!empty($filters['status']) && $filters['status'] !== 'all') {
        $query->where('status', $filters['status']);
    }

    if (!empty($filters['search'])) {
        $search = $filters['search'];
        $query->whereHas('member', function ($q) use ($search) {
            $q->where('name', 'like', "%{$search}%")
              ->orWhere('member_code', 'like', "%{$search}%");
        });
    }

    $renewals = $query->get();
    
    $stats = $this->reportService->getRenewalStats($startDate, $endDate);

    $pdf = Pdf::loadView('exports.renewal-pdf', [
        'renewals' => $renewals,
        'stats' => $stats,
        'startDate' => $startDate->format('d/m/Y'),
        'endDate' => $endDate->format('d/m/Y'),
    ]);

    return $pdf->download('renewal-report-' . now()->format('Y-m-d') . '.pdf');
}

    
}