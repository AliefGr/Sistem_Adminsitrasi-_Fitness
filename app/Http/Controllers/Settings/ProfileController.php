<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Http\Controllers\MemberCardController;
use App\Http\Requests\Settings\ProfileUpdateRequest;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    /**
     * Show the user's profile settings page.
     */
    public function edit(Request $request): Response
    {
        $user = $request->user();
        $member = $user->member;
        
        return Inertia::render('settings/profile', [
            'mustVerifyEmail' => $request->user() instanceof MustVerifyEmail,
            'status' => $request->session()->get('status'),
            'member' => $member,
        ]);
    }

    /**
     * Update the user's profile settings.
     */
    public function update(ProfileUpdateRequest $request): RedirectResponse
    {
        $user = $request->user();
        
        $user->fill($request->validated());

        if ($user->isDirty('email')) {
            $user->email_verified_at = null;
        }

        $user->save();
        
        // Update member data if user is a member
        if ($member = $user->member) {
            $memberData = $request->only(['phone', 'gender', 'address']);
            $memberData['name'] = $request->name;
            $memberData['email'] = $request->email;
            
            $member->update($memberData);
        }

        return to_route('profile.edit');
    }
    
    /**
     * Upload profile photo.
     */
    public function uploadPhoto(Request $request)
    {
        $request->validate([
            'photo' => 'required|image|mimes:jpeg,png,jpg|max:2048',
        ]);
        
        $user = $request->user();
        $member = $user->member;
        
        if ($member) {
            // Delete old photo
            if ($member->photo) {
                Storage::disk('public')->delete($member->photo);
            }
            
            // Upload new photo
            $path = $request->file('photo')->store('member-photos', 'public');
            
            $member->update(['photo' => $path]);
            
            return response()->json(['success' => true]);
        }
        
        return response()->json(['success' => false], 400);
    }
    
    /**
     * Delete profile photo.
     */
    public function deletePhoto(Request $request)
    {
        $user = $request->user();
        $member = $user->member;
        
        if ($member && $member->photo) {
            Storage::disk('public')->delete($member->photo);
            $member->update(['photo' => null]);
            return response()->json(['success' => true]);
        }
        
        return response()->json(['success' => false], 400);
    }
    
    /**
     * Show member card page.
     */
    public function memberCard(Request $request): Response
    {
        $user = $request->user();
        $member = $user->member;
        
        if (!$member) {
            return redirect()->back();
        }
        
        return Inertia::render('settings/member-card', [
            'member' => $member,
        ]);
    }
    
    /**
     * Download member card PDF.
     */
    public function downloadCard()
    {
        $user = auth()->user();
        $member = $user->member;

        if (!$member) {
            return redirect()->back()->with('error', 'Member not found');
        }

        $cardController = new MemberCardController();
        $req = new Request();
        $req->merge(['download' => true]);
        
        return $cardController->print($member, $req);
    }

    /**
     * Delete the user's account.
     */
    public function destroy(Request $request): RedirectResponse
    {
        $request->validate([
            'password' => ['required', 'current_password'],
        ]);

        $user = $request->user();

        Auth::logout();

        $user->delete();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/');
    }
}
