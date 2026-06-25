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

        // Cari member by card_number, member_code, email, atau nama (fuzzy)
        $member = Member::where('card_number', $cardNumber)
            ->orWhere('member_code', $cardNumber)
            ->orWhere('email', $cardNumber)
            ->orWhere('name', 'like', '%' . $cardNumber . '%')
            ->with('membershipPlan')
            ->first();

        if (!$member) {
            return redirect()->back()->with('scan_error', '❌ Member tidak ditemukan. Periksa nomor kartu atau kode member.');
        }

        // Selalu kirim member_info agar frontend bisa tampilkan modal (termasuk tombol Perpanjang)
        $memberData = $member->toInertiaArray();

        // Expired — prioritas utama, tampilkan modal dengan tombol Perpanjang
        if ($member->isExpired()) {
            return redirect()->back()
                ->with('scan_error', '⚠️ Membership expired ' . $member->membership_expiry->diffForHumans() . '. Silakan perpanjang.')
                ->with('member_info', $memberData);
        }

        // Status non-aktif (suspended / inactive) — bukan soal expired
        if ($member->status !== 'active') {
            return redirect()->back()
                ->with('scan_error', '🚫 Akun member tidak aktif (status: ' . $member->status . '). Hubungi admin.')
                ->with('member_info', $memberData);
        }

        // Cek duplicate check-in harian
        if ($member->hasCheckedInToday()) {
            $lastCheckin = $member->lastCheckinToday();
            $time = $lastCheckin ? $lastCheckin->check_in_time->format('H:i') : now()->format('H:i');

            return redirect()->back()
                ->with('scan_warning', '⚠️ Member ini sudah check-in hari ini pada pukul ' . $time . '.')
                ->with('member_info', $memberData);
        }

        // Semua OK — member valid
        return redirect()->back()
            ->with('scan_success', '✅ Member valid: ' . $member->name)
            ->with('member_info', $memberData);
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

    /**
     * Search members for suggestions in manual input (JSON)
     */
    public function searchMembers(Request $request)
    {
        $query = trim($request->get('query'));
        if (strlen($query) < 2) {
            return response()->json([]);
        }

        $members = Member::where('name', 'like', "%{$query}%")
            ->orWhere('email', 'like', "%{$query}%")
            ->orWhere('member_code', 'like', "%{$query}%")
            ->orWhere('card_number', 'like', "%{$query}%")
            ->with('membershipPlan')
            ->limit(8)
            ->get()
            ->map(function ($m) {
                return $m->toInertiaArray();
            });

        return response()->json($members);
    }
}