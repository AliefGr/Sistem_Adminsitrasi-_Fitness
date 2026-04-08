<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Mail\UserPasswordResetMail;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Spatie\Permission\Models\Role;

class UserManagementController extends Controller
{
    public function index(Request $request)
    {
        $query = User::with('roles');

        // Filter by role
        if ($request->filled('role') && $request->role !== 'all') {
            $query->role($request->role);
        }

        // Filter by status
        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('is_active', $request->status === 'active');
        }

        // Search
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            });
        }

        $users = $query->orderBy('created_at', 'desc')
            ->paginate(10)
            ->through(function ($user) {
                return [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->roles->first()?->name ?? 'member',
                    'is_active' => $user->is_active ?? true,
                    'last_login' => $user->last_login_at?->diffForHumans(),
                    'created_at' => $user->created_at->isoFormat('DD MMM YYYY'),
                ];
            });

        $roles = Role::whereIn('name', ['admin', 'kasir'])->get(['name', 'name as label']);

        return Inertia::render('Admin/UserManagement/Index', [
            'users' => $users,
            'roles' => $roles,
            'filters' => $request->only(['role', 'status', 'search']),
        ]);
    }

    public function create()
    {
        $roles = Role::whereIn('name', ['admin', 'kasir'])->get(['name', 'name as label']);

        return Inertia::render('Admin/UserManagement/Create', [
            'roles' => $roles,
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users',
            'password' => 'required|string|min:8|confirmed',
            'role' => 'required|in:admin,kasir',
            'send_email' => 'boolean',
        ]);

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'is_active' => true,
        ]);

        $user->assignRole($request->role);

        if ($request->send_email) {
            // Kirim email credentials
            // Mail::to($user->email)->send(new UserCreatedMail($user, $request->password));
        }

        return redirect()->route('users.index')
            ->with('success', 'User created successfully');
    }

    public function edit(User $user)
    {
        if ($user->hasRole('super-admin')) {
            return redirect()->route('users.index')
                ->with('error', 'Cannot edit super admin');
        }

        $roles = Role::whereIn('name', ['admin', 'kasir'])->get(['name', 'name as label']);

        return Inertia::render('Admin/UserManagement/Edit', [
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->roles->first()?->name,
                'is_active' => $user->is_active ?? true,
            ],
            'roles' => $roles,
        ]);
    }

    public function update(Request $request, User $user)
    {
        if ($user->hasRole('super-admin')) {
            return redirect()->route('users.index')
                ->with('error', 'Cannot edit super admin');
        }

        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email,' . $user->id,
            'role' => 'required|in:admin,kasir',
            'is_active' => 'boolean',
        ]);

        $user->update([
            'name' => $request->name,
            'email' => $request->email,
            'is_active' => $request->is_active,
        ]);

        // Sync role
        $user->syncRoles([$request->role]);

        return redirect()->route('users.index')
            ->with('success', 'User updated successfully');
    }

    public function resetPassword(Request $request, User $user)
    {
        if ($user->hasRole('super-admin')) {
            return response()->json(['error' => 'Cannot reset super admin'], 403);
        }

        // Generate password baru
        $newPassword = Str::random(10);

        // Update password di database
        $user->update([
            'password' => Hash::make($newPassword),
        ]);

        // Kirim email (PROFESSIONAL WAY)
        try {
            Mail::to($user->email)->send(new UserPasswordResetMail($user, $newPassword));
            
            // Log aktivitas
            // activity()
            //     ->performedOn($user)
            //     ->causedBy(auth()->user())
            //     ->log('Reset password for ' . $user->name);
            
            return response()->json([
                'success' => true,
                'message' => 'Password reset successful. Email has been sent to ' . $user->email,
            ]);
            
        } catch (\Exception $e) {
            Log::error('Failed to send reset password email: ' . $e->getMessage());
            
            // Fallback: tampilkan password (hanya jika email gagal)
            return response()->json([
                'success' => true,
                'message' => 'Password reset successful. New password: ' . $newPassword,
                'warning' => 'Failed to send email. Please note the password above.',
            ]);
        }
    }

    public function destroy(User $user)
    {
        if ($user->hasRole('super-admin')) {
            return redirect()->route('users.index')
                ->with('error', 'Cannot delete super admin');
        }

        $user->delete();

        return redirect()->route('users.index')
            ->with('success', 'User deleted successfully');
    }

    public function bulkAction(Request $request)
    {
        $request->validate([
            'action' => 'required|in:activate,deactivate,delete',
            'user_ids' => 'required|array',
            'user_ids.*' => 'exists:users,id',
        ]);

        $users = User::whereIn('id', $request->user_ids)
            ->whereDoesntHave('roles', function ($q) {
                $q->where('name', 'super-admin');
            })->get();

        switch ($request->action) {
            case 'activate':
                foreach ($users as $user) {
                    $user->update(['is_active' => true]);
                }
                $message = 'Users activated successfully';
                break;
            case 'deactivate':
                foreach ($users as $user) {
                    $user->update(['is_active' => false]);
                }
                $message = 'Users deactivated successfully';
                break;
            case 'delete':
                foreach ($users as $user) {
                    $user->delete();
                }
                $message = 'Users deleted successfully';
                break;
        }

        return redirect()->route('users.index')
            ->with('success', $message);
    }
}