<?php

namespace App\Http\Controllers;

use App\Models\Member;
use App\Models\MemberCheckin;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class MemberScanController extends Controller
{
    /**
     * Validate card dan kembalikan ke halaman kasir dengan data member
     */
    public function validateCard(Request $request)
    {
        $request->validate([
            'card_number' => 'required|string|max:50',
        ]);

        $cardNumber = trim($request->card_number);
        
        // Cari member
        $member = Member::where('card_number', $cardNumber)
        ->orWhere('member_code', $cardNumber)
        ->with('membershipPlan')
        ->first();

        if (!$member) {
            return redirect()->back()->with('scan_error', '❌ Member tidak ditemukan. Periksa nomor kartu.');
        }

        // Cek status member
        $errors = [];
        
        if (!$member->isActive()) {
            $errors[] = 'Member tidak aktif';
        }
        
        if ($member->isExpired()) {
            $errors[] = 'Membership expired sejak ' . $member->membership_expiry->diffForHumans();
        }

        if (!empty($errors)) {
            return redirect()->back()
                ->with('scan_error', implode(', ', $errors))
                ->with('member_info', $member->toInertiaArray());
        }

        // Valid, kirim data member
        return redirect()->back()
            ->with('scan_success', '✅ Member valid: ' . $member->name)
            ->with('member_info', $member->toInertiaArray());
    }

    /**
     * Process check-in dan kembalikan ke halaman kasir
     */
    public function checkIn(Request $request)
    {
        $request->validate([
            'member_id' => 'required|exists:members,id',
            'card_number' => 'required|string',
            'check_in_method' => 'required|in:scan,manual,qr',
            'notes' => 'nullable|string|max:255',
        ]);

        try {
            DB::beginTransaction();
            
            $member = Member::findOrFail($request->member_id);
            
            // Validasi ulang
            if (!$member->canCheckIn()) {
                return redirect()->route('kasir.index', ['tab' => 'scan-member'])
                    ->with('scan_error', 'Member tidak bisa check-in')
                    ->with('member_info', $member->toInertiaArray())
                    ->withInput();
            }

            // Create checkin
            $checkin = MemberCheckin::create([
                'member_id' => $member->id,
                'staff_id' => auth()->id(),
                'check_in_method' => $request->check_in_method,
                'card_number' => $request->card_number,
                'check_in_time' => now(),
                'notes' => $request->notes,
            ]);

            // Update last_checkin
            $member->update(['last_checkin' => now()]);
            
            DB::commit();

            return redirect()->route('kasir.index', ['tab' => 'scan-member'])
                ->with('scan_success', '✅ Check-in berhasil: ' . $member->name)
                ->with('checkin_info', [
                    'member_name' => $member->name,
                    'time' => now()->format('H:i:s'),
                    'method' => $request->check_in_method,
                ])
                ->with('member_info', $member->toInertiaArray());

        } catch (\Exception $e) {
            DB::rollBack();
            
            return redirect()->route('kasir.index', ['tab' => 'scan-member'])
                ->with('scan_error', '❌ Gagal check-in: ' . $e->getMessage())
                ->withInput();
        }
    }

    /**
     * Clear scan session data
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