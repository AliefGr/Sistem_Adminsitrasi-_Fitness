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

        // Search by member name or invoice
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
                    'id' => $transaction->id,
                    'invoice' => $transaction->transaction_code,
                    'member_name' => $transaction->member->name ?? 'Guest',
                    'member_code' => $transaction->member->member_code ?? '-',
                    'date' => $transaction->created_at->isoFormat('DD MMM YYYY HH:mm'),
                    'plan' => $transaction->membershipPlan->name ?? '-',
                    'amount' => $transaction->total_amount,
                    'amount_formatted' => 'Rp ' . number_format((float) $transaction->total_amount, 0, ',', '.'),
                    'payment_method' => $this->formatPaymentMethod($transaction->payment_method),
                    'status' => $transaction->status,
                    'type' => $transaction->type,
                ];
            });

        $statusOptions = ['pending', 'completed', 'failed', 'cancelled'];
        $paymentMethodOptions = ['cash', 'midtrans'];

        return Inertia::render('Admin/PaymentHistory/Index', [
            'transactions' => $transactions,
            'filters' => $request->only(['search', 'status', 'payment_method', 'start_date', 'end_date']),
            'statusOptions' => $statusOptions,
            'paymentMethodOptions' => $paymentMethodOptions,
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

        // Only allow status change from pending
        if ($transaction->status !== 'pending') {
            return response()->json([
                'error' => 'Only pending transactions can be updated',
            ], 422);
        }

        $newStatus = $request->status;

        DB::beginTransaction();

        try {
            // If status becomes completed, activate member
            if ($newStatus === 'completed') {
                $joinDate = now();
                $expiryDate = $joinDate->copy()->addDays($transaction->membershipPlan->duration_days ?? 30);

                if ($transaction->member) {
                    $transaction->member->update([
                        'status' => 'active',
                        'payment_status' => 'paid',
                        'join_date' => $transaction->type === 'member_registration' ? $joinDate : $transaction->member->join_date,
                        'membership_expiry' => $expiryDate,
                        'membership_plan_id' => $transaction->membership_plan_id,
                    ]);
                }

                $transaction->update([
                    'status' => $newStatus,
                    'paid_at' => now(),
                    'gateway_response' => array_merge(
                        $transaction->gateway_response ?? [],
                        ['status_updated_by' => auth()->user()->name]
                    ),
                ]);
            } else {
                // Failed or cancelled - just update status
                $transaction->update([
                    'status' => $newStatus,
                    'gateway_response' => array_merge(
                        $transaction->gateway_response ?? [],
                        ['status_updated_by' => auth()->user()->name]
                    ),
                ]);
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => "Transaction status updated to " . ucfirst($newStatus),
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Update status error: ' . $e->getMessage());

            return response()->json([
                'error' => 'Failed to update status: ' . $e->getMessage(),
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