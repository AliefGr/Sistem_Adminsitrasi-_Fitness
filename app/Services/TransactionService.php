// app/Services/TransactionService.php
<?php

namespace App\Services;

use App\Models\Transaction;
use App\Models\Member;
use App\Models\DailyVisitor;
use App\Models\RenewalTransaction;
use App\Services\MidtransService;
use Illuminate\Support\Str;

class TransactionService
{
    protected $midtransService;

    public function __construct(MidtransService $midtransService)
    {
        $this->midtransService = $midtransService;
    }

    /**
     * Create transaction for member registration
     */
    public function createMemberRegistration(Member $member, array $data)
    {
        $transaction = Transaction::create([
            'uuid' => Str::uuid(),
            'transaction_code' => Transaction::generateCode('member_registration'),
            'type' => 'member_registration',
            'status' => 'pending',
            'amount' => $data['amount'],
            'tax' => $data['tax'] ?? 0,
            'total_amount' => $data['amount'] + ($data['tax'] ?? 0),
            'member_id' => $member->id,
            'user_id' => auth()->id(), // admin yang buat
            'membership_plan_id' => $data['membership_plan_id'] ?? null,
            'payment_method' => $data['payment_method'] ?? 'cash',
            'expired_at' => now()->addHours(24), // expired dalam 24 jam
        ]);

        // If midtrans, generate snap token
        if ($data['payment_method'] === 'midtrans') {
            $this->setupMidtransPayment($transaction);
        }

        // Link to member
        $member->update(['registration_transaction_id' => $transaction->id]);

        return $transaction;
    }

    /**
     * Create transaction for daily visitor
     */
    public function createDailyVisitor(DailyVisitor $visitor, array $data)
    {
        $transaction = Transaction::create([
            'uuid' => Str::uuid(),
            'transaction_code' => Transaction::generateCode('daily_visitor'),
            'type' => 'daily_visitor',
            'status' => 'pending',
            'amount' => $data['amount'],
            'tax' => $data['tax'] ?? 0,
            'total_amount' => $data['amount'] + ($data['tax'] ?? 0),
            'daily_visitor_id' => $visitor->id,
            'user_id' => auth()->id(),
            'payment_method' => $data['payment_method'] ?? 'cash',
            'expired_at' => now()->addHours(2), // visitor payment expired cepat
        ]);

        // Link to visitor
        $visitor->update(['transaction_id' => $transaction->id]);

        return $transaction;
    }

    /**
     * Create transaction for member renewal
     */
    public function createMemberRenewal(RenewalTransaction $renewal, array $data)
    {
        $transaction = Transaction::create([
            'uuid' => Str::uuid(),
            'transaction_code' => Transaction::generateCode('member_renewal'),
            'type' => 'member_renewal',
            'status' => 'pending',
            'amount' => $renewal->amount,
            'tax' => 0,
            'total_amount' => $renewal->amount,
            'member_id' => $renewal->member_id,
            'user_id' => auth()->id(),
            'membership_plan_id' => $renewal->membership_plan_id,
            'payment_method' => $data['payment_method'] ?? 'cash',
            'expired_at' => now()->addHours(24),
        ]);

        // Link to renewal
        $renewal->update(['transaction_id' => $transaction->id]);

        return $transaction;
    }

    /**
     * Setup Midtrans payment for transaction
     */
    protected function setupMidtransPayment(Transaction $transaction)
    {
        $snapToken = $this->midtransService->createTransaction([
            'order_id' => $transaction->transaction_code,
            'gross_amount' => $transaction->total_amount,
            'customer_details' => [
                'first_name' => $transaction->member->full_name ?? 'Customer',
                'email' => $transaction->member->email ?? 'customer@example.com',
                'phone' => $transaction->member->phone ?? '',
            ],
        ]);

        $transaction->update([
            'snap_token' => $snapToken,
            'payment_gateway' => 'midtrans',
            'gateway_order_id' => $transaction->transaction_code,
        ]);
    }

    /**
     * Handle successful payment
     */
    public function handlePaymentSuccess(Transaction $transaction)
    {
        $transaction->markAsCompleted();

        // Trigger actions based on transaction type
        switch ($transaction->type) {
            case 'member_registration':
                $this->activateMemberRegistration($transaction);
                break;
            case 'daily_visitor':
                $this->activateDailyVisitor($transaction);
                break;
            case 'member_renewal':
                $this->activateMemberRenewal($transaction);
                break;
        }

        return $transaction;
    }

    protected function activateMemberRegistration(Transaction $transaction)
    {
        $member = $transaction->member;
        if ($member) {
            $member->update([
                'status' => 'active',
                'start_date' => now(),
                'expiry_date' => now()->addMonths($member->membershipPlan->duration_months ?? 1),
            ]);
            // Send email, generate card, etc.
        }
    }

    protected function activateDailyVisitor(Transaction $transaction)
    {
        $visitor = $transaction->dailyVisitor;
        if ($visitor) {
            $visitor->update(['is_active' => true]);
            // Generate QR code
        }
    }

    protected function activateMemberRenewal(Transaction $transaction)
    {
        $renewal = RenewalTransaction::where('transaction_id', $transaction->id)->first();
        if ($renewal) {
            $renewal->update(['status' => 'completed']);
            $member = $renewal->member;
            $member->update(['expiry_date' => $renewal->new_expiry_date]);
        }
    }
}