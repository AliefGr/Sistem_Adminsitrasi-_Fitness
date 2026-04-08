<?php

namespace App\Http\Controllers\Member;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Carbon\Carbon;

class MemberTransactionController extends Controller
{
    /**
     * Tampilkan halaman riwayat transaksi member
     */
    public function index(Request $request)
    {
        $user = auth()->user();
        $member = $user->member;

        if (!$member) {
            return redirect()->route('member.dashboard')
                ->with('error', 'Member data not found');
        }

        // Filter parameters
        $startDate = $request->get('start_date') 
            ? Carbon::parse($request->start_date)->startOfDay() 
            : Carbon::now()->subMonths(3)->startOfDay();
        
        $endDate = $request->get('end_date') 
            ? Carbon::parse($request->end_date)->endOfDay() 
            : Carbon::now()->endOfDay();
        
        $type = $request->get('type', 'all');
        $search = $request->get('search', '');

        // Query transaksi member
        $query = Transaction::where('member_id', $member->id)
            ->whereBetween('created_at', [$startDate, $endDate])
            ->orderBy('created_at', 'desc');

        // Filter by type
        if ($type !== 'all') {
            $query->where('type', $type);
        }

        // Search by transaction code
        if ($search) {
            $query->where('transaction_code', 'like', "%{$search}%");
        }

        $transactions = $query->paginate(10)
            ->through(function ($transaction) {
                return [
                    'id' => $transaction->id,
                    'code' => $transaction->transaction_code,
                    'type' => $transaction->type,
                    'type_label' => $this->formatType($transaction->type),
                    'amount' => $transaction->total_amount,
                    'amount_formatted' => 'Rp ' . number_format($transaction->total_amount, 0, ',', '.'),
                    'payment_method' => $this->formatPaymentMethod($transaction->payment_method),
                    'status' => $transaction->status,
                    'status_badge' => $this->getStatusBadge($transaction->status),
                    'date' => $transaction->created_at->isoFormat('DD MMM YYYY'),
                    'time' => $transaction->created_at->isoFormat('HH:mm'),
                    'datetime' => $transaction->created_at->isoFormat('DD MMM YYYY HH:mm'),
                    'payment_method_raw' => $transaction->payment_method,
                ];
            });

        // Ringkasan
        $summary = [
            'total_transactions' => Transaction::where('member_id', $member->id)->count(),
            'total_spent' => Transaction::where('member_id', $member->id)
                ->where('status', 'completed')
                ->sum('total_amount'),
            'total_spent_formatted' => 'Rp ' . number_format(
                Transaction::where('member_id', $member->id)
                    ->where('status', 'completed')
                    ->sum('total_amount'), 
                0, ',', '.'
            ),
            'last_transaction' => Transaction::where('member_id', $member->id)
                ->latest()
                ->first()?->created_at->isoFormat('DD MMM YYYY'),
        ];

        return Inertia::render('Member/Transactions', [
            'member' => [
                'name' => $member->name,
                'member_code' => $member->member_code,
                'photo_url' => $member->photo_url,
            ],
            'transactions' => $transactions,
            'summary' => $summary,
            'filters' => [
                'start_date' => $startDate->format('Y-m-d'),
                'end_date' => $endDate->format('Y-m-d'),
                'type' => $type,
                'search' => $search,
            ],
        ]);
    }

    /**
     * Tampilkan detail transaksi
     */
    public function show($id)
    {
        $user = auth()->user();
        $member = $user->member;

        $transaction = Transaction::with(['member', 'membershipPlan'])
            ->where('member_id', $member->id)
            ->where('id', $id)
            ->firstOrFail();

        $detail = [
            'id' => $transaction->id,
            'code' => $transaction->transaction_code,
            'type' => $transaction->type,
            'type_label' => $this->formatType($transaction->type),
            'amount' => $transaction->total_amount,
            'amount_formatted' => 'Rp ' . number_format($transaction->total_amount, 0, ',', '.'),
            'payment_method' => $this->formatPaymentMethod($transaction->payment_method),
            'status' => $transaction->status,
            'status_badge' => $this->getStatusBadge($transaction->status),
            'date' => $transaction->created_at->isoFormat('DD MMMM YYYY'),
            'time' => $transaction->created_at->isoFormat('HH:mm'),
            'datetime' => $transaction->created_at->isoFormat('DD MMMM YYYY HH:mm'),
            'payment_method_raw' => $transaction->payment_method,
            'plan' => $transaction->membershipPlan ? [
                'name' => $transaction->membershipPlan->name,
                'price' => $transaction->membershipPlan->price,
                'duration' => $transaction->membershipPlan->duration_days . ' hari',
            ] : null,
            'metadata' => $transaction->metadata,
            'member' => [
                'name' => $transaction->member->name,
                'code' => $transaction->member->member_code,
                'email' => $transaction->member->email,
                'phone' => $transaction->member->phone,
            ],
        ];

        return Inertia::render('Member/TransactionDetail', [
            'transaction' => $detail,
        ]);
    }

    /**
     * Download invoice PDF
     */
    public function download($id)
    {
        $user = auth()->user();
        $member = $user->member;

        $transaction = Transaction::with(['member', 'membershipPlan'])
            ->where('member_id', $member->id)
            ->where('id', $id)
            ->firstOrFail();

        // Generate PDF (akan diimplementasikan nanti)
        // $pdf = Pdf::loadView('exports.invoice', ['transaction' => $transaction]);
        
        // return $pdf->download('invoice-' . $transaction->transaction_code . '.pdf');
        
        return response()->json([
            'success' => true,
            'message' => 'Download feature coming soon',
        ]);
    }

    private function formatType($type)
    {
        return match($type) {
            'member_registration' => 'Registrasi',
            'member_renewal' => 'Perpanjangan',
            'daily_visitor' => 'Visitor',
            default => $type,
        };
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
            'completed' => ['label' => 'Completed', 'class' => 'bg-green-100 text-green-800'],
            'pending' => ['label' => 'Pending', 'class' => 'bg-yellow-100 text-yellow-800'],
            'failed' => ['label' => 'Failed', 'class' => 'bg-red-100 text-red-800'],
            'expired' => ['label' => 'Expired', 'class' => 'bg-gray-100 text-gray-800'],
            default => ['label' => $status, 'class' => 'bg-gray-100 text-gray-800'],
        };
    }
}