<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\Member;
use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Laravel\Socialite\Facades\Socialite;

class SocialAuthController extends Controller
{
    /**
     * Redirect user ke halaman login Google.
     */
    public function redirectToGoogle()
    {
        return Socialite::driver('google')
            ->redirectUrl(config('services.google.redirect'))
            ->redirect();
    }

    /**
     * Tangani callback dari Google setelah user login.
     */
    public function handleGoogleCallback()
    {
        try {
            $googleUser = Socialite::driver('google')
                ->redirectUrl(config('services.google.redirect'))
                ->user();
        } catch (\Exception $e) {
            Log::error('Google OAuth callback error: ' . $e->getMessage());
            return redirect()->route('login')
                ->withErrors(['google' => 'Login dengan Google gagal. Silakan coba lagi.']);
        }

        DB::beginTransaction();
        try {
            // Cek apakah user sudah pernah login via Google
            $user = User::where('google_id', $googleUser->id)->first();

            if ($user) {
                // User sudah ada, update token
                $user->update([
                    'google_token'         => $googleUser->token,
                    'google_refresh_token' => $googleUser->refreshToken,
                    'avatar'               => $user->avatar ?? $googleUser->avatar,
                    'last_login_at'        => now(),
                ]);
            } else {
                // Cek apakah email sudah terdaftar dengan cara biasa
                $user = User::where('email', $googleUser->email)->first();

                if ($user) {
                    // Akun email sudah ada, hubungkan dengan Google
                    $user->update([
                        'google_id'            => $googleUser->id,
                        'google_token'         => $googleUser->token,
                        'google_refresh_token' => $googleUser->refreshToken,
                        'avatar'               => $user->avatar ?? $googleUser->avatar,
                        'last_login_at'        => now(),
                    ]);
                } else {
                    // Buat akun baru untuk user Google
                    $user = User::create([
                        'name'                 => $googleUser->name,
                        'email'                => $googleUser->email,
                        'google_id'            => $googleUser->id,
                        'google_token'         => $googleUser->token,
                        'google_refresh_token' => $googleUser->refreshToken,
                        'avatar'               => $googleUser->avatar,
                        'password'             => null,
                        'email_verified_at'    => now(), // Email Google sudah terverifikasi
                        'last_login_at'        => now(),
                    ]);

                    // Assign role default 'member' untuk registrasi baru via Google
                    $user->assignRole('member');
                }
            }

            DB::commit();
            Auth::login($user, true);

            Log::info('Google OAuth login success', [
                'user_id' => $user->id,
                'email'   => $user->email,
            ]);

            return $this->redirectAfterLogin($user);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Google OAuth user creation error: ' . $e->getMessage());
            return redirect()->route('login')
                ->withErrors(['google' => 'Terjadi kesalahan saat memproses login. Silakan coba lagi.']);
        }
    }

    /**
     * Arahkan user ke halaman yang tepat berdasarkan role-nya.
     */
    private function redirectAfterLogin(User $user): \Illuminate\Http\RedirectResponse
    {
        if ($user->hasRole('super-admin') || $user->hasRole('admin')) {
            return redirect()->intended('/dashboard');
        }

        if ($user->hasRole('member')) {
            // Cek apakah member sudah punya profil member
            if ($user->member) {
                return redirect()->intended('/member/dashboard');
            }
            // Jika belum ada profil member (user baru via Google), arahkan ke dashboard umum
            return redirect()->intended('/member/dashboard');
        }

        return redirect()->intended('/dashboard');
    }
}
