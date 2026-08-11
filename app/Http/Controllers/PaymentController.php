<?php

namespace App\Http\Controllers;

use App\Models\Transaction;
use App\Models\Member;
use App\Models\DailyVisitor;
use App\Models\RenewalTransaction;
use App\Models\Invoice;
use App\Models\User;
use App\Mail\WelcomeMemberMail;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Inertia\Inertia;
use Midtrans\Config;
use Midtrans\Snap;
use Illuminate\Support\Str;

class PaymentController extends Controller
{
    public function __construct()
    {
        // Setup Midtrans config
        Config::$serverKey    = config('services.midtrans.server_key');
        Config::$clientKey    = config('services.midtrans.client_key');
        Config::$isProduction = config('services.midtrans.is_production', false);
        Config::$isSanitized  = true;
        Config::$is3ds        = true;

        // Fix SSL di environment development.
        // WAJIB sertakan CURLOPT_HTTPHEADER => [] karena Midtrans ApiRequestor
        // mengakses Config::$curlOptions[CURLOPT_HTTPHEADER] tanpa cek isset.
        if (!config('services.midtrans.is_production', false)) {
            Config::$curlOptions = [
                CURLOPT_SSL_VERIFYPEER => false,
                CURLOPT_SSL_VERIFYHOST => false,
                CURLOPT_HTTPHEADER     => [],
                CURLOPT_TIMEOUT        => 8,  // Max 8 detik per request (default ~21s → melebihi PHP timeout 30s)
            ];
        } else {
            // Production: tetap beri timeout aman
            Config::$curlOptions = [
                CURLOPT_HTTPHEADER => [],
                CURLOPT_TIMEOUT    => 10,
            ];
        }
    }
    
    /**
     * Create payment for ANY type (registration, renewal, visitor)
     */
    public function createPayment(Request $request)
    {
        $request->validate([
            'type'           => 'required|in:member_registration,member_renewal,daily_visitor',
            'payable_id'     => 'required|integer',
            'payment_method' => 'required|in:cash,midtrans,transfer,e_money',
            'amount'         => 'required|numeric|min:1000',
        ]);

        DB::beginTransaction();

        try {
            // Find the payable model
            $payable = $this->getPayableModel($request->type, $request->payable_id);

            if (!$payable) {
                DB::rollBack();
                return back()->withErrors(['message' => 'Data tidak ditemukan']);
            }

            // Create transaction
            $transaction = $this->createTransaction($request->type, $payable, $request->all());

            // Process based on payment method
            if ($request->payment_method === 'cash') {
                // processCashPayment handles its own commit
                DB::commit();
                return $this->processCashPayment($transaction, $payable);
            }

            // For online payment (Midtrans) — token harus berhasil sebelum commit
            $result = $this->processOnlinePayment($transaction, $payable);
            DB::commit();
            return $result;

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Payment creation error: ' . $e->getMessage());
            return back()->withErrors(['message' => 'Gagal membuat pembayaran: ' . $e->getMessage()]);
        }
    }
    
    /**
     * Get payable model based on type
     */
    private function getPayableModel($type, $id)
    {
        return match($type) {
            'member_registration' => Member::find($id),
            'member_renewal' => Member::find($id),
            'daily_visitor' => DailyVisitor::find($id),
            default => null,
        };
    }
    
    /**
     * Create transaction record
     */
    private function createTransaction($type, $payable, $data)
    {
        $transactionCode = $this->generateTransactionCode($type);
        
        $transactionData = [
            'uuid' => Str::uuid(),
            'transaction_code' => $transactionCode,
            'type' => $type,
            'status' => 'pending',
            'amount' => $data['amount'],
            'total_amount' => $data['amount'],
            'payment_method' => $data['payment_method'],
            'customer_name' => $this->getCustomerName($payable, $type),
            'customer_email' => $this->getCustomerEmail($payable, $type),
            'customer_phone' => $this->getCustomerPhone($payable, $type),
            'expired_at' => now()->addHours(24),
        ];
        
        // Add relationships
        switch ($type) {
            case 'member_registration':
            case 'member_renewal': // ✅ Sama-sama pakai member_id
                $transactionData['member_id'] = $payable->id;
                break;
            case 'daily_visitor':
                $transactionData['daily_visitor_id'] = $payable->id;
                break;
        }
        
        $transaction = Transaction::create($transactionData);
        
        // Link transaction to payable model
        $this->linkTransactionToPayable($transaction, $payable, $type);
        
        return $transaction;
    }
    
    /**
     * Generate transaction code
     */
    private function generateTransactionCode($type)
    {
        $prefix = match($type) {
            'member_registration' => 'REG',
            'member_renewal' => 'REN',
            'daily_visitor' => 'VIS',
            default => 'TRX'
        };
        
        $date = date('Ymd');
        $sequence = Transaction::whereDate('created_at', today())
            ->where('type', $type)
            ->count() + 1;
        
        return sprintf('%s-%s-%04d', $prefix, $date, $sequence);
    }
    
    /**
     * Get customer name from payable
     */
    private function getCustomerName($payable, $type)
    {
        return match($type) {
            'member_registration', 'member_renewal' => $payable->name,
            'daily_visitor' => $payable->visitor_name ?? 'Visitor',
            default => 'Customer',
        };
    }
    
    /**
     * Get customer email from payable
     */
    private function getCustomerEmail($payable, $type)
    {
        return match($type) {
            'member_registration', 'member_renewal' => $payable->email,
            'daily_visitor' => $payable->email ?? null,
            default => null,
        };
    }
    
    /**
     * Get customer phone from payable
     */
    private function getCustomerPhone($payable, $type)
    {
        return match($type) {
            'member_registration', 'member_renewal' => $payable->phone,
            'daily_visitor' => $payable->phone ?? null,
            default => null,
        };
    }
    
    /**
     * Link transaction to payable model
     */
    private function linkTransactionToPayable($transaction, $payable, $type)
    {
        switch ($type) {
            case 'member_registration':
                $payable->update(['registration_transaction_id' => $transaction->id]);
                break;
            case 'member_renewal':
                // $payable->update(['transaction_id' => $transaction->id]);
                break;
            case 'daily_visitor':
                $payable->update(['transaction_id' => $transaction->id]);
                break;
        }
    }
    
    /**
     * Process cash payment (immediate completion)
     */
    private function processCashPayment($transaction, $payable)
    {
        DB::beginTransaction();
        
        try {
            // Update transaction
            $transaction->update([
                'status' => 'completed',
                'paid_at' => now(),
            ]);
            
            // Process based on type
            $this->completePayment($transaction, $payable);
            
            DB::commit();
            
            // Redirect to success page
            return redirect()->route('payment.success', [
                'transaction' => $transaction->id,
            ])->with('message', 'Pembayaran cash berhasil diproses!');
            
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Cash payment error: ' . $e->getMessage());
            throw $e;
        }
    }
    
    /**
     * Process online payment (Midtrans)
     */
    private function processOnlinePayment($transaction, $payable)
    {
        try {
            // Generate Midtrans Snap token
            $snapToken = $this->generateMidtransToken($transaction);
            
            if (!$snapToken) {
                throw new \Exception('Gagal membuat token pembayaran');
            }
            
            // Update transaction with snap token
            $transaction->update([
                'snap_token' => $snapToken,
                'gateway_order_id' => $transaction->transaction_code,
            ]);
            
            // Redirect to payment page
            // return Inertia::render('Payment/TransactionPayment', [
            //     'transaction' => $transaction,
            //     'payable' => $payable,
            //     'snap_token' => $snapToken,
            //     'amount' => $transaction->total_amount,
            //     'payment_method' => 'midtrans',
            //     'title' => $this->getPaymentTitle($transaction->type),
            // ]);
            return redirect()->route('payment.checkout', [
                'transaction' => $transaction->id
            ]);
            
        } catch (\Exception $e) {
            Log::error('Online payment error: ' . $e->getMessage());
            throw $e;
        }
    }
    
    /**
     * Generate Midtrans Snap token
     */

   private function generateMidtransToken($transaction)
{
    $orderId    = $transaction->transaction_code;
    $expiredAt  = now()->addMinutes(15);
    $orderTime  = now()->format('Y-m-d H:i:s O');

    $params = [
        'transaction_details' => [
            'order_id'     => $orderId,
            'gross_amount' => (int) $transaction->total_amount,
        ],
        'customer_details' => [
            'first_name' => $transaction->customer_name,
            'email'      => $transaction->customer_email ?? 'customer@example.com',
            'phone'      => $transaction->customer_phone ?? '081234567890',
        ],
        'item_details' => [
            [
                'id'       => $transaction->id,
                'price'    => (int) $transaction->total_amount,
                'quantity' => 1,
                'name'     => $this->getItemName($transaction->type),
            ]
        ],
        'callbacks' => [
            'finish' => route('payment.finish'),
        ],
        'custom_expiry' => [
            'order_time'      => $orderTime,
            'expiry_duration' => 15,
            'unit'            => 'minute',
        ],
    ];

    // Retry 3x dengan delay 1 detik
    // Dengan CURLOPT_TIMEOUT=8: max = 3*8 + 2*1 = 26 detik < PHP limit 30 detik
    $snapToken = null;
    $lastError = null;
    $maxRetries = 3;

    for ($attempt = 1; $attempt <= $maxRetries; $attempt++) {
        try {
            $snapToken = Snap::getSnapToken($params);
            break; // berhasil
        } catch (\Exception $e) {
            $lastError = $e;
            Log::warning("Midtrans token attempt {$attempt}/{$maxRetries} failed: " . $e->getMessage());
            if ($attempt < $maxRetries) {
                sleep(1);
            }
        }
    }

    if (!$snapToken) {
        // Throw agar DB transaction di createPayment bisa rollback
        throw new \Exception('Gagal membuat token pembayaran Midtrans: ' . ($lastError?->getMessage() ?? 'Unknown error'));
    }

    // Update expired_at setelah token berhasil
    $transaction->update([
        'snap_token'       => $snapToken,
        'gateway_order_id' => $orderId,
        'expired_at'       => $expiredAt,
    ]);

    Log::info('Midtrans token created:', [
        'transaction_id' => $transaction->id,
        'order_id'       => $orderId,
        'expired_at'     => $expiredAt->toDateTimeString(),
        'finish_url'     => route('payment.finish'),
    ]);

    return $snapToken;
}
    
    /**
     * Get payment title based on type
     */
    private function getPaymentTitle($type)
    {
        return match($type) {
            'member_registration' => 'Pembayaran Pendaftaran Member',
            'member_renewal' => 'Pembayaran Perpanjangan Member',
            'daily_visitor' => 'Pembayaran Tiket Harian',
            default => 'Pembayaran',
        };
    }
    
    /**
     * Get item name for Midtrans
     */
    private function getItemName($type)
    {
        return match($type) {
            'member_registration' => 'Pendaftaran Member Bandy Gym',
            'member_renewal' => 'Perpanjangan Membership',
            'daily_visitor' => 'Tiket Harian Bandy Gym',
            default => 'Pembayaran Bandy Gym',
        };
    }
    
    /**
     * Complete payment (activate member, visitor, etc.)
     */
    private function completePayment($transaction, $payable)
    {
        switch ($transaction->type) {
            case 'member_registration':
                $this->completeMemberRegistration($transaction, $payable);
                break;
            case 'member_renewal':
                $this->completeMemberRenewal($transaction, $payable);
                break;
            case 'daily_visitor':
                $this->completeDailyVisitor($transaction, $payable);
                break;
        }
    }
    
    /**
     * Complete member registration (dipanggil dari Midtrans callback)
     *
     * FIX #1 — Double email & password reset:
     * - Password TIDAK di-reset ulang di sini (sudah di-set saat registrasi di kasir)
     * - Email hanya dikirim sekali dari sini (untuk pembayaran Midtrans/online)
     * - Untuk pembayaran offline (cash), email sudah dikirim di MemberRegistrationController
     */
    private function completeMemberRegistration($transaction, $member)
    {
        $member->update([
            'status' => 'active',
            'payment_status' => 'paid',
        ]);

        $emailSent = false;

        try {
            $user = $member->user;
            if ($user) {
                // ✅ FIX: TIDAK reset password lagi. Password sudah di-set saat
                // registrasi dan disimpan di temp_password pada gateway_response.
                // Ambil temp_password yang disimpan saat registrasi kasir.
                $gatewayMeta = is_array($transaction->gateway_response)
                    ? $transaction->gateway_response
                    : [];
                $tempPassword = $gatewayMeta['temp_password'] ?? null;

                $plan = $member->membershipPlan;
                $emailData = [
                    'user'    => ['name' => $user->name, 'email' => $user->email],
                    // Jika temp_password tersedia, tampilkan. Jika tidak (edge case),
                    // arahkan member untuk reset password via forgot password.
                    'password'        => $tempPassword ?? '[Gunakan fitur Lupa Password untuk set password baru]',
                    'member'  => [
                        'member_code'       => $member->member_code,
                        'card_number'       => $member->card_number,
                        'membership_expiry' => $member->membership_expiry
                            ? $member->membership_expiry->format('d F Y')
                            : '-',
                        'join_date' => $member->join_date
                            ? $member->join_date->format('d F Y')
                            : now()->format('d F Y'),
                    ],
                    'membership_plan' => [
                        'name'     => $plan ? $plan->name : 'Member',
                        'price'    => $plan ? 'Rp ' . number_format($plan->price, 0, ',', '.') : '-',
                        'duration' => $plan ? $plan->duration_days . ' hari' : '-',
                    ],
                    'gym_info' => [
                        'name'    => 'Bandy Gym',
                        'address' => 'Jl. Contoh No. 123, Kota Anda',
                        'phone'   => '(021) 1234-5678',
                    ],
                ];

                Mail::to($user->email)->send(new WelcomeMemberMail($emailData));
                $emailSent = true;
                Log::info('✅ Welcome email sent after Midtrans payment: ' . $user->email);
            }
        } catch (\Exception $e) {
            Log::error('❌ Failed to send welcome email after payment: ' . $e->getMessage());
        }

        // Simpan flag email_sent di transaksi agar Success page bisa baca
        $response = $transaction->gateway_response ?? [];
        $response['email_sent'] = $emailSent;
        $transaction->update(['gateway_response' => $response]);

        Log::info('Member registration completed (Midtrans):', [
            'member_id'      => $member->id,
            'transaction_id' => $transaction->id,
            'email_sent'     => $emailSent,
        ]);
    }
    
    /**
     * Complete member renewal
     */
    private function completeMemberRenewal($transaction, $member)
{
    DB::beginTransaction();
    
    try {
        Log::info('Completing member renewal', [
            'transaction_id' => $transaction->id,
            'member_id' => $member->id,
            'current_expiry' => $member->membership_expiry,
        ]);
        
        $renewal = null;
        
        // ✅ Try cari renewal by transaction_id
        try {
            $renewal = RenewalTransaction::where('transaction_id', $transaction->id)->first();
        } catch (\Exception $e) {
            Log::warning('transaction_id column not found, using fallback');
        }
        
        // ✅ Kalau tidak ketemu, cari by member_id + pending + recent
        if (!$renewal) {
            $renewal = RenewalTransaction::where('member_id', $member->id)
                ->where('status', 'pending')
                ->orderBy('created_at', 'desc')
                ->first();
                
            if ($renewal) {
                Log::info('Found renewal by member_id fallback', [
                    'renewal_id' => $renewal->id,
                ]);
            }
        }
        
        if ($renewal) {
            // ✅ ADA RENEWAL - Update semua
            Log::info('Processing renewal transaction', [
                'renewal_id' => $renewal->id,
                'end_date' => $renewal->end_date,
            ]);
            
            // 1. Update RenewalTransaction
            $renewal->update([
                'status' => 'completed',
                'paid_at' => now(),
            ]);
            
            // 2. Update Member
            // ✅ FIX #3: member_type TIDAK diubah otomatis berdasarkan nama paket.
            // Perubahan member_type hanya boleh dilakukan oleh admin setelah
            // verifikasi kartu pelajar — bukan otomatis saat bayar.
            $member->update([
                'membership_expiry'  => $renewal->end_date,
                'membership_plan_id' => $renewal->membership_plan_id ?? $member->membership_plan_id,
                'status'             => 'active',
                // member_type dipertahankan sesuai data yang sudah ada
            ]);
            
            // 3. Update Invoice
            $invoice = Invoice::where('renewal_transaction_id', $renewal->id)->first();
            if ($invoice) {
                $invoice->update([
                    'status' => 'paid',
                    'paid_at' => now(),
                ]);
                
                Log::info('Invoice updated', ['invoice_id' => $invoice->id]);
            }
            
            Log::info('✅ Member renewal completed:', [
                'member_id' => $member->id,
                'renewal_id' => $renewal->id,
                'renewal_status' => 'completed', // ✅
                'new_expiry' => $renewal->end_date,
            ]);
            
        } else {
            // ❌ TIDAK ADA RENEWAL - Fallback (sangat jarang terjadi)
            Log::warning('No RenewalTransaction found at all, using pure fallback');
            
            $durationMonths = $transaction->duration_months ?? 1;
            
            $currentExpiry = $member->membership_expiry 
                ? \Carbon\Carbon::parse($member->membership_expiry) 
                : now();
            
            if ($currentExpiry->isPast()) {
                $newExpiry = now()->addMonths($durationMonths);
            } else {
                $newExpiry = $currentExpiry->addMonths($durationMonths);
            }
            
            // ✅ FIX #3: member_type tidak berubah otomatis — dipertahankan.
            $member->update([
                'membership_expiry'  => $newExpiry,
                'status'             => 'active',
                'membership_plan_id' => $transaction->membership_plan_id ?? $member->membership_plan_id,
                // member_type dipertahankan
            ]);
            
            Log::info('✅ Member renewal completed (pure fallback - no renewal record):', [
                'member_id' => $member->id,
                'new_expiry' => $newExpiry->format('Y-m-d'),
            ]);
        }
        
        DB::commit();
        
    } catch (\Exception $e) {
        DB::rollBack();
        Log::error('❌ completeMemberRenewal EXCEPTION: ' . $e->getMessage());
        throw $e;
    }
}
    
    /**
     * Complete daily visitor payment
     */
    private function completeDailyVisitor($transaction, $visitor)
    {
        $visitor->update([
            'payment_status' => 'paid',
            'is_active' => true,
            'active_until' => now()->addHours(24),
        ]);
        
        // Generate QR code
        // $this->generateVisitorQrCode($visitor);
        
        Log::info('Daily visitor payment completed:', [
            'visitor_id' => $visitor->id,
            'transaction_id' => $transaction->id,
        ]);
    }
    
    /**
     * Midtrans callback handler (webhook)
     */
public function handleCallback(Request $request)
{
    DB::beginTransaction();
    
    try {
        Log::info('=== MIDTRANS CALLBACK START ===');
        Log::info('Full Request:', $request->all());

        $orderId = $request->input('order_id');
        $transactionStatus = $request->input('transaction_status');
        $fraudStatus = $request->input('fraud_status');
        $statusCode = $request->input('status_code');
        $grossAmount = $request->input('gross_amount');
        $signatureKey = $request->input('signature_key');

        if (!$orderId) {
            Log::error('No order_id in callback');
            return response()->json(['message' => 'Missing order_id'], 400);
        }

        $serverKey = config('services.midtrans.server_key');
        if ($serverKey && $signatureKey) {
            $expectedSignature = hash('sha512', $orderId . $statusCode . $grossAmount . $serverKey);
            if (!hash_equals($expectedSignature, $signatureKey)) {
                Log::error('Invalid signature key', [
                    'order_id' => $orderId,
                ]);
                return response()->json(['message' => 'Invalid signature'], 403);
            }
        }

        // Cari transaksi berdasarkan order_id
        $transaction = Transaction::where('transaction_code', $orderId)
            ->orWhere('gateway_order_id', $orderId)
            ->first();

        if (!$transaction) {
            Log::error('Transaction NOT FOUND:', ['order_id' => $orderId]);
            return response()->json(['message' => 'Transaction not found'], 404);
        }

        Log::info('Transaction FOUND:', [
            'id' => $transaction->id,
            'code' => $transaction->transaction_code,
            'status' => $transaction->status,
        ]);

        $payable = $this->getPayableFromTransaction($transaction);

        if (!$payable) {
            throw new \Exception('Payable model not found');
        }

        // HANDLE STATUS
        if ($transactionStatus == 'capture') {
            if ($fraudStatus == 'accept') {
                $this->handlePaymentSuccess($transaction, $payable, $request);
            }
        } elseif ($transactionStatus == 'settlement') {
            $this->handlePaymentSuccess($transaction, $payable, $request);
        } elseif ($transactionStatus == 'pending') {
            $transaction->update([
                'status' => 'pending',
                'gateway_response' => json_encode($request->all()),
            ]);
        } elseif (in_array($transactionStatus, ['deny', 'expire', 'cancel', 'failure'])) {
            $this->handlePaymentFailed($transaction, $payable, $request);
        }

        DB::commit();
        return response()->json(['message' => 'OK']);
        
    } catch (\Exception $e) {
        DB::rollBack();
        Log::error('Callback processing error: ' . $e->getMessage());
        return response()->json(['message' => 'Internal server error'], 500);
    }
}

    
    /**
     * Get payable model from transaction
     */
    private function getPayableFromTransaction($transaction)
    {
        return match($transaction->type) {
            'member_registration', 'member_renewal' => $transaction->member,
            'daily_visitor' => $transaction->dailyVisitor,
                default => null,
        };
    }
    
    /**
     * Handle successful payment
     */
    private function handlePaymentSuccess($transaction, $payable, $request)
    {
        // Update transaction
        $transaction->update([
            'status' => 'completed',
            'payment_method' => 'midtrans',
            'gateway_transaction_id' => $request->transaction_id,
            'gateway_payment_type' => $request->payment_type,
            'gateway_response' => json_encode($request->all()),
            'paid_at' => now(),
        ]);
        
        // Complete payment
        $this->completePayment($transaction, $payable);
        
        Log::info('Payment success completed:', [
            'transaction_id' => $transaction->id,
            'type' => $transaction->type,
        ]);
    }
    
    /**
     * Handle failed/expired/cancelled payment
     *
     * ✅ FIX: Status 'expire' dari Midtrans sekarang disimpan sebagai 'expired'
     * agar bisa dibedakan dari 'failed' (yang berarti genuinely gagal/ditolak).
     */
    private function handlePaymentFailed($transaction, $payable, $request)
    {
        DB::beginTransaction();
        try {
            // ✅ FIX: Bedakan status expired vs failed
            $midtransStatus = $request->transaction_status ?? 'failure';
            $newStatus = match($midtransStatus) {
                'expire' => 'expired',
                'cancel' => 'cancelled',
                default  => 'failed',
            };

            $transaction->update([
                'status'           => $newStatus,
                'gateway_response' => json_encode($request->all()),
            ]);

            // Hanya cleanup data jika benar-benar gagal/dibatalkan (bukan sekedar expired)
            // Untuk expired: data member/visitor dipertahankan agar bisa retry
            if ($newStatus !== 'expired') {
                // Jika pendaftaran member baru dibatalkan, hapus data draft member & user
                if ($transaction->type == 'member_registration' && $payable) {
                    $user = $payable->user;
                    $payable->delete();
                    if ($user) {
                        $user->delete();
                    }
                    Log::info('Member registration data cleaned up due to payment failure', ['transaction_id' => $transaction->id]);
                }

                // Jika kunjungan harian dibatalkan/gagal, hapus datanya
                if ($transaction->type == 'daily_visitor' && $payable) {
                    $payable->delete();
                    Log::info('Daily visitor data cleaned up due to payment failure', ['transaction_id' => $transaction->id]);
                }
            }

            DB::commit();
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error handling failed payment: ' . $e->getMessage());
        }

        Log::info('Payment failed/expired:', [
            'transaction_id'   => $transaction->id,
            'midtrans_status'  => $request->transaction_status ?? 'unknown',
            'new_local_status' => $newStatus ?? 'failed',
        ]);
    }
    
    /**
     * Payment success page (user redirected here)
     */
    /**
 * Payment success page (user redirected here)
 */
public function success(Transaction $transaction)
{
    Log::info('=== SUCCESS PAGE ACCESSED ===');
    Log::info('Transaction:', [
        'id' => $transaction->id,
        'code' => $transaction->transaction_code,
        'status' => $transaction->status,
    ]);
    
    // Jika masih pending, cek ke Midtrans API dulu (AMAN, tidak blind auto-complete)
    if ($transaction->status === 'pending') {
        $this->verifyMidtransStatus($transaction);
        $transaction->refresh();
    }
    
    // Get payable
    $payable = $this->getPayableFromTransaction($transaction);

    // Ambil email_sent dari transaksi (disimpan oleh completeMemberRegistration)
    $emailSent = session('email_sent', null);
    if ($emailSent === null && $transaction->type === 'member_registration') {
        $emailSent = $transaction->gateway_response['email_sent'] ?? null;
    }
    
    return Inertia::render('Payment/Success', [
        'transaction' => $transaction,
        'member' => $payable,
        'payable' => $payable,
        'payment_method' => $transaction->payment_method,
        'type' => $transaction->type,
        'title' => 'Pembayaran Berhasil!',
        'email_sent' => $emailSent,
    ]);
}
    
    /**
     * Payment error page
     */
    public function error(Transaction $transaction)
    {
        Log::info('ERROR PAGE:', ['transaction_id' => $transaction->id]);
        
        return Inertia::render('Payment/Error', [
            'transaction' => $transaction,
            'member' => $this->getPayableFromTransaction($transaction),
            'order_id' => $transaction->transaction_code,
            'message' => 'Pembayaran gagal atau dibatalkan',
        ]);
    }
    
    /**
     * Payment pending page
     */
    public function pending(Transaction $transaction)
    {
        Log::info('PENDING PAGE:', ['transaction_id' => $transaction->id]);
        
        return Inertia::render('Payment/Pending', [
            'transaction' => $transaction,
            'member' => $this->getPayableFromTransaction($transaction),
            'order_id' => $transaction->transaction_code,
            'message' => 'Pembayaran sedang diproses. Silakan cek email atau akun pembayaran Anda.',
        ]);
    }
    
    /**
     * Check payment status
     */
    // app/Http/Controllers/PaymentController.php

    public function checkStatus(Request $request, Transaction $transaction)
    {
        // Cek apakah ini request AJAX dari polling
        if ($request->wantsJson() || $request->ajax()) {
            // Return JSON untuk polling
            return response()->json([
                'success' => true,
                'transaction' => [
                    'id' => $transaction->id,
                    'status' => $transaction->status,
                    'type' => $transaction->type,
                    'total_amount' => $transaction->total_amount,
                    'formatted_amount' => 'Rp ' . number_format($transaction->total_amount, 0, ',', '.'),
                    'paid_at' => $transaction->paid_at?->isoFormat('D MMMM YYYY HH:mm'),
                ],
                'member' => $transaction->member ? [
                    'name' => $transaction->member->name,
                    'member_code' => $transaction->member->member_code,
                ] : null,
            ]);
        }
        
        // Untuk request biasa (buka di browser), return Inertia page
        return Inertia::render('Payment/Status', [
            'transaction' => $transaction,
        ]);
    }


    /**
     * Verify payment status via Midtrans API sebelum auto-complete.
     * Ini AMAN karena hanya complete jika Midtrans konfirmasi settlement/capture.
     */
    private function verifyMidtransStatus(Transaction $transaction, int $maxRetries = 2)
    {
        $orderId = $transaction->gateway_order_id ?? $transaction->transaction_code;

        for ($attempt = 1; $attempt <= $maxRetries; $attempt++) {
            try {
                // Cek status ke Midtrans API
                $status = \Midtrans\Transaction::status($orderId);

                Log::info('Midtrans status check result:', [
                    'order_id'           => $orderId,
                    'transaction_status' => $status->transaction_status ?? 'unknown',
                    'attempt'            => $attempt,
                ]);

                $txStatus = $status->transaction_status ?? null;

                if (in_array($txStatus, ['settlement', 'capture'])) {
                    // Pembayaran benar-benar sukses di Midtrans → safe to complete
                    DB::beginTransaction();
                    try {
                        $payable = $this->getPayableFromTransaction($transaction);
                        if ($payable) {
                            $transaction->update([
                                'status'                 => 'completed',
                                'paid_at'                => now(),
                                'payment_method'         => 'midtrans',
                                'gateway_transaction_id' => $status->transaction_id ?? $orderId,
                                'gateway_payment_type'   => $status->payment_type ?? null,
                            ]);
                            $this->completePayment($transaction, $payable);
                            DB::commit();
                            Log::info('✅ Transaction verified and completed via Midtrans API', [
                                'transaction_id' => $transaction->id,
                                'attempt'        => $attempt,
                            ]);
                        } else {
                            DB::rollBack();
                            Log::warning('verifyMidtransStatus: payable not found', ['transaction_id' => $transaction->id]);
                        }
                    } catch (\Exception $e) {
                        DB::rollBack();
                        Log::error('Verify-complete failed: ' . $e->getMessage());
                    }
                    return; // Selesai
                } elseif (in_array($txStatus, ['deny', 'expire', 'cancel', 'failure'])) {
                    $newStatus = match($txStatus) {
                        'expire'  => 'expired',
                        'cancel'  => 'cancelled',
                        default   => 'failed',
                    };
                    $transaction->update(['status' => $newStatus]);
                    Log::info('Transaction status updated from Midtrans API: ' . $newStatus);
                    return; // Selesai
                }

                // Masih 'pending' di Midtrans — tidak perlu retry
                Log::info('Midtrans status still pending, leaving as is', ['order_id' => $orderId]);
                return;

            } catch (\Exception $e) {
                Log::warning("Midtrans status check failed (attempt {$attempt}/{$maxRetries}): " . $e->getMessage());

                if ($attempt < $maxRetries) {
                    // Tunggu 1 detik sebelum retry (bukan 2, untuk hemat waktu)
                    sleep(1);
                } else {
                    Log::error("Midtrans status check failed after {$maxRetries} attempts for order: {$orderId}");
                }
            }
        }
    }

/**
 * Midtrans finish URL (with query params)
 */
public function finish(Request $request)
{
    $orderId = $request->get('order_id');

    if (!$orderId) {
        return Inertia::render('Payment/Error', [
            'error' => 'Payment data not found',
        ]);
    }

    $transaction = Transaction::where('transaction_code', $orderId)->first();

    if (!$transaction) {
        return Inertia::render('Payment/Error', [
            'error' => 'Transaction not found',
        ]);
    }

    return redirect()->route('payment.success', $transaction->id);
}

/**
 * Retry payment for pending transactions
 */
public function retryPayment(Transaction $transaction)
{
    // ✅ FIX: Izinkan retry untuk pending DAN expired
    if (!in_array($transaction->status, ['pending', 'expired'])) {
        return back()->with('error', 'Hanya transaksi pending atau expired yang bisa diulang.');
    }

    // Reset status ke pending dan perpanjang expired_at
    // generateMidtransToken() akan set expired_at baru 15 menit
    $transaction->update([
        'status'     => 'pending',
        'expired_at' => now()->addMinutes(16), // sementara, akan di-override oleh generateMidtransToken
    ]);

    // Regenerate Midtrans token (juga update expired_at ke 15 menit dari sekarang)
    $snapToken = $this->generateMidtransToken($transaction);

    if (!$snapToken) {
        // Rollback status
        $transaction->update(['status' => 'expired']);
        return back()->with('error', 'Gagal membuat token pembayaran. Silakan coba lagi.');
    }

    Log::info('Payment retry initiated:', [
        'transaction_id' => $transaction->id,
        'new_expired_at' => $transaction->fresh()->expired_at,
    ]);

    // Redirect to checkout
    return redirect()->route('payment.checkout', ['transaction' => $transaction->id]);
}

/**
 * Verify payment status (AJAX endpoint for frontend polling)
 */
public function verifyStatus(Transaction $transaction)
{
    // Jika masih pending, cek ke Midtrans
    if ($transaction->status === 'pending') {
        $this->verifyMidtransStatus($transaction);
        $transaction->refresh();
    }

    $payable = $this->getPayableFromTransaction($transaction);

    return response()->json([
        'success' => true,
        'transaction' => [
            'id' => $transaction->id,
            'status' => $transaction->status,
            'type' => $transaction->type,
            'total_amount' => $transaction->total_amount,
            'formatted_amount' => 'Rp ' . number_format($transaction->total_amount, 0, ',', '.'),
            'paid_at' => $transaction->paid_at?->isoFormat('D MMMM YYYY HH:mm'),
        ],
        'member' => $payable ? [
            'name' => $payable->name ?? null,
            'member_code' => $payable->member_code ?? null,
        ] : null,
    ]);
}


}
