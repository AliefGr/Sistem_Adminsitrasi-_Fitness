<?php

namespace App\Http\Controllers;

use App\Models\Member;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class MemberCardController extends Controller
{

    use AuthorizesRequests;

    public function print(Member $member, Request $request)
    {
        $this->authorize('print cards');
        
        // Generate QR code jika belum ada
        if (!Storage::exists("public/qrcodes/member-{$member->id}.png")) {
            $member->getQRCodeImage();
        }
        
        // Update print status
        $member->update([
            'card_printed_at' => now(),
        ]);

        $qrCodePath = storage_path("app/public/qrcodes/member-{$member->id}.png");
        
        $pdf = Pdf::loadView('members.card', [
            'member' => $member,
            'qrCodePath' => $qrCodePath,
        ])->setPaper([0, 0, 226.77, 141.73], 'landscape')
          ->setOption('dpi', 300)
          ->setOption('defaultFont', 'Arial');

        if ($request->has('download')) {
            return $pdf->download("member-card-{$member->member_code}.pdf");
        }

        return $pdf->stream("member-card-{$member->member_code}.pdf");
    }
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        //
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        //
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }
}
