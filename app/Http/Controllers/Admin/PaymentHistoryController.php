<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use App\Models\Member;
use App\Models\MembershipPlan;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Illuminate\Support\Str;
use Carbon\Carbon;

class PaymentHistoryController extends Controller
{
    /**
     * Display a listing of transactions.
     */
    public function index(Request $request)
    {
        $query = Transaction::with(['member', 'membershipPlan', 'user'])
            ->orderBy('created_at', 'desc');

        // Search by member name, member code, or invoice
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('transaction_code', 'like', "%{$search}%")
                  ->orWhereHas('member', function ($q2) use ($search) {
                      $q2->where('name', 'like', "%{$search}%")
                         ->orWhere('member_code', 'like', "%{$search}%");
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
                return [
                    'id'               => $transaction->id,
                    'invoice'          => $transaction->transaction_code,
                    'member_name'      => $transaction->member->name ?? 'Guest',
                    'member_code'      => $transaction->member->member_code ?? '-',
                    'date'             => $transaction->created_at->isoFormat('DD MMM YYYY HH:mm'),
                    'plan'             => $transaction->membershipPlan->name ?? '-',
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
        $transaction = Transaction::with(['member', 'membershipPlan', 'user'])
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

        $transaction = Transaction::with(['member', 'membershipPlan'])
            ->findOrFail($id);

        $newStatus   = $request->status;
        $oldStatus   = $transaction->status;
        $updatedBy   = auth()->user()->name;

        DB::beginTransaction();

        try {
            if ($newStatus === 'completed') {
                // Aktifkan member saat transaksi dikonfirmasi berhasil
                if ($transaction->member) {
                    $duration    = $transaction->membershipPlan->duration_days ?? 30;
                    $expiryDate  = now()->addDays($duration);

                    $transaction->member->update([
                        'status'             => 'active',
                        'payment_status'     => 'paid',
                        'join_date'          => $transaction->type === 'member_registration'
                                                    ? now()
                                                    : $transaction->member->join_date,
                        'membership_expiry'  => $expiryDate,
                        'membership_plan_id' => $transaction->membership_plan_id,
                    ]);
                }

                $transaction->update([
                    'status'           => $newStatus,
                    'paid_at'          => now(),
                    'gateway_response' => array_merge(
                        $transaction->gateway_response ?? [],
                        ['status_updated_by' => $updatedBy, 'previous_status' => $oldStatus]
                    ),
                ]);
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
            'pending' => ['label' => 'Pending', 'class' => 'bg-yellow-100 text-yellow-800'],
            'failed' => ['label' => 'Failed', 'class' => 'bg-red-100 text-red-800'],
            'cancelled' => ['label' => 'Cancelled', 'class' => 'bg-gray-100 text-gray-800'],
            default => ['label' => $status, 'class' => 'bg-gray-100 text-gray-800'],
        };
    }
}