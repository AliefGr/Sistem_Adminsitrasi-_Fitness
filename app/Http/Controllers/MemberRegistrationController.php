<?php

namespace App\Http\Controllers;

use App\Mail\WelcomeMemberMail;
use App\Models\Member;
use App\Models\MembershipPlan;
use App\Models\User;
use App\Models\Transaction;
use Inertia\Inertia;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

class MemberRegistrationController extends Controller
{
    public function register(Request $request)
    {
        Log::info('Registration attempt:', $request->all());

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email|unique:members,email',
            'phone' => 'required|string|max:20',
            'gender' => 'required|string|in:laki-laki,perempuan',
            'address' => 'required|string|max:500',
            'photo' => 'nullable|image|max:2048',
            'membership_plan_id' => 'required|exists:membership_plans,id',
            'payment_method' => 'required|in:cash,transfer,e_money,midtrans',
        ]);

        try {
            DB::beginTransaction();

            // 1. CREATE USER ACCOUNT
            $randomPassword = Str::random(12);
            $user = User::create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'password' => Hash::make($randomPassword),
            ]);

            $user->assignRole('member');

            // 2. GENERATE MEMBER CODE
            $memberCode = $this->generateMemberCode();

            // 3. HANDLE PHOTO UPLOAD
            $photoPath = null;
            if ($request->hasFile('photo')) {
                $photoPath = $request->file('photo')->store('member-photos', 'public');
            }

            // 4. GET MEMBERSHIP PLAN
            $membershipPlan = MembershipPlan::findOrFail($validated['membership_plan_id']);

            // Calculate expiry date
            $joinDate = now();
            $expiryDate = $joinDate->copy()->addDays($membershipPlan->duration_days);

            // 5. DETERMINE STATUSES
            $isOnlinePayment = $validated['payment_method'] === 'midtrans';

            $memberStatus = $isOnlinePayment ? 'pending' : 'active';
            $paymentStatus = $isOnlinePayment ? 'pending' : 'paid';

            // 6. CREATE MEMBER RECORD
            // member_type ditentukan dari nama paket (pelajar atau umum)
            $memberType = str_contains(strtolower($membershipPlan->name), 'pelajar') ? 'pelajar' : 'umum';

            $member = Member::create([
                'user_id'            => $user->id,
                'member_code'        => $memberCode,
                'name'               => $validated['name'],
                'email'              => $validated['email'],
                'phone'              => $validated['phone'],
                'gender'             => $validated['gender'],
                'address'            => $validated['address'],
                'photo'              => $photoPath,
                'join_date'          => $joinDate,
                'membership_expiry'  => $expiryDate,
                'status'             => $memberStatus,
                'payment_status'     => $paymentStatus,
                'card_number'        => $this->generateCardNumber(),
                'membership_plan_id' => $validated['membership_plan_id'],
                'member_type'        => $memberType, // ✅ FIX: set dari nama paket
            ]);

            // 7. CREATE TRANSACTION
            // Sertakan temp_password agar disimpan ke gateway_response untuk Midtrans callback
            $validated['temp_password'] = $randomPassword;
            $transaction = $this->createTransaction($member, $membershipPlan, $validated);

            // Link transaction to member
            $member->update(['registration_transaction_id' => $transaction->id]);

            DB::commit();

            // 8. RESPONSE BERDASARKAN PAYMENT METHOD
            return $this->handleRegistrationResponse(
                $request,
                $isOnlinePayment,
                $transaction,
                $member,
                $user,
                $randomPassword,
                $membershipPlan
            );

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Registration error: ' . $e->getMessage());
            Log::error($e->getTraceAsString());

            return back()->withErrors([
                'registration' => 'Registration failed: ' . $e->getMessage(),
            ])->withInput();
        }
    }

    /**
     * Create transaction record
     */
    private function createTransaction(Member $member, MembershipPlan $plan, array $data)
    {
        $transaction = Transaction::create([
            'uuid' => Str::uuid(),
            'transaction_code' => 'REG-' . date('Ymd') . '-' . Str::random(6),
            'type' => 'member_registration',
            'status' => $data['payment_method'] === 'cash' ? 'completed' : 'pending',
            'amount' => $plan->price,
            'total_amount' => $plan->price,
            'member_id' => $member->id,
            'user_id' => auth()->id(),
            'membership_plan_id' => $plan->id,
            'payment_method' => $data['payment_method'],
            'customer_name' => $data['name'],
            'customer_email' => $data['email'],
            'customer_phone' => $data['phone'],
            'expired_at' => now()->addHours(24),
        ]);

        // Generate Midtrans token jika diperlukan
        if ($data['payment_method'] === 'midtrans') {
            $snapToken = $this->generateMidtransToken($transaction);
            if ($snapToken) {
                // ✅ FIX #1: Simpan temp_password di gateway_response agar
                // PaymentController::completeMemberRegistration bisa kirim email
                // dengan password yang SAMA tanpa perlu reset ulang.
                $transaction->update([
                    'snap_token' => $snapToken,
                    'gateway_response' => [
                        'temp_password' => $data['temp_password'] ?? null,
                    ],
                ]);
            }
        }

        return $transaction;
    }

    /**
     * Generate Midtrans snap token
     */
    private function generateMidtransToken(Transaction $transaction)
    {
        try {
            // Setup Midtrans
            \Midtrans\Config::$serverKey = config('services.midtrans.server_key');
            \Midtrans\Config::$isProduction = config('services.midtrans.is_production', false);
            \Midtrans\Config::$isSanitized = true;
            \Midtrans\Config::$is3ds = true;

            $params = [
                'transaction_details' => [
                    'order_id' => $transaction->transaction_code,
                    'gross_amount' => (int) $transaction->total_amount,
                ],
                'customer_details' => [
                    'first_name' => $transaction->customer_name,
                    'email' => $transaction->customer_email,
                    'phone' => $transaction->customer_phone,
                ],
                'item_details' => [
                    [
                        'id' => 'registration-' . $transaction->id,
                        'price' => (int) $transaction->total_amount,
                        'quantity' => 1,
                        'name' => 'Pendaftaran Member Bandy Gym',
                    ]
                ],
                'callbacks' => [
                    'finish' => route('payment.finish') . '?order_id=' . $transaction->transaction_code,
                ]
            ];

            $snapToken = \Midtrans\Snap::getSnapToken($params);
            return $snapToken;

        } catch (\Exception $e) {
            Log::error('Midtrans token error: ' . $e->getMessage());
            return null;
        }
    }

    /**
     * ✅ HANDLE REGISTRATION RESPONSE - FIXED VERSION
     * Sekarang konsisten: semua payment ke success page
     */
    private function handleRegistrationResponse(
        Request $request,
        bool $isOnlinePayment,
        Transaction $transaction,
        Member $member,
        User $user,
        string $password,
        MembershipPlan $plan
    ) {
        // 🔵 UNTUK ONLINE PAYMENT - redirect ke checkout
        if ($isOnlinePayment && $transaction->snap_token) {
            return redirect()->route('payment.checkout', $transaction->id);
        }

        // 🟢 UNTUK OFFLINE PAYMENT (cash, transfer, e_money)
        // Kirim email welcome
        $emailSent = $this->sendWelcomeEmail($user, $password, $member, $plan);

        // 🎯 SEMUA REDIRECT KE SUCCESS PAGE (konsisten!)
        return redirect()->route('payment.success', [
            'transaction' => $transaction->id
        ])->with([
                    'payment_type' => 'registration',
                    'payment_method' => $transaction->payment_method,
                    'email_sent' => $emailSent,
                    'member_name' => $member->name,
                    'member_code' => $member->member_code,
                ]);
    }

    /**
     * Generate member code
     */
    private function generateMemberCode(): string
    {
        $prefix = 'FIT';
        $year = date('y');
        $month = date('m');

        $lastMember = Member::where('member_code', 'like', $prefix . $year . $month . '%')
            ->orderBy('member_code', 'desc')
            ->first();

        if ($lastMember) {
            $lastNumber = intval(substr($lastMember->member_code, -3));
            $nextNumber = str_pad($lastNumber + 1, 3, '0', STR_PAD_LEFT);
        } else {
            $nextNumber = '001';
        }

        return $prefix . $year . $month . $nextNumber;
    }

    /**
     * Generate card number
     */
    private function generateCardNumber(): string
    {
        $year = date('Y');
        $month = date('m');
        $day = date('d');
        $random = rand(1000, 9999);

        return "BG-{$year}-{$month}{$day}-{$random}";
    }

    /**
     * Send welcome email
     */
    private function sendWelcomeEmail($user, $password, $member, $membershipPlan)
    {
        try {
            $emailData = [
                'user' => [
                    'name' => $user->name,
                    'email' => $user->email,
                ],
                'password' => $password,
                'member' => [
                    'member_code' => $member->member_code,
                    'card_number' => $member->card_number,
                    'membership_expiry' => $member->membership_expiry->format('d F Y'),
                    'join_date' => $member->join_date->format('d F Y'),
                ],
                'membership_plan' => [
                    'name' => $membershipPlan->name,
                    'price' => 'Rp ' . number_format($membershipPlan->price, 0, ',', '.'),
                    'duration' => $membershipPlan->duration_days . ' hari',
                ],
                'gym_info' => [
                    'name' => 'Bandy Gym',
                    'address' => 'Jl. Contoh No. 123, Kota Anda',
                    'phone' => '(021) 1234-5678',
                ]
            ];

            Mail::to($user->email)->send(new WelcomeMemberMail($emailData));

            Log::info('✅ Email sent to: ' . $user->email);
            return true;

        } catch (\Exception $e) {
            Log::error('❌ Failed to send email: ' . $e->getMessage());
            return false;
        }
    }

    /**
     * Payment success callback
     */
    public function paymentSuccess(Request $request)
    {
        Log::info('Payment finish request:', $request->all());

        try {
            $orderId = $request->get('order_id');
            $transaction = Transaction::where('transaction_code', $orderId)->firstOrFail();

            if ($transaction->type !== 'member_registration') {
                throw new \Exception('Invalid transaction type');
            }

            $member = $transaction->member;

            if (!$member) {
                throw new \Exception('Member not found');
            }

            DB::beginTransaction();

            $member->update([
                'status' => 'active',
                'payment_status' => 'paid'
            ]);

            $transaction->update([
                'status' => 'completed',
                'paid_at' => now(),
            ]);

            $membershipPlan = $member->membershipPlan;
            $user = $member->user;

            $this->sendWelcomeEmail(
                $user,
                'Password sudah dikirim sebelumnya',
                $member,
                $membershipPlan
            );

            DB::commit();

            return Inertia::render('Payment/Success', [
                'transaction' => $transaction,
                'member' => $member,
                'message' => 'Pembayaran berhasil! Member telah diaktifkan.',
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Payment success handling error: ' . $e->getMessage());

            return Inertia::render('Payment/Error', [
                'error' => 'Failed to activate member: ' . $e->getMessage(),
            ]);
        }
    }
}