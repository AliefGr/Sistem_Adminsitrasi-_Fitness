<?php

namespace App\Http\Controllers;

use App\Models\Member;
use Illuminate\Http\Request;

class MemberScanController extends Controller
{
    //
     public function scan(Request $request)
    {
        $request->validate([
            'card_number' => 'required_without:qr_code',
            'qr_code' => 'required_without:card_number',
        ]);

        $member = Member::where('card_number', $request->card_number)
            ->orWhere('qr_code', $request->qr_code)
            ->orWhere('member_code', $request->card_number) // Juga support scan dengan member_code
            ->with(['membershipPlan', 'trainer'])
            ->first();

        if (!$member) {
            return response()->json([
                'message' => 'Member not found'
            ], 404);
        }

        return response()->json([
            'member' => $member
        ]);
    }

    public function checkIn(Member $member)
    {
        // Cek apakah member aktif
        if (!$member->isActive()) {
            return response()->json([
                'message' => 'Member membership has expired'
            ], 403);
        }

        // Buat attendance record
        // $attendance = Attendance::create([
        //     'member_id' => $member->id,
        //     'check_in' => now(),
        //     'type' => $member->member_type,
        // ]);

        // return response()->json([
        //     'message' => 'Check-in successful',
        //     'attendance' => $attendance
        // ]);
    }
}
