<?php

namespace App\Http\Controllers\Member;

use App\Http\Controllers\Controller;
use App\Models\Member;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Inertia\Inertia;
use Illuminate\Validation\Rule;
use Barryvdh\DomPDF\Facade\Pdf;
use App\Http\Controllers\MemberCardController; // Import MemberCardController

class MemberProfileController extends Controller
{
    /**
     * Tampilkan halaman profile
     */
    public function edit()
    {
        $user = auth()->user();
        $member = $user->member;

        if (!$member) {
            return redirect()->route('member.dashboard')
                ->with('error', 'Member data not found');
        }

        return Inertia::render('Member/Settings', [
            'member' => [
                'id' => $member->id,
                'name' => $member->name,
                'email' => $member->email,
                'phone' => $member->phone,
                'gender' => $member->gender,
                'address' => $member->address,
                'photo_url' => $member->photo_url,
                'has_photo' => $member->has_photo,
                'member_code' => $member->member_code,
                'join_date' => $member->join_date->isoFormat('DD MMMM YYYY'),
                'status' => $member->status,
                'membership_expiry' => $member->membership_expiry?->isoFormat('DD MMMM YYYY'),
            ],
            'user' => [
                'email' => $user->email,
            ],
        ]);
    }

    /**
     * Update profile
     */
    public function update(Request $request)
    {
        $user = auth()->user();
        $member = $user->member;

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'phone' => 'required|string|max:20',
            'gender' => 'required|in:laki-laki,perempuan',
            'address' => 'required|string|max:500',
            'email' => [
                'required',
                'email',
                Rule::unique('users')->ignore($user->id),
                Rule::unique('members')->ignore($member->id),
            ],
        ]);

        // Update member
        $member->update([
            'name' => $validated['name'],
            'phone' => $validated['phone'],
            'gender' => $validated['gender'],
            'address' => $validated['address'],
        ]);

        // Update email di tabel users
        if ($validated['email'] !== $user->email) {
            $user->update(['email' => $validated['email']]);
            $member->update(['email' => $validated['email']]);
        }

        return back()->with('success', 'Profile updated successfully');
    }

    /**
     * Upload foto profile
     */
    public function uploadPhoto(Request $request)
    {
        $request->validate([
            'photo' => 'required|image|mimes:jpeg,png,jpg|max:2048',
        ]);

        $user = auth()->user();
        $member = $user->member;

        // Hapus foto lama jika ada
        if ($member->photo) {
            Storage::disk('public')->delete($member->photo);
        }

        // Upload foto baru
        $path = $request->file('photo')->store('member-photos', 'public');

        $member->update(['photo' => $path]);

        return response()->json([
            'success' => true,
            'photo_url' => $member->photo_url,
            'message' => 'Photo uploaded successfully',
        ]);
    }

    /**
     * Hapus foto profile
     */
    public function deletePhoto()
    {
        $user = auth()->user();
        $member = $user->member;

        if ($member->photo) {
            Storage::disk('public')->delete($member->photo);
            $member->update(['photo' => null]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Photo deleted successfully',
        ]);
    }

    /**
     * Update password
     */
    public function updatePassword(Request $request)
    {
        $request->validate([
            'current_password' => 'required|current_password',
            'new_password' => 'required|string|min:8|confirmed',
        ]);

        $user = auth()->user();
        $user->update([
            'password' => Hash::make($request->new_password),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Password updated successfully',
        ]);
    }

    /**
     * Download kartu member (PDF) - MENGGUNAKAN MemberCardController
     */
    public function downloadCard()
    {
        $user = auth()->user();
        $member = $user->member;

        if (!$member) {
            return redirect()->back()->with('error', 'Member not found');
        }

        // Gunakan MemberCardController yang sudah ada
        $cardController = new MemberCardController();
        
        // Buat request baru untuk download
        $request = new \Illuminate\Http\Request();
        $request->merge(['download' => true]);
        
        // Panggil method print dari MemberCardController
        return $cardController->print($member, $request);
    }

    /**
     * Get card data for preview (QR code, dll)
     */
    public function getCardData()
    {
        $user = auth()->user();
        $member = $user->member;

        if (!$member) {
            return response()->json([
                'success' => false,
                'message' => 'Member not found'
            ], 404);
        }

        // Gunakan MemberCardController untuk generate QR code
        $cardController = new MemberCardController();
        
        // Generate QR code menggunakan method yang sama
        $qrCodeBase64 = $cardController->generateQRCodeBase64($member->member_code);
        
        // Get photo
        $photoBase64 = $cardController->getMemberPhotoBase64($member);

        return response()->json([
            'success' => true,
            'qr_code' => $qrCodeBase64,
            'photo' => $photoBase64,
            'member' => [
                'name' => $member->name,
                'member_code' => $member->member_code,
                'join_date' => $member->join_date->isoFormat('DD MMMM YYYY'),
                'membership_expiry' => $member->membership_expiry?->isoFormat('DD MMMM YYYY'),
            ]
        ]);
    }
}