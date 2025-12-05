<?php

namespace App\Http\Controllers;

use App\Mail\WelcomeMemberMail;
use App\Models\Member;
use App\Models\MembershipPlan;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

class MemberRegistrationController extends Controller
{
    //
     // app/Http/Controllers/MemberRegistrationController.php

public function register(Request $request)
{
    Log::info('Registration attempt:', $request->all());
    
    $validated = $request->validate([
        'name' => 'required|string|max:255',
        'email' => 'required|email|unique:users,email',
        'phone' => 'nullable|string|max:20',
        'gender' => 'nullable|string|in:laki-laki,perempuan',
        'address' => 'nullable|string|max:500',
        'photo' => 'nullable|image|max:2048',
        'membership_plan_id' => 'required|exists:membership_plans,id',
        'payment_method' => 'required|in:cash,transfer,e_money',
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

        // 5. CREATE MEMBER RECORD
        $member = Member::create([
            'user_id' => $user->id,
            'member_code' => $memberCode,
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'],
            'gender' => $validated['gender'],
            'address' => $validated['address'],
            'photo' => $photoPath,
            'join_date' => $joinDate,
            'membership_expiry' => $expiryDate,
            'status' => 'active',
            'card_number' => $this->generateCardNumber(),
            'membership_plan_id' => $validated['membership_plan_id'],
        ]);

        // 6. RECORD PAYMENT
        // Payment::create([
        //     'member_id' => $member->id,
        //     'amount' => $membershipPlan->price,
        //     'payment_method' => $validated['payment_method'],
        //     'payment_date' => now(),
        //     'status' => 'completed',
        //     'notes' => 'Initial registration - ' . $membershipPlan->name,
        // ]);

        // 7. SEND WELCOME EMAIL
        $this->sendWelcomeEmail($user, $randomPassword, $member, $membershipPlan);

        // Di method register(), update bagian setelah commit:
        DB::commit();

        // Kirim email setelah commit berhasil
        $emailSent = $this->sendWelcomeEmail($user, $randomPassword, $member, $membershipPlan);

        return redirect()->back()->with([
            'success' => 'Member berhasil didaftarkan! ' . 
                        ($emailSent ? 'Email welcome telah dikirim.' : 'Email gagal dikirim, tapi data tersimpan.'),
        ]);

    } catch (\Exception $e) {
        DB::rollBack();
        Log::error('Registration error: ' . $e->getMessage());
        
        // ✅ PAKAI INERTIA RESPONSE UNTUK ERROR JUGA
        return redirect()->back()->with([
            'error' => 'Registration failed: ' . $e->getMessage(),
        ]);
    }
}

    private function generateMemberCode(): string
    {
        $prefix = 'FIT';
        $year = date('y');
        $month = date('m');
        
        // Get last member code for this month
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

    private function generateCardNumber(): string
    {
        return 'CARD' . time() . rand(1000, 9999);
    }

    // app/Http/Controllers/MemberRegistrationController.php

private function sendWelcomeEmail($user, $password, $member, $membershipPlan)
{
    try {
        Log::info('🔄 Preparing to send email...');
        
        // Extract hanya data yang diperlukan (bukan entire object)
        $emailData = [
            'user' => [
                'name' => $user->name,
                'email' => $user->email,
            ],
            'password' => $password,
            'member' => [
                'member_code' => $member->member_code,
                'membership_expiry' => $member->membership_expiry->format('d F Y'),
            ],
            'membership_plan' => [
                'name' => $membershipPlan->name, // String
                'price' => number_format($membershipPlan->price, 0, ',', '.'), // Formatted string
            ]
        ];

        Log::info('📧 Email data prepared:', $emailData);
        
        Mail::to($user->email)->send(
            new WelcomeMemberMail($emailData)
        );
        
        Log::info('✅ Email sent successfully to: ' . $user->email);
        return true;
        
        
    } catch (\Exception $e) {
        Log::error('❌ Failed to send email: ' . $e->getMessage());
        return false;
    }
}

    
}
