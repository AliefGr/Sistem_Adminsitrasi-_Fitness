<?php

namespace App\Http\Controllers;

use App\Models\Member;
use App\Models\MembershipPlan;
use App\Models\RenewalTransaction;
use App\Models\Invoice;
use Illuminate\Container\Attributes\Log;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;

class RenewalController extends Controller
{
    public function search(Request $request)
    {
        $request->validate([
            'card_number' => 'required|string|max:255',
        ]);
        
        $query = trim($request->card_number);
        
        $members = Member::query()
            ->where('card_number', $query)
            ->orWhere('member_code', $query)
            ->orWhere('name', 'like', '%' . $query . '%')
            ->with('membershipPlan')
            ->take(20)
            ->get();
        
        if ($members->isEmpty()) {
            return redirect()->back()
                ->with('renewal_error', '❌ Member tidak ditemukan. Periksa nomor kartu atau nama.');
        }
        
        if ($members->count() === 1) {
            $member = $members->first();
            return redirect()->back()
                ->with('member_info', $member->toInertiaArray())
                ->with('renewal_search_results', null);
        }

        return redirect()->back()
            ->with('renewal_search_results', $members->map(fn($m) => $m->toInertiaArray())->values()->all())
            ->with('member_info', null);
    }

    public function renew(Request $request)
    {
        $request->validate([
            'member_id' => 'required|exists:members,id',
            'plan_id' => 'required|exists:membership_plans,id',
            'payment_method' => 'required|in:cash,qris,transfer',
            'notes' => 'nullable|string|max:500',
        ]);

        try {
            // Get member and plan
            $member = Member::findOrFail($request->member_id);
            $plan = MembershipPlan::findOrFail($request->plan_id);

            // Validate member can renew
            if (!$member->isActive() && $member->status !== 'inactive') {
                return redirect()->route('kasir.index', ['tab' => 'renew'])
                    ->with('renewal_error', 'Member tidak dapat diperpanjang. Status: ' . $member->status);
            }

            // Calculate new expiry date
            $currentExpiry = $member->membership_expiry ?? now();
            if ($currentExpiry->isPast()) {
                $currentExpiry = now(); // Reset jika sudah expired
            }
            
            $newExpiry = $currentExpiry->copy()->addDays($plan->duration_days);

            // Generate invoice number
            $invoiceNumber = 'INV-' . date('Ymd') . '-' . strtoupper(Str::random(6));

            // Create renewal transaction
            $renewal = RenewalTransaction::create([
                'member_id' => $member->id,
                'membership_plan_id' => $plan->id,
                'staff_id' => auth()->id(),
                'start_date' => $currentExpiry,
                'end_date' => $newExpiry,
                'amount' => $plan->price,
                'payment_method' => $request->payment_method,
                'status' => 'completed',
                'invoice_number' => $invoiceNumber,
                'notes' => $request->notes,
            ]);

            // Create invoice
            $invoice = Invoice::create([
                'invoice_number' => $invoiceNumber,
                'renewal_transaction_id' => $renewal->id,
                'member_id' => $member->id,
                'items' => json_encode([
                    [
                        'description' => $plan->name . ' Membership - ' . $this->formatDuration($plan->duration_days),
                        'quantity' => 1,
                        'unit_price' => $plan->price,
                        'total' => $plan->price,
                    ]
                ]),
                'subtotal' => $plan->price,
                'tax' => 0,
                'total' => $plan->price,
                'status' => 'paid',
                'due_date' => now()->addDays(7),
                'paid_at' => now(),
            ]);

            // Update member expiry date
            $member->update([
                'membership_expiry' => $newExpiry,
                'membership_plan_id' => $plan->id,
                'status' => 'active',
                'last_checkin' => now(), // Reset last check-in
            ]);

            // Success response with Inertia
            return redirect()->route('kasir.index', ['tab' => 'renew'])
                ->with('renewal_success', '✅ Membership berhasil diperpanjang!')
                ->with('invoice_data', [
                    'invoice_number' => $invoiceNumber,
                    'member_name' => $member->name,
                    'member_code' => $member->member_code,
                    'plan_name' => $plan->name,
                    'duration' => $this->formatDuration($plan->duration_days),
                    'new_expiry' => $newExpiry->format('d M Y'),
                    'total' => $plan->price,
                    'total_formatted' => 'Rp ' . number_format($plan->price, 0, ',', '.'),
                    'payment_method' => $request->payment_method,
                    'staff_name' => auth()->user()->name,
                    'transaction_date' => now()->format('d M Y H:i'),
                ]);

        } catch (\Exception $e) {
            Log::error('Renewal error: ' . $e->getMessage());
            
            return redirect()->route('kasir.index', ['tab' => 'renew'])
                ->with('renewal_error', '❌ Gagal memproses perpanjangan: ' . $e->getMessage());
        }
    }

    private function formatDuration($days)
    {
        if ($days >= 365) {
            $years = floor($days / 365);
            return $years . ' Tahun';
        } elseif ($days >= 30) {
            $months = floor($days / 30);
            return $months . ' Bulan';
        } elseif ($days >= 7) {
            $weeks = floor($days / 7);
            return $weeks . ' Minggu';
        } else {
            return $days . ' Hari';
        }
    }
}
