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
        $user   = auth()->user();
        $member = $user->member;

        if (!$member) {
            return redirect()->route('member.dashboard')
                ->with('error', 'Member data not found');
        }

        // Filter: status
        $status = $request->get('status') ?? 'all';

        // Filter: periode (preset) — fallback ke 'all' jika null
        $period = $request->get('period') ?? 'all';
        [$startDate, $endDate] = $this->resolvePeriod($period);

        // Query
        $query = Transaction::where('member_id', $member->id)
            ->when($startDate, fn($q) => $q->where('created_at', '>=', $startDate))
            ->when($endDate,   fn($q) => $q->where('created_at', '<=', $endDate))
            ->orderBy('created_at', 'desc');

        if ($status !== 'all') {
            $query->where('status', $status);
        }

        $transactions = $query->paginate(15)
            ->through(function ($transaction) {
                return [
                    'id'                 => $transaction->id,
                    'code'               => $transaction->transaction_code,
                    'type'               => $transaction->type,
                    'type_label'         => $this->formatType($transaction->type),
                    'amount'             => $transaction->total_amount,
                    'amount_formatted'   => 'Rp ' . number_format($transaction->total_amount, 0, ',', '.'),
                    'payment_method'     => $this->formatPaymentMethod($transaction->payment_method),
                    'payment_method_raw' => $transaction->payment_method,
                    'status'             => $transaction->status,
                    'status_badge'       => $this->getStatusBadge($transaction->status),
                    'date'               => $transaction->created_at->isoFormat('DD MMM YYYY'),
                    'time'               => $transaction->created_at->isoFormat('HH:mm'),
                    'datetime'           => $transaction->created_at->isoFormat('DD MMM YYYY HH:mm'),
                    'snap_token'         => $transaction->snap_token,
                ];
            });

        // Ringkasan
        $summary = [
            'total_transactions'  => Transaction::where('member_id', $member->id)->count(),
            'total_spent'         => Transaction::where('member_id', $member->id)->where('status', 'completed')->sum('total_amount'),
            'total_spent_formatted' => 'Rp ' . number_format(
                Transaction::where('member_id', $member->id)->where('status', 'completed')->sum('total_amount'),
                0, ',', '.'
            ),
            'last_transaction'    => Transaction::where('member_id', $member->id)
                ->latest()->first()?->created_at->isoFormat('DD MMM YYYY'),
        ];

        return Inertia::render('Member/Transactions', [
            'member'       => [
                'name'        => $member->name,
                'member_code' => $member->member_code,
                'photo_url'   => $member->photo_url,
            ],
            'transactions' => $transactions,
            'summary'      => $summary,
            'filters'      => [
                'status' => $status,
                'period' => $period,
            ],
        ]);
    }

    /**
     * Batalkan transaksi pending milik member sendiri
     */
    public function cancel(Transaction $transaction)
    {
        $user   = auth()->user();
        $member = $user->member;

        if (!$member || $transaction->member_id !== $member->id) {
            return back()->with('error', 'Akses ditolak.');
        }

        if ($transaction->status !== 'pending') {
            return back()->with('error', 'Hanya transaksi pending yang dapat dibatalkan.');
        }

        \DB::beginTransaction();
        try {
            $transaction->update(['status' => 'cancelled']);

            if ($transaction->type === 'member_renewal') {
                $renewal = $transaction->renewalTransaction;
                if ($renewal) {
                    $renewal->update(['status' => 'cancelled']);
                }
            }

            \DB::commit();
            return back()->with('success', 'Transaksi berhasil dibatalkan.');
        } catch (\Exception $e) {
            \DB::rollBack();
            \Illuminate\Support\Facades\Log::error('Cancel transaction error: ' . $e->getMessage());
            return back()->with('error', 'Gagal membatalkan transaksi: ' . $e->getMessage());
        }
    }

    /**
     * Hapus transaksi (bulk atau single) — hanya non-completed/non-pending
     */
    public function bulkDelete(Request $request)
    {
        $request->validate([
            'ids'   => 'required|array|min:1',
            'ids.*' => 'integer|exists:transactions,id',
        ]);

        $user   = auth()->user();
        $member = $user->member;

        if (!$member) {
            return back()->withErrors(['ids' => 'Member data not found.']);
        }

        // Pastikan semua transaksi milik member ini dan status bukan completed/pending
        $transactions = Transaction::whereIn('id', $request->ids)
            ->where('member_id', $member->id)
            ->whereNotIn('status', ['completed', 'pending'])
            ->get();

        if ($transactions->count() !== count($request->ids)) {
            return back()->withErrors([
                'ids' => 'Beberapa transaksi tidak dapat dihapus (bukan milik Anda, masih pending, atau sudah selesai).',
            ]);
        }

        $transactions->each->delete();

        return back()->with('success', $transactions->count() . ' transaksi berhasil dihapus.');
    }

    /**
     * Download invoice
     */
    public function download($id)
    {
        $user   = auth()->user();
        $member = $user->member;

        $transaction = Transaction::with(['member', 'membershipPlan'])
            ->where('member_id', $member->id)
            ->where('id', $id)
            ->firstOrFail();

        return response()->json([
            'success' => true,
            'message' => 'Download feature coming soon',
        ]);
    }

    // ── Helpers ──────────────────────────────────────────────────────────

    private function resolvePeriod(?string $period): array
    {
        return match ($period) {
            'today'      => [Carbon::today()->startOfDay(), Carbon::today()->endOfDay()],
            'this_week'  => [Carbon::now()->startOfWeek(), Carbon::now()->endOfWeek()],
            'last_week'  => [Carbon::now()->subWeek()->startOfWeek(), Carbon::now()->subWeek()->endOfWeek()],
            'this_month' => [Carbon::now()->startOfMonth(), Carbon::now()->endOfMonth()],
            'last_month' => [Carbon::now()->subMonth()->startOfMonth(), Carbon::now()->subMonth()->endOfMonth()],
            default      => [null, null], // 'all'
        };
    }

    private function formatType($type)
    {
        return match ($type) {
            'member_registration' => 'Registrasi',
            'member_renewal'      => 'Perpanjangan',
            'daily_visitor'       => 'Visitor',
            default               => $type,
        };
    }

    private function formatPaymentMethod($method)
    {
        return match ($method) {
            'midtrans' => 'Online',
            'cash'     => 'Cash',
            'transfer' => 'Transfer',
            'qris'     => 'QRIS',
            default    => $method ?? 'Cash',
        };
    }

    private function getStatusBadge($status)
    {
        return match ($status) {
            'completed'  => ['label' => 'Completed',  'class' => 'bg-green-100 text-green-800'],
            'pending'    => ['label' => 'Pending',     'class' => 'bg-yellow-100 text-yellow-800'],
            'failed'     => ['label' => 'Failed',      'class' => 'bg-red-100 text-red-800'],
            'expired'    => ['label' => 'Expired',     'class' => 'bg-gray-100 text-gray-800'],
            'cancelled'  => ['label' => 'Dibatalkan',  'class' => 'bg-slate-100 text-slate-800'],
            default      => ['label' => $status,       'class' => 'bg-gray-100 text-gray-800'],
        };
    }
}