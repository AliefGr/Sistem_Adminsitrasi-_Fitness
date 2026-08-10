<?php

use App\Http\Controllers\Admin\ActivityLogController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\EmailTemplateController;
use App\Http\Controllers\Admin\ExerciseController;
use App\Http\Controllers\Admin\FcRuleController;
use App\Http\Controllers\Admin\PermissionController;
use App\Http\Controllers\Admin\UserManagementController;
use App\Http\Controllers\Admin\WorkoutController as AdminWorkoutController;
use App\Http\Controllers\DailyVisitorController;
use App\Http\Controllers\KasirController;
use App\Http\Controllers\Member\MemberDashboardController;
use App\Http\Controllers\Member\MemberProfileController;
use App\Http\Controllers\Member\WorkoutController as MemberWorkoutController;
use App\Http\Controllers\MemberCardController;
use App\Http\Controllers\MemberController;
use App\Http\Controllers\MemberRegistrationController;
use App\Http\Controllers\MemberScanController;
use App\Http\Controllers\MembershipPlanController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\RenewalController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\Auth\SocialAuthController;
use App\Models\Transaction;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;

Route::get('/', function () {
    return Inertia::render('welcome', [
        'canRegister' => Features::enabled(Features::registration()),
    ]);
})->name('home');

// ===== GOOGLE OAUTH =====
Route::get('/auth/google', [SocialAuthController::class, 'redirectToGoogle'])->name('auth.google');
// Dua route callback: sesuaikan dengan yang didaftarkan di Google Cloud Console
Route::get('/auth/google/callback', [SocialAuthController::class, 'handleGoogleCallback'])->name('auth.google.callback');
Route::get('/auth/callback', [SocialAuthController::class, 'handleGoogleCallback'])->name('auth.callback');

Route::post('/chatbot/chat', [App\Http\Controllers\ChatbotController::class, 'chat'])
    ->name('chatbot.chat')
    ->middleware('throttle:15,1');

Route::middleware(['auth', 'verified'])->group(function () {
    // Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::get('/dashboard', [App\Http\Controllers\Admin\DashboardController::class, 'index'])
        ->name('dashboard');
    Route::get('/payment/{transaction}/success', [PaymentController::class, 'success'])
        ->name('payment.success');

    Route::get('/payment/{transaction}/error', [PaymentController::class, 'error'])->name('payment.error');

    Route::get('/payment/{transaction}/pending', [PaymentController::class, 'pending'])->name('payment.pending');

    // Checkout page (aksesibel oleh admin/super-admin, atau member pemilik transaksi)
    Route::get('/payment/checkout/{transaction}', function (Transaction $transaction) {
        $user = auth()->user();
        $transaction->load('member');

        // Jika member, pastikan dia pemilik transaksi ini
        if ($user->hasRole('member')) {
            $memberId = $user->member?->id;
            if ($transaction->member_id !== $memberId) {
                abort(403, 'Akses ditolak: bukan transaksi Anda.');
            }
        }

        return Inertia::render('Payment/Checkout', [
            'snap_token'       => $transaction->snap_token,
            'client_key'       => config('services.midtrans.client_key'),
            'order_id'         => $transaction->gateway_order_id ?? $transaction->transaction_code,
            'transaction_code' => $transaction->transaction_code,
            'transaction_id'   => $transaction->id,
            'type'             => $transaction->type,
            'is_production'    => config('services.midtrans.is_production', false),
            'customer_name'    => $transaction->customer_name ?? $transaction->member?->name ?? 'Pelanggan',
            'total_amount'     => $transaction->total_amount,
            'plan_name'        => $transaction->plan_name ?? $transaction->type,
        ]);
    })->name('payment.checkout');

    // Status pages
    Route::get('/payment/{transaction}/status', [PaymentController::class, 'checkStatus'])->name('payment.status');

    Route::get('/payment/finish', [PaymentController::class, 'finish'])->name('payment.finish');

    // Retry payment
    Route::post('/payments/{transaction}/retry', [PaymentController::class, 'retryPayment'])->name('payments.retry');

    // Verify payment status (AJAX polling)
    Route::get('/payment/{transaction}/verify', [PaymentController::class, 'verifyStatus'])->name('payment.verify');
});

// Midtrans callback (tidak butuh auth atau middleware apa pun)
Route::post('/payment/callback', [PaymentController::class, 'handleCallback'])
    ->name('payment.callback');

// Route::middleware('auth')->get('/member/card-data', [App\Http\Controllers\Member\MemberProfileController::class, 'showCard'])
//     ->name('member.card-data');

Route::middleware(['auth', 'role_or_permission:admin|super-admin'])->group(function () {

    // Route::get('/admin/dashboard', [DashboardControlle::class, 'index'])
    //     ->name('admin.dashboard');

    // Plan Member
    Route::get('/membership-plans', [MembershipPlanController::class, 'index'])->name('membership-plans.index');
    Route::get('/membership-plans/create', [MembershipPlanController::class, 'create'])->name('membership-plans.create');
    Route::post('/membership-plans', [MembershipPlanController::class, 'store'])->name('membership-plans.store');
    Route::get('/membership-plans/{membershipPlan}/edit', [MembershipPlanController::class, 'edit'])->name('membership-plans.edit');
    Route::put('/membership-plans/{membershipPlan}', [MembershipPlanController::class, 'update'])->name('membership-plans.update');
    Route::delete('/membership-plans/{membershipPlan}', [MembershipPlanController::class, 'destroy'])->name('membership-plans.destroy');
    Route::patch('/membership-plans/{membershipPlan}/toggle', [MembershipPlanController::class, 'toggleActive'])->name('membership-plans.toggle');

    // Members
    Route::get('/members', [MemberController::class, 'index'])->name('members.index');
    Route::post('/members/bulk-delete', [MemberController::class, 'bulkDelete'])->name('members.bulk-delete');
    Route::get('/members/create', [MemberController::class, 'create'])->name('members.create');
    Route::post('/members', [MemberController::class, 'store'])->name('members.store');
    Route::get('/members/{member}', [MemberController::class, 'show'])->name('members.show');
    Route::get('/members/{member}/edit', [MemberController::class, 'edit'])->name('members.edit');
    Route::put('/members/{member}', [MemberController::class, 'update'])->name('members.update');
    Route::delete('/members/{member}', [MemberController::class, 'destroy'])->name('members.destroy');
    Route::get('/members/{member}/print-card', [MemberCardController::class, 'print'])->name('members.print-card');

    // Kasir
    // Kasir System
    // Route::get('/kasir', [KasirController::class, 'index'])->name('kasir.index');
    Route::get('/kasir', [KasirController::class, 'index'])->name('kasir.index');
    Route::get('/kasir/stats', [KasirController::class, 'stats'])->name('kasir.stats');
    Route::get('/kasir/pending-members', [KasirController::class, 'pendingMembers'])->name('kasir.pending-members');
    Route::post('/kasir/pending/{member}/confirm-cash', [KasirController::class, 'confirmPendingCash'])->name('kasir.confirm-pending-cash');
    Route::post('/kasir/pending/{member}/cancel', [KasirController::class, 'cancelPending'])->name('kasir.cancel-pending');
    Route::post('/kasir/pending/{member}/regenerate-token', [KasirController::class, 'regenerateToken'])->name('kasir.regenerate-token');
    Route::get('/kasir/pending-transactions', [KasirController::class, 'pendingTransactions'])->name('kasir.pending-transactions');
    Route::post('/kasir/transactions/{transaction}/cancel', [KasirController::class, 'cancelTransaction'])->name('kasir.cancel-transaction');
    Route::post('/kasir/transactions/{transaction}/confirm-cash', [KasirController::class, 'confirmTransactionCash'])->name('kasir.confirm-transaction-cash');
    // Route::post('/members/scan', [MemberScanController::class, 'scan']);
    Route::get('/scan', [MemberScanController::class, 'index'])->name('scan.index');
    // Scan Member
    // Route::get('/scan', [MemberScanController::class, 'index']);
    Route::post('/scan/validate', [MemberScanController::class, 'validateCard'])->name('scan.validate');
    Route::get('/scan/search-members', [MemberScanController::class, 'searchMembers'])->name('scan.search-members');
    Route::post('/scan/checkin', [MemberScanController::class, 'checkIn'])->name('scan.checkin');
    Route::post('/scan/clear', [MemberScanController::class, 'clearScan'])->name('scan.clear');

    // Member Registration
    Route::post('/members/register', [MemberRegistrationController::class, 'register']);

    // Create payment
    Route::post('/payment/create', [PaymentController::class, 'createPayment'])
        ->name('payment.create');

    // ========== PAYMENT HISTORY ==========
    Route::prefix('admin')->name('admin.')->group(function () {
        Route::get('/payments', [App\Http\Controllers\Admin\PaymentHistoryController::class, 'index'])
            ->name('payments.index');
        Route::get('/payments/create', [App\Http\Controllers\Admin\PaymentHistoryController::class, 'create'])
            ->name('payments.create');
        Route::post('/payments', [App\Http\Controllers\Admin\PaymentHistoryController::class, 'store'])
            ->name('payments.store');
        Route::get('/payments/{id}', [App\Http\Controllers\Admin\PaymentHistoryController::class, 'show'])
            ->name('payments.show');
        Route::put('/payments/{id}/status', [App\Http\Controllers\Admin\PaymentHistoryController::class, 'updateStatus'])
            ->name('payments.update-status');
        Route::post('/payments/{id}/sync-midtrans', [App\Http\Controllers\Admin\PaymentHistoryController::class, 'syncMidtrans'])
            ->name('payments.sync-midtrans');
        Route::delete('/payments/{id}', [App\Http\Controllers\Admin\PaymentHistoryController::class, 'destroy'])
            ->name('payments.destroy');
    });



    // Route::post('/members/{member}/check-in', [MemberScanController::class, 'checkIn']);
    // Daily Visitors
    Route::post('/daily-visitors/store', [DailyVisitorController::class, 'store'])
        ->name('daily-visitors.store');
    Route::get('/daily-visitors/statistics', [DailyVisitorController::class, 'statistics'])
        ->name('daily-visitors.statistics');


    // Renewal routes
    // Route::prefix('renewal')->group(function () {
    //     Route::get('/plans', [RenewalController::class, 'getPlans'])->name('renewal.plans');
    //     Route::post('/calculate', [RenewalController::class, 'calculate'])->name('renewal.calculate');
    //     Route::post('/process', [RenewalController::class, 'renew'])->name('renewal.process');
    //     Route::get('/member/{member}', [RenewalController::class, 'getMemberInfo'])->name('renewal.member-info');
    //     Route::post('/search', [RenewalController::class, 'search'])->name('renewal.search');
    //     Route::get('/stats', [RenewalController::class, 'stats'])->name('renewal.stats');
    //     Route::get('/recent', [RenewalController::class, 'recent'])->name('renewal.recent');
    // });

    // Route::post('/renewal/process', [RenewalController::class, 'renew'])->name('renewal.process');
    Route::post('/renewal/search', [RenewalController::class, 'search'])->name('renewal.search');
    Route::post('/renewal/calculate', [RenewalController::class, 'calculate'])->name('renewal.calculate');
    Route::post('/renewal/process', [RenewalController::class, 'renew'])->name('renewal.process');
    Route::get('/renewal/recent', [RenewalController::class, 'recent'])->name('renewal.recent');
    Route::get('/renewal/stats', [RenewalController::class, 'stats'])->name('renewal.stats');
    Route::get('/renewal/expired-members', [RenewalController::class, 'expiredMembers'])->name('renewal.expired-members');

    // Payment callback
    // Payment routes
    // Route::post('/payment/create', [PaymentController::class, 'createPayment'])->name('payment.create');
    // Route::post('/payment/callback', [PaymentController::class, 'handleCallback'])->name('payment.callback');
    // Route::get('/payment/success', [PaymentController::class, 'success'])->name('payment.success');
    // Route::get('/payment/error', [PaymentController::class, 'error'])->name('payment.error');
    // Route::get('/payment/pending', [PaymentController::class, 'pending'])->name('payment.pending');
    // Route::get('/payment/status/{renewal}', [PaymentController::class, 'checkStatus'])->name('payment.status');

    // Email Templates Management
    Route::resource('email-templates', \App\Http\Controllers\Admin\EmailTemplateController::class);
    Route::get('email-templates/{emailTemplate}/preview', [EmailTemplateController::class, 'preview'])
        ->name('admin.email-templates.preview');
    Route::post('email-templates/{emailTemplate}/send-test', [EmailTemplateController::class, 'sendTest'])
        ->name('admin.email-templates.send-test');
    Route::get('email-templates/variables', [EmailTemplateController::class, 'variables'])
        ->name('admin.email-templates.variables');
    Route::post('email-templates/{emailTemplate}/restore/{versionId}', [EmailTemplateController::class, 'restoreVersion'])
        ->name('admin.email-templates.restore');
});

Route::get('/reports/revenue', [App\Http\Controllers\ReportController::class, 'revenue'])
    ->name('reports.revenue');

Route::get('/reports/members', [App\Http\Controllers\ReportController::class, 'members'])
    ->name('reports.members');

Route::get('/reports/visitors', [App\Http\Controllers\ReportController::class, 'visitors'])
    ->name('reports.visitors');

// NEW: Renewal Report
Route::get('/reports/renewals', [App\Http\Controllers\ReportController::class, 'renewals'])
    ->name('reports.renewals');

Route::get('/reports/export/excel', [ReportController::class, 'exportExcel'])
    ->name('reports.export.excel');

Route::get('/reports/export/pdf', [ReportController::class, 'exportPDF'])
    ->name('reports.export.pdf');

// Export Members
Route::get('/reports/members/export/excel', [App\Http\Controllers\ReportController::class, 'exportMembersExcel'])
    ->name('reports.members.export.excel');

Route::get('/reports/members/export/pdf', [App\Http\Controllers\ReportController::class, 'exportMembersPDF'])
    ->name('reports.members.export.pdf');

Route::get('/reports/visitors/export/excel', [App\Http\Controllers\ReportController::class, 'exportVisitorsExcel'])
    ->name('reports.visitors.export.excel');

Route::get('/reports/visitors/export/pdf', [App\Http\Controllers\ReportController::class, 'exportVisitorsPDF'])
    ->name('reports.visitors.export.pdf');

Route::get('/reports/renewals/export/excel', [App\Http\Controllers\ReportController::class, 'exportRenewalsExcel'])
    ->name('reports.renewals.export.excel');

Route::get('/reports/renewals/export/pdf', [App\Http\Controllers\ReportController::class, 'exportRenewalsPDF'])
    ->name('reports.renewals.export.pdf');


// USER MANAGEMENT
Route::middleware(['auth', 'role_or_permission:super-admin|view users'])->group(function () {
    Route::get('/users', [UserManagementController::class, 'index'])->name('users.index');
    Route::get('/users/create', [UserManagementController::class, 'create'])->middleware('can:create users')->name('users.create');
    Route::post('/users', [UserManagementController::class, 'store'])->middleware('can:create users')->name('users.store');
    Route::get('/users/{user}', [UserManagementController::class, 'show'])->name('users.show');
    Route::get('/users/{user}/edit', [UserManagementController::class, 'edit'])->middleware('can:edit users')->name('users.edit');
    Route::put('/users/{user}', [UserManagementController::class, 'update'])->middleware('can:edit users')->name('users.update');
    Route::post('/users/{user}/reset-password', [UserManagementController::class, 'resetPassword'])->middleware('can:edit users')->name('users.reset-password');
    Route::delete('/users/{user}', [UserManagementController::class, 'destroy'])->middleware('can:delete users')->name('users.destroy');
    Route::post('/users/bulk-action', [UserManagementController::class, 'bulkAction'])->name('users.bulk-action');
});

// ===== ADMIN: WORKOUT SCHEDULING (super-admin & admin only) =====
Route::middleware(['auth', 'role:super-admin|admin'])->prefix('admin')->name('admin.')->group(function () {
    // Lihat jadwal latihan semua member
    Route::get('/workout', [AdminWorkoutController::class, 'index'])->name('workout.index');
    Route::get('/workout/{member}', [AdminWorkoutController::class, 'show'])->name('workout.show');

    // CRUD FC Rules
    Route::resource('fc-rules', FcRuleController::class);

    // CRUD Exercises
    Route::resource('exercises', ExerciseController::class);
});

// SUPER-ADMIN ONLY: Permission Management & Activity Log
Route::middleware(['auth', 'role:super-admin'])->group(function () {
    Route::get('/permissions', [PermissionController::class, 'index'])->name('permissions.index');
    Route::put('/permissions/{role}', [PermissionController::class, 'updateRolePermissions'])->name('permissions.update');
});

Route::middleware(['auth', 'role_or_permission:super-admin|view logs'])->group(function () {
    Route::get('/activity-logs', [ActivityLogController::class, 'index'])->name('activity-logs.index');
});

Route::get('/settings/download-card', [MemberProfileController::class, 'downloadCard'])
    ->name('settings.download-card');

Route::get('/debug/midtrans/{transaction}', function ($transactionId) {
    $transaction = \App\Models\Transaction::find($transactionId);

    if (!$transaction) {
        return response()->json(['error' => 'Transaction not found']);
    }

    // Coba generate token lagi
    $controller = new \App\Http\Controllers\PaymentController();
    $token = $controller->generateMidtransToken($transaction);

    return response()->json([
        'transaction' => [
            'id' => $transaction->id,
            'code' => $transaction->transaction_code,
            'snap_token' => $transaction->snap_token,
            'gateway_order_id' => $transaction->gateway_order_id,
        ],
        'new_token' => $token ? substr($token, 0, 30) . '...' : null,
        'midtrans_config' => [
            'server_key' => config('services.midtrans.server_key') ? 'Set' : 'Not Set',
            'client_key' => config('services.midtrans.client_key') ? 'Set' : 'Not Set',
        ],
        'callback_urls' => [
            'finish' => route('payment.finish'),
            'callback' => route('payment.callback'),
        ]
    ]);
});
// Route untuk test callback simulation
Route::get('/test-callback/{transaction}', function ($transactionId) {
    $transaction = \App\Models\Transaction::find($transactionId);

    if (!$transaction) {
        return 'Transaction not found';
    }

    // Simulate Midtrans callback
    $mockData = [
        'order_id' => $transaction->transaction_code,
        'transaction_status' => 'settlement',
        'status_code' => '200',
        'gross_amount' => $transaction->total_amount,
        'signature_key' => 'test-signature',
        'transaction_id' => 'mock-' . time(),
        'payment_type' => 'credit_card',
    ];

    // Hit callback endpoint
    $client = new \GuzzleHttp\Client();

    try {
        $response = $client->post(url('/payment/callback'), [
            'form_params' => $mockData,
            'headers' => [
                'Accept' => 'application/json',
            ]
        ]);

        return response()->json([
            'status' => $response->getStatusCode(),
            'body' => json_decode($response->getBody(), true),
            'mock_data' => $mockData,
        ]);

    } catch (\Exception $e) {
        return response()->json([
            'error' => $e->getMessage(),
            'mock_data' => $mockData,
        ], 500);
    }
});


Route::middleware(['auth', 'role:member'])->prefix('member')->name('member.')->group(function () {
    Route::get('/dashboard', [MemberDashboardController::class, 'index'])->name('dashboard');
    // Self Renewal
    Route::get('/renew', [App\Http\Controllers\Member\MemberRenewalController::class, 'index'])
        ->name('renew');
    Route::post('/renew/calculate', [App\Http\Controllers\Member\MemberRenewalController::class, 'calculate'])
        ->name('renew.calculate');
    Route::post('/renew/process', [App\Http\Controllers\Member\MemberRenewalController::class, 'process'])
        ->name('renew.process');
    Route::get('/renew/finish', [App\Http\Controllers\Member\MemberRenewalController::class, 'finish'])
        ->name('renew.finish');



    // Transactions
    Route::get('/transactions', [App\Http\Controllers\Member\MemberTransactionController::class, 'index'])
        ->name('transactions');
    Route::get('/transactions/{id}', [App\Http\Controllers\Member\MemberTransactionController::class, 'show'])
        ->name('transactions.show');
    Route::post('/transactions/{transaction}/cancel', [App\Http\Controllers\Member\MemberTransactionController::class, 'cancel'])
        ->name('transactions.cancel');
    Route::get('/transactions/{id}/download', [App\Http\Controllers\Member\MemberTransactionController::class, 'download'])
        ->name('transactions.download');
    Route::delete('/transactions/bulk-delete', [App\Http\Controllers\Member\MemberTransactionController::class, 'bulkDelete'])
        ->name('transactions.bulk-delete');

    // Check-ins
    Route::get('/checkins', [App\Http\Controllers\Member\MemberCheckinController::class, 'index'])
        ->name('checkins');
    Route::get('/checkins/{id}', [App\Http\Controllers\Member\MemberCheckinController::class, 'show'])
        ->name('checkins.show');

    // ===== WORKOUT SCHEDULING (FORWARD CHAINING) =====
    Route::prefix('workout')->name('workout.')->group(function () {
        Route::get('/', [MemberWorkoutController::class, 'index'])->name('index');
        Route::get('/create', [MemberWorkoutController::class, 'create'])->name('create');
        Route::post('/', [MemberWorkoutController::class, 'store'])->name('store');
        Route::post('/mark-done', [MemberWorkoutController::class, 'markDone'])->name('mark-done');
        Route::post('/skip', [MemberWorkoutController::class, 'skip'])->name('skip');
    });
});


require __DIR__ . '/settings.php';
