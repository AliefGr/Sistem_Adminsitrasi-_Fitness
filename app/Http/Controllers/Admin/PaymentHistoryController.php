<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use App\Models\Member;
use App\Models\MembershipPlan;
use App\Models\RenewalTransaction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Illuminate\Support\Str;
use Carbon\Carbon;
use Midtrans\Config;
use Midtrans\Transaction as MidtransTransaction;

class PaymentHistoryController extends Controller
{
    /**
     * Display a listing of transactions.
     */
    public function index(Request $request)
    {
        $query = Transaction::with(['member', 'membershipPlan', 'user', 'dailyVisitor'])
            ->orderBy('created_at', 'desc');

        // Search by member name, member code, or invoice
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('transaction_code', 'like', "%{$search}%")
                  ->orWhere('customer_name', 'like', "%{$search}%")
                  ->orWhereHas('member', function ($q2) use ($search) {
                      $q2->where('name', 'like', "%{$search}%")
                         ->orWhere('member_code', 'like', "%{$search}%");
                  })
                  ->orWhereHas('dailyVisitor', function ($q3) use ($search) {
                      $q3->where('visitor_name', 'like', "%{$search}%");
                  });
            });
        }

        // Filter by status
        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        // Filter by type (registrasi, renewal, dll)
        if ($request->filled('type') && $request->type !== 'all') {
            $query->where('type', $request->type);
        }

        // Filter by payment method
        if ($request->filled('payment_method') && $request->payment_method !== 'all') {
            $query->where('payment_method', $request->payment_method);
        }

        // Filter by date range
        if ($request->filled('start_date')) {
            $query->whereDate('created_at', '>=', $request->start_date);
        }
        if ($request->filled('end_date')) {
            $query->whereDate('created_at', '<=', $request->end_date);
        }

        $transactions = $query->paginate(15)
            ->through(function ($transaction) {
                // Tentukan nama yang ditampilkan berdasarkan tipe transaksi
                $displayName = match($transaction->type) {
                    'daily_visitor' => $transaction->dailyVisitor?->visitor_name
                        ?? $transaction->customer_name
                        ?? 'Tamu',
                    default => $transaction->member?->name
                        ?? $transaction->customer_name
                        ?? 'Tidak diketahui',
                };

                // Sub-info di bawah nama
                $subInfo = match($transaction->type) {
                    'daily_visitor' => $transaction->dailyVisitor?->visitor_type ?? '-',
                    default => $transaction->member?->member_code ?? '-',
                };

                return [
                    'id'               => $transaction->id,
                    'invoice'          => $transaction->transaction_code,
                    'member_name'      => $displayName,
                    'member_code'      => $subInfo,
                    'date'             => $transaction->created_at->isoFormat('DD MMM YYYY HH:mm'),
                    'plan'             => $transaction->membershipPlan?->name
                        ?? ($transaction->type === 'daily_visitor' ? ($transaction->dailyVisitor?->visitor_type ?? '-') : '-'),
                    'type'             => $transaction->type,
                    'amount'           => $transaction->total_amount,
                    'amount_formatted' => 'Rp ' . number_format((float) $transaction->total_amount, 0, ',', '.'),
                    'payment_method'   => $transaction->payment_method,
                    'status'           => $transaction->status,
                ];
            });

        // Stats ringkasan
        $allTx = Transaction::selectRaw('
            COUNT(*) as total,
            SUM(CASE WHEN status = "completed" THEN 1 ELSE 0 END) as completed,
            SUM(CASE WHEN status = "pending"   THEN 1 ELSE 0 END) as pending,
            SUM(CASE WHEN status = "failed"    THEN 1 ELSE 0 END) as failed,
            SUM(CASE WHEN status = "cancelled" THEN 1 ELSE 0 END) as cancelled,
            SUM(CASE WHEN status = "completed" THEN total_amount ELSE 0 END) as revenue
        ')->first();

        $stats = [
            'total'         => $allTx->total,
            'completed'     => $allTx->completed,
            'pending'       => $allTx->pending,
            'failed'        => $allTx->failed,
            'cancelled'     => $allTx->cancelled,
            'total_revenue' => 'Rp ' . number_format((float) ($allTx->revenue ?? 0), 0, ',', '.'),
        ];

        $statusOptions        = ['pending', 'completed', 'failed', 'cancelled'];
        $paymentMethodOptions = ['cash', 'midtrans'];

        return Inertia::render('Admin/PaymentHistory/Index', [
            'transactions'         => $transactions,
            'filters'              => $request->only(['search', 'status', 'payment_method', 'type', 'start_date', 'end_date']),
            'statusOptions'        => $statusOptions,
            'paymentMethodOptions' => $paymentMethodOptions,
            'stats'                => $stats,
        ]);
    }

    /**
     * Show transaction details.
     */
    public function show($id)
    {
        $transaction = Transaction::with(['member', 'membershipPlan', 'user', 'dailyVisitor'])
            ->findOrFail($id);

        return Inertia::render('Admin/PaymentHistory/Show', [
            'transaction' => [
                'id' => $transaction->id,
                'invoice' => $transaction->transaction_code,
                'type' => $transaction->type,
                'type_label' => $transaction->type === 'member_registration' ? 'Registrasi' : 'Perpanjangan',
                'status' => $transaction->status,
                'status_badge' => $this->getStatusBadge($transaction->status),
                'amount' => $transaction->total_amount,
                'amount_formatted' => 'Rp ' . number_format($transaction->total_amount, 0, ',', '.'),
                'payment_method' => $this->formatPaymentMethod($transaction->payment_method),
                'created_at' => $transaction->created_at->isoFormat('DD MMMM YYYY HH:mm'),
                'paid_at' => $transaction->paid_at?->isoFormat('DD MMMM YYYY HH:mm'),
                'member' => $transaction->member ? [
                    'id' => $transaction->member->id,
                    'name' => $transaction->member->name,
                    'member_code' => $transaction->member->member_code,
                    'email' => $transaction->member->email,
                    'phone' => $transaction->member->phone,
                ] : null,
                'plan' => $transaction->membershipPlan ? [
                    'id' => $transaction->membershipPlan->id,
                    'name' => $transaction->membershipPlan->name,
                    'price' => (float) $transaction->membershipPlan->price,
                    'duration_days' => $transaction->membershipPlan->duration_days,
                ] : null,
                'created_by' => $transaction->user?->name,
                'notes' => ($transaction->gateway_response)['notes'] ?? null,
            ],
        ]);
    }

    /**
     * Update transaction status.
     */
    public function updateStatus(Request $request, $id)
    {
        $request->validate([
            'status' => 'required|in:pending,completed,failed,cancelled',
        ]);

        $transaction = Transaction::with(['member', 'membershipPlan', 'dailyVisitor', 'renewalTransaction'])
            ->findOrFail($id);

        $newStatus   = $request->status;
        $oldStatus   = $transaction->status;
        $updatedBy   = auth()->user()->name;

        DB::beginTransaction();

        try {
            if ($newStatus === 'completed') {
                $transaction->update([
                    'status'  => $newStatus,
                    'paid_at' => now(),
                    'gateway_response' => array_merge(
                        $transaction->gateway_response ?? [],
                        ['status_updated_by' => $updatedBy, 'previous_status' => $oldStatus]
                    ),
                ]);

                // Aktifkan sesuai tipe transaksi
                switch ($transaction->type) {
                    case 'member_registration':
                        if ($transaction->member) {
                            $duration   = $transaction->membershipPlan?->duration_days ?? 30;
                            $expiryDate = now()->addDays($duration);
                            $transaction->member->update([
                                'status'             => 'active',
                                'payment_status'     => 'paid',
                                'join_date'          => now(),
                                'membership_expiry'  => $expiryDate,
                                'membership_plan_id' => $transaction->membership_plan_id,
                            ]);
                        }
                        break;

                    case 'member_renewal':
                        if ($transaction->member) {
                            $renewal = $transaction->renewalTransaction;
                            if ($renewal) {
                                $renewal->update(['status' => 'completed', 'paid_at' => now()]);
                                $transaction->member->update([
                                    'membership_expiry'  => $renewal->end_date,
                                    'membership_plan_id' => $renewal->membership_plan_id ?? $transaction->member->membership_plan_id,
                                    'status'             => 'active',
                                ]);
                            }
                        }
                        break;

                    case 'daily_visitor':
                        if ($transaction->dailyVisitor) {
                            $transaction->dailyVisitor->update([
                                'payment_status' => 'paid',
                                'status'         => 'completed',
                                'is_active'      => true,
                                'active_until'   => now()->addHours(24),
                            ]);
                        }
                        break;
                }

            } elseif ($newStatus === 'pending') {
                // Reset ke pending
                if ($transaction->member && $transaction->member->status === 'active') {
                    $transaction->member->update(['status' => 'pending']);
                }
                $transaction->update([
                    'status'           => $newStatus,
                    'paid_at'          => null,
                    'gateway_response' => array_merge(
                        $transaction->gateway_response ?? [],
                        ['status_updated_by' => $updatedBy, 'previous_status' => $oldStatus]
                    ),
                ]);
            } else {
                // Failed / Cancelled — update saja
                $transaction->update([
                    'status'           => $newStatus,
                    'gateway_response' => array_merge(
                        $transaction->gateway_response ?? [],
                        ['status_updated_by' => $updatedBy, 'previous_status' => $oldStatus]
                    ),
                ]);
            }

            DB::commit();

            $statusLabels = [
                'completed' => 'Berhasil',
                'pending'   => 'Menunggu',
                'failed'    => 'Gagal',
                'cancelled' => 'Dibatalkan',
            ];

            return response()->json([
                'success' => true,
                'message' => 'Status transaksi diubah menjadi ' . ($statusLabels[$newStatus] ?? $newStatus) . '.',
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Update payment status error: ' . $e->getMessage());
            return response()->json([
                'error' => 'Gagal memperbarui status: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function destroy($id)
    {
        try {
            $transaction = Transaction::findOrFail($id);
            $transaction->delete();

            return response()->json([
                'success' => true,
                'message' => 'Transaction deleted successfully',
            ]);
        } catch (\Exception $e) {
            Log::error('Delete transaction error: ' . $e->getMessage());
            return response()->json([
                'error' => 'Failed to delete transaction',
            ], 500);
        }
    }

    /**
     * Sinkronkan status transaksi Midtrans yang masih pending
     * dengan mengecek langsung ke Midtrans API.
     */
    public function syncMidtrans($id)
    {
        $transaction = Transaction::with(['member', 'membershipPlan', 'dailyVisitor', 'renewalTransaction'])
            ->findOrFail($id);

        if ($transaction->status !== 'pending') {
            return response()->json([
                'success' => false,
                'message' => 'Hanya transaksi Pending yang bisa disinkronkan.',
            ], 422);
        }

        // Setup Midtrans config
        Config::$serverKey    = config('services.midtrans.server_key');
        Config::$clientKey    = config('services.midtrans.client_key');
        Config::$isProduction = config('services.midtrans.is_production', false);
        Config::$isSanitized  = true;
        Config::$is3ds        = true;

        if (!config('services.midtrans.is_production', false)) {
            Config::$curlOptions = [
                CURLOPT_SSL_VERIFYPEER => false,
                CURLOPT_SSL_VERIFYHOST => false,
                CURLOPT_HTTPHEADER     => [],
            ];
        }

        try {
            $orderId = $transaction->gateway_order_id ?? $transaction->transaction_code;
            $status  = MidtransTransaction::status($orderId);
            $txStatus = $status->transaction_status ?? null;

            Log::info('Admin sync Midtrans status:', [
                'order_id'           => $orderId,
                'midtrans_status'    => $txStatus,
                'transaction_id'     => $transaction->id,
            ]);

            if (in_array($txStatus, ['settlement', 'capture'])) {
                DB::beginTransaction();
                try {
                    // 1. Update transaksi utama
                    $transaction->update([
                        'status'                 => 'completed',
                        'paid_at'                => now(),
                        'gateway_transaction_id' => $status->transaction_id ?? null,
                        'gateway_payment_type'   => $status->payment_type ?? null,
                    ]);

                    // 2. Update model terkait berdasarkan tipe
                    switch ($transaction->type) {
                        case 'member_registration':
                            if ($transaction->member) {
                                $duration   = $transaction->membershipPlan?->duration_days ?? 30;
                                $transaction->member->update([
                                    'status'             => 'active',
                                    'payment_status'     => 'paid',
                                    'join_date'          => now(),
                                    'membership_expiry'  => now()->addDays($duration),
                                    'membership_plan_id' => $transaction->membership_plan_id,
                                ]);
                            }
                            break;

                        case 'member_renewal':
                            if ($transaction->renewalTransaction) {
                                $renewal = $transaction->renewalTransaction;
                                $renewal->update(['status' => 'completed', 'paid_at' => now()]);
                                if ($transaction->member) {
                                    $transaction->member->update([
                                        'membership_expiry'  => $renewal->end_date,
                                        'membership_plan_id' => $renewal->membership_plan_id ?? $transaction->member->membership_plan_id,
                                        'status'             => 'active',
                                    ]);
                                }
                                // Update invoice jika ada
                                $invoice = \App\Models\Invoice::where('renewal_transaction_id', $renewal->id)->first();
                                if ($invoice) {
                                    $invoice->update(['status' => 'paid', 'paid_at' => now()]);
                                }
                            }
                            break;

                        case 'daily_visitor':
                            if ($transaction->dailyVisitor) {
                                $transaction->dailyVisitor->update([
                                    'payment_status' => 'paid',
                                    'status'         => 'completed',
                                    'is_active'      => true,
                                    'active_until'   => now()->addHours(24),
                                ]);
                            }
                            break;
                    }

                    DB::commit();

                    return response()->json([
                        'success' => true,
                        'message' => '✅ Status berhasil disinkronkan ke Completed. Pembayaran dikonfirmasi oleh Midtrans.',
                        'midtrans_status' => $txStatus,
                    ]);

                } catch (\Exception $e) {
                    DB::rollBack();
                    Log::error('Sync Midtrans DB error: ' . $e->getMessage());
                    throw $e;
                }

            } elseif (in_array($txStatus, ['deny', 'expire', 'cancel', 'failure'])) {
                $newStatus = match($txStatus) {
                    'expire' => 'expired',
                    'cancel' => 'cancelled',
                    default  => 'failed',
                };
                $transaction->update(['status' => $newStatus]);

                return response()->json([
                    'success' => true,
                    'message' => "Status diperbarui ke {$newStatus} sesuai Midtrans.",
                    'midtrans_status' => $txStatus,
                ]);

            } else {
                // Masih pending di Midtrans juga
                return response()->json([
                    'success' => false,
                    'message' => 'Pembayaran belum dikonfirmasi oleh Midtrans (status: ' . ($txStatus ?? 'unknown') . '). Pastikan pembayaran sudah diselesaikan.',
                    'midtrans_status' => $txStatus,
                ]);
            }

        } catch (\Exception $e) {
            Log::error('Sync Midtrans error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Gagal terhubung ke Midtrans: ' . $e->getMessage(),
            ], 500);
        }
    }

    private function formatPaymentMethod($method)
    {
        return match($method) {
            'midtrans' => 'Online',
            'cash' => 'Cash',
            'transfer' => 'Transfer',
            'qris' => 'QRIS',
            default => $method ?? 'Cash',
        };
    }

    private function getStatusBadge($status)
    {
        return match($status) {
            'completed' => ['label' => 'Success', 'class' => 'bg-green-100 text-green-800'],
            'pending'   => ['label' => 'Pending', 'class' => 'bg-yellow-100 text-yellow-800'],
            'failed'    => ['label' => 'Failed',  'class' => 'bg-red-100 text-red-800'],
            'cancelled' => ['label' => 'Cancelled', 'class' => 'bg-gray-100 text-gray-800'],
            default     => ['label' => $status, 'class' => 'bg-gray-100 text-gray-800'],
        };
    }
}