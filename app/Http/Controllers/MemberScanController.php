<?php

namespace App\Http\Controllers;

use App\Models\DailyVisitor;
use App\Models\Member;
use App\Models\MemberCheckin;
use App\Models\MembershipPlan;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class MemberScanController extends Controller
{
    /**
     * GET /scan - Halaman scan terpisah (optional)
     */
    public function index()
    {
        // Jika butuh halaman /scan terpisah
        return Inertia::render('scan/Scanner', [
            
            'title' => 'Scan Member Card',
        ]);
        
        // Atau redirect ke kasir
        // return redirect()->route('kasir.index', ['tab' => 'scan-member']);
    }

    /**
     * POST /scan/validate - Validate card number
     */
    
    // app/Http/Controllers/MemberScanController.php
// app/Http/Controllers/MemberScanController.php
public function validateCard(Request $request)
{
    try {
        $request->validate([
            'card_number' => 'required|string|max:50',
        ]);

        $cardNumber = trim($request->card_number);
        $member = Member::where('card_number', $cardNumber)
            ->with('membershipPlan')
            ->first();

        if (!$member) {
            Log::warning('❌ Member not found');
            
            // ✅ LOG: Apa yang dikirim ke session
            Log::info('📤 Sending to session:', [
                'scan_error' => '❌ Member tidak ditemukan.',
            ]);
            
            return back()->with([
                'scan_error' => '❌ Member tidak ditemukan.',
            ]);
        }

        $memberData = $this->formatMemberData($member);

        // ✅ LOG: Data member yang akan dikirim
        Log::info('📤 Sending member data:', $memberData);

        if (!$member->isActive() || $member->isExpired()) {
            $error = !$member->isActive() ? 'Member tidak aktif' : 'Membership expired';
            
            return back()->with([
                'scan_error' => $error,
                'member_info' => $memberData,
            ]);
        }

        // ✅ LOG: Success data
        Log::info('📤 SUCCESS - Sending:', [
            'scan_success' => '✅ Member valid: ' . $member->name,
            'member_info' => $memberData,
        ]);

           // ✅ Cek jika sudah check-in hari ini

        $warning = null;
        $checkinCount = $member->todayCheckInCount();
         if ($checkinCount > 0) {
            $lastCheckin = $member->lastCheckinToday();
            $warning = "⚠️ Member sudah check-in {$checkinCount}x hari ini. " .
                    "Terakhir: " . $lastCheckin->check_in_time->format('H:i');
        }

        
        return back()->with([
            'scan_success' => '✅ Member valid: ' . $member->name,
            'member_info' => $memberData,
             'scan_warning' => $warning,
             'checkin_count_today' => $checkinCount,
        ]);

    } catch (\Exception $e) {
        Log::error('🔥 Error: ' . $e->getMessage());
        
        return back()->with([
            'scan_error' => 'Server error: ' . $e->getMessage(),
        ]);
    }
}

    // app/Http/Controllers/MemberScanController.php


    private function formatMemberData($member)
    {
        return [
            'id' => $member->id,
            'member_code' => $member->member_code,
            'name' => $member->name,
            // 'photo_url' => $member->photo_url ?? asset('images/default-avatar.png'),
            'status' => $member->status,
            'membership_expiry' => $member->membership_expiry,
            'membership_expiry_formatted' => $member->membership_expiry?->format('d M Y'),
            'is_active' => $member->isActive(),
            'is_expired' => $member->isExpired(),
            'days_until_expiry' => $member->daysUntilExpiry(),
            'membership_plan_name' => $member->membershipPlan?->name ?? 'No Plan',
            'card_number' => $member->card_number,
            'last_checkin' => $member->last_checkin,
            'last_checkin_formatted' => $member->last_checkin?->format('d M Y H:i'),
        ];
    }

    /**
     * POST /scan/checkin - Process check-in
     */
    
    // app/Http/Controllers/MemberScanController.php
public function checkIn(Request $request)
{
    Log::info('🔍 [CHECKIN] Starting check-in', $request->all());
    
    try {
        $request->validate([
            'member_id' => 'required|exists:members,id',
            'card_number' => 'required|string',
            'check_in_method' => 'required|in:scan,manual,qr',
            'notes' => 'nullable|string|max:255',
        ]);

        Log::info('🔍 [CHECKIN] Validation passed');
        
        $member = Member::findOrFail($request->member_id);
        Log::info('🔍 [CHECKIN] Member found:', ['member' => $member->name]);
        
        if (!$member->canCheckIn()) {
            Log::warning('❌ [CHECKIN] Member cannot check-in');
            return back()
                ->with('scan_error', 'Member tidak bisa check-in')
                ->with('member_info', $this->formatMemberData($member));
        }

        Log::info('🔍 [CHECKIN] Creating checkin record...');
        
        // SIMPLE TEST: Create checkin tanpa transaction
        $checkin = MemberCheckin::create([
            'member_id' => $member->id,
            'staff_id' => auth()->id(),
            'check_in_method' => $request->check_in_method,
            'card_number' => $request->card_number,
            'check_in_time' => now(),
            'notes' => $request->notes,
        ]);

        Log::info('✅ [CHECKIN] Record created:', ['checkin_id' => $checkin->id]);
        
        $member->update(['last_checkin' => now()]);
         $member->refresh();
        Log::info('✅ [CHECKIN] Last checkin updated');

        return back()
            ->with('scan_success', '✅ Check-in berhasil: ' . $member->name)
            ->with('checkin_info', [
                'member_name' => $member->name,
                'time' => now()->format('H:i:s'),
                'method' => $request->check_in_method,
            ])
            ->with('member_info', $this->formatMemberData($member));

    } catch (\Exception $e) {
        Log::error('🔥 [CHECKIN] Error: ' . $e->getMessage());
        Log::error('🔥 [CHECKIN] Trace: ' . $e->getTraceAsString());
        
        return back()->with('scan_error', '❌ Gagal check-in: ' . $e->getMessage());
    }
}

    /**
     * POST /scan/clear - Clear scan data
     */
    public function clearScan(Request $request)
    {
        return redirect()->route('kasir.index', ['tab' => 'scan-member'])
            ->with('scan_success', null)
            ->with('scan_error', null)
            ->with('member_info', null)
            ->with('checkin_info', null);
    }
}