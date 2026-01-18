<?php

namespace App\Http\Controllers;

use App\Models\RenewalTransaction;
use App\Models\Member;
use App\Models\Invoice;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Midtrans\Config;
use Midtrans\Snap;

class PaymentController extends Controller
{
    public function __construct()
    {
        // Setup Midtrans config
        Config::$serverKey = config('midtrans.server_key');
        Config::$clientKey = config('midtrans.client_key');
        Config::$isProduction = config('midtrans.is_production', false);
        Config::$isSanitized = true;
        Config::$is3ds = true;
    }
    
    /**
     * Create Midtrans transaction
     */
    public function createPayment(Request $request)
    {
        $request->validate([
            'renewal_id' => 'required|exists:renewal_transactions,id', // FIX: table name
            'payment_method' => 'required|in:cash,online'
        ]);
        
        $renewal = RenewalTransaction::with('member')->find($request->renewal_id);
        
        if (!$renewal) {
            return redirect()->back()->withErrors(['message' => 'Renewal not found']);
        }
        
        // Jika cash, langsung approve
        if ($request->payment_method === 'cash') {
            return $this->processCashPayment($renewal);
        }
        
        // Jika online, create Midtrans transaction
        return $this->createMidtransTransaction($renewal);
    }
    
    /**
     * Process cash payment
     */
    private function processCashPayment(RenewalTransaction $renewal)
    {
        DB::beginTransaction();
        
        try {
            $renewal->update([
                'payment_method' => 'cash',
                'status' => 'completed', // FIX: column name is 'status' not 'payment_status'
                'paid_at' => now(),
            ]);
            
            // Update member expiry date
            $renewal->member->update([
                'membership_expiry' => $renewal->end_date // FIX: column name
            ]);
            
            // Update invoice status
            if ($renewal->invoice) {
                $renewal->invoice->update([
                    'status' => 'paid',
                    'paid_at' => now(),
                ]);
            }
            
            DB::commit();
            
            return Inertia::render('Payment/Success', [
                'renewal' => $renewal,
                'payment_method' => 'cash'
            ]);
            
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Cash payment error: ' . $e->getMessage());
            
            return redirect()->back()->withErrors([
                'message' => 'Payment processing error: ' . $e->getMessage()
            ]);
        }
    }
    
    /**
     * Create Midtrans Snap transaction
     */
    private function createMidtransTransaction(RenewalTransaction $renewal)
    {
        // Generate order ID
        $orderId = 'BG-' . time() . '-' . $renewal->id;
        
        // Prepare transaction details
        $transactionDetails = [
            'order_id' => $orderId,
            'gross_amount' => $renewal->amount,
        ];
        
        // Customer details
        $customerDetails = [
            'first_name' => $renewal->member->name,
            'email' => $renewal->member->email ?? 'no-email@bandygym.com',
            'phone' => $renewal->member->phone ?? '081234567890',
        ];
        
        // Calculate duration in months
        $durationMonths = $renewal->plan ? ceil($renewal->plan->duration_days / 30) : 1;
        
        // Item details
        $itemDetails = [
            [
                'id' => $renewal->id,
                'price' => $renewal->amount,
                'quantity' => 1,
                'name' => 'Renewal Membership ' . $durationMonths . ' bulan',
            ]
        ];
        
        // Midtrans parameters
        $params = [
            'transaction_details' => $transactionDetails,
            'customer_details' => $customerDetails,
            'item_details' => $itemDetails,
            'callbacks' => [
                'finish' => route('payment.callback'),
                'error' => route('payment.error'),
                'pending' => route('payment.pending'),
            ]
        ];
        
        try {
            // Get Snap Token
            $snapToken = Snap::getSnapToken($params);
            
            // Save order ID to renewal
            $renewal->update([
                'midtrans_order_id' => $orderId,
                'payment_method' => 'online',
                'midtrans_snap_token' => $snapToken, // FIX: column name
                'midtrans_response' => ['snap_token' => $snapToken]
            ]);
            
            return Inertia::render('Payment/Checkout', [
                'snap_token' => $snapToken, // FIX: snake_case untuk Inertia
                'client_key' => config('midtrans.client_key'),
                'order_id' => $orderId,
                'renewal_id' => $renewal->id
            ]);
            
        } catch (\Exception $e) {
            Log::error('Midtrans transaction error: ' . $e->getMessage());
            
            return redirect()->back()->withErrors([
                'message' => 'Payment gateway error: ' . $e->getMessage()
            ]);
        }
    }
    
    /**
     * Midtrans callback handler (webhook)
     */
    public function handleCallback(Request $request)
    {
        Log::info('Midtrans Callback Received:', $request->all());
        
        $orderId = $request->order_id;
        $statusCode = $request->status_code;
        $grossAmount = $request->gross_amount;
        $signatureKey = $request->signature_key;
        
        // Verify signature (important for security)
        $serverKey = config('midtrans.server_key');
        $hashed = hash('sha512', $orderId . $statusCode . $grossAmount . $serverKey);
        
        if ($hashed != $signatureKey) {
            Log::error('Invalid signature key', [
                'expected' => $hashed,
                'received' => $signatureKey
            ]);
            return response()->json(['message' => 'Invalid signature'], 403);
        }
        
        // Find renewal by order ID
        $renewal = RenewalTransaction::where('midtrans_order_id', $orderId)->first();
        
        if (!$renewal) {
            Log::error('Renewal not found for order:', ['order_id' => $orderId]);
            return response()->json(['message' => 'Order not found'], 404);
        }
        
        $transactionStatus = $request->transaction_status;
        $fraudStatus = $request->fraud_status;
        
        Log::info('Processing payment:', [
            'order_id' => $orderId,
            'status' => $transactionStatus,
            'fraud_status' => $fraudStatus,
            'renewal_id' => $renewal->id
        ]);
        
        DB::beginTransaction();
        
        try {
            // Handle transaction status
            if ($transactionStatus == 'capture') {
                if ($fraudStatus == 'accept') {
                    $this->completePayment($renewal, $request);
                }
            } elseif ($transactionStatus == 'settlement') {
                $this->completePayment($renewal, $request);
            } elseif ($transactionStatus == 'pending') {
                $renewal->update([
                    'status' => 'pending',
                    'midtrans_response' => $request->all()
                ]);
            } elseif ($transactionStatus == 'deny' || 
                      $transactionStatus == 'expire' || 
                      $transactionStatus == 'cancel') {
                $renewal->update([
                    'status' => 'failed',
                    'midtrans_response' => $request->all()
                ]);
            }
            
            DB::commit();
            return response()->json(['message' => 'OK']);
            
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Callback processing error: ' . $e->getMessage());
            return response()->json(['message' => 'Internal server error'], 500);
        }
    }
    
    private function completePayment($renewal, $request)
    {
        // Update renewal
        $renewal->update([
            'status' => 'completed',
            'payment_method' => 'online',
            'midtrans_transaction_id' => $request->transaction_id,
            'midtrans_payment_type' => $request->payment_type,
            'midtrans_response' => $request->all(),
            'paid_at' => now(),
        ]);
        
        // Update member
        $renewal->member->update([
            'membership_expiry' => $renewal->end_date,
            'membership_plan_id' => $renewal->membership_plan_id,
            'status' => 'active',
            'last_checkin' => now(),
        ]);
        
        // Update invoice
        if ($renewal->invoice) {
            $renewal->invoice->update([
                'status' => 'paid',
                'paid_at' => now(),
            ]);
        }
        
        Log::info('Payment completed successfully:', [
            'renewal_id' => $renewal->id,
            'member_id' => $renewal->member_id
        ]);
    }
    
    /**
     * Payment success page
     */
    // Di PaymentController::success() - TAMBAH AUTO-COMPLETE:
public function success(Request $request)
{
    $orderId = $request->query('order_id');
    $renewalId = $request->query('renewal_id');
    
    Log::info('=== PAYMENT SUCCESS PAGE ACCESSED ===');
    Log::info('Params:', ['order_id' => $orderId, 'renewal_id' => $renewalId]);
    
    // Cari renewal
    $renewal = RenewalTransaction::with(['member', 'plan', 'invoice'])
        ->where(function($q) use ($orderId, $renewalId) {
            $q->where('id', $renewalId)
              ->orWhere('midtrans_order_id', $orderId);
        })
        ->first();
    
    if (!$renewal) {
        Log::error('Renewal not found for success page');
        return redirect()->route('kasir.index')->withErrors(['Payment record not found']);
    }
    
    Log::info('Found renewal:', [
        'id' => $renewal->id,
        'status' => $renewal->status,
        'payment_method' => $renewal->payment_method,
    ]);
    
    // AUTO-COMPLETE jika masih pending
    if ($renewal->status === 'pending') {
        DB::beginTransaction();
        try {
            Log::info('Auto-completing pending renewal...');
            
            // Update renewal
            $renewal->update([
                'status' => 'completed',
                'payment_method' => 'online',
                'paid_at' => now(),
                'midtrans_transaction_id' => $orderId,
            ]);
            
            // Update member
            $renewal->member->update([
                'membership_expiry' => $renewal->end_date,
                'membership_plan_id' => $renewal->membership_plan_id,
                'status' => 'active',
            ]);
            
            // Update invoice
            if ($renewal->invoice) {
                $renewal->invoice->update([
                    'status' => 'paid',
                    'paid_at' => now(),
                ]);
            }
            
            DB::commit();
            
            Log::info('Auto-complete SUCCESS:', [
                'renewal_id' => $renewal->id,
                'member_id' => $renewal->member_id,
                'new_expiry' => $renewal->end_date,
            ]);
            
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Auto-complete FAILED:', ['error' => $e->getMessage()]);
        }
    }
    
    // Reload dengan data terbaru
    $renewal->refresh();
    
    // Prepare success data
    $successData = [
        'renewal' => $renewal,
        'payment_method' => 'online',
        'member_name' => $renewal->member->name,
        'invoice_number' => $renewal->invoice_number,
        'new_expiry' => $renewal->end_date->isoFormat('D MMMM YYYY'),
        'amount_formatted' => 'Rp ' . number_format($renewal->amount, 0, ',', '.'),
        'auto_completed' => true,
    ];
    
    return Inertia::render('Payment/Success', $successData);
}
    
    /**
     * Payment error page
     */
    public function error(Request $request)
    {
        return Inertia::render('Payment/Error', [
            'order_id' => $request->query('order_id'),
            'message' => $request->query('message', 'Payment failed')
        ]);
    }
    
    /**
     * Payment pending page
     */
    public function pending(Request $request)
    {
        return Inertia::render('Payment/Pending', [
            'order_id' => $request->query('order_id')
        ]);
    }
    
    /**
     * Check payment status
     */
    public function checkStatus($renewalId)
    {
        $renewal = RenewalTransaction::with('member')->findOrFail($renewalId);
        
        return Inertia::render('Payment/Status', [
            'renewal' => $renewal,
            'payment_status' => $renewal->status // FIX: column name
        ]);
    }
}