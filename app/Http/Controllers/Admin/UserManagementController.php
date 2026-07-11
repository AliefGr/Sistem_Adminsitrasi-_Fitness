<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Mail\UserCreatedMail;
use App\Mail\UserPasswordResetMail;
use App\Models\User;
use App\Services\ActivityLogger;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Spatie\Permission\Models\Role;

class UserManagementController extends Controller
{
    /** Label role yang user-friendly */
    private array $roleLabels = [
        'super-admin' => 'Super Admin',
        'admin'       => 'Admin',
    ];

    public function index(Request $request)
    {
        $query = User::with('roles');

        // Default: hanya tampilkan admin (sembunyikan super-admin, kasir, member)
        if (!$request->filled('search') && (!$request->filled('role') || $request->role === 'all')) {
            $query->whereHas('roles', fn($q) => $q->whereIn('name', ['admin']));
        }

        if ($request->filled('role') && $request->role !== 'all') {
            $query->role($request->role);
        }

        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('is_active', $request->status === 'active');
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('phone', 'like', "%{$search}%");
            });
        }

        $users = $query->orderBy('created_at', 'desc')
            ->paginate(10)
            ->through(fn($user) => $this->formatUser($user));

        $roles = collect($this->roleLabels)
            ->except('super-admin')
            ->map(fn($label, $name) => ['name' => $name, 'label' => $label])
            ->values();

        return Inertia::render('Admin/UserManagement/Index', [
            'users'   => $users,
            'roles'   => $roles,
            'filters' => $request->only(['role', 'status', 'search']),
        ]);
    }

    public function create()
    {
        $roles = collect($this->roleLabels)
            ->except('super-admin')
            ->map(fn($label, $name) => ['name' => $name, 'label' => $label])
            ->values();

        return Inertia::render('Admin/UserManagement/Create', [
            'roles' => $roles,
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name'                  => 'required|string|max:255',
            'email'                 => 'required|email|unique:users',
            'phone'                 => 'nullable|string|max:20',
            'address'               => 'nullable|string|max:500',
            'password'              => 'required|string|min:8|confirmed',
            'role'                  => 'required|in:admin',
            'is_active'             => 'boolean',
            'send_welcome_email'    => 'boolean',
        ]);

        $user = User::create([
            'name'      => $request->name,
            'email'     => $request->email,
            'phone'     => $request->phone,
            'address'   => $request->address,
            'password'  => Hash::make($request->password),
            'is_active' => $request->boolean('is_active', true),
        ]);

        $user->assignRole($request->role);

        ActivityLogger::log('create', 'user', "Buat akun baru: {$user->name} (role: {$request->role})", $user);

        $emailSent = false;
        if ($request->boolean('send_welcome_email')) {
            try {
                Mail::to($user->email)->send(new UserCreatedMail($user, $request->password));
                Log::info('✅ Welcome email terkirim ke: ' . $user->email);
                $emailSent = true;
            } catch (\Exception $e) {
                Log::warning('Gagal kirim welcome email: ' . $e->getMessage());
                $emailSent = false;
            }
        }

        $redirect = redirect()->route('users.index')
            ->with('success', "Akun {$user->name} berhasil dibuat.");

        if ($request->boolean('send_welcome_email')) {
            $redirect = $emailSent
                ? $redirect->with('info', "Email info login berhasil dikirim ke {$user->email}.")
                : $redirect->with('warning', "Akun dibuat, tapi email gagal terkirim ke {$user->email}.");
        }

        return $redirect;
    }

    public function show(User $user)
    {
        if ($user->hasRole('super-admin')) {
            return redirect()->route('users.index')
                ->with('error', 'Tidak dapat melihat detail Super Admin.');
        }

        return Inertia::render('Admin/UserManagement/Show', [
            'user' => $this->formatUser($user, detail: true),
        ]);
    }

    public function edit(User $user)
    {
        if ($user->hasRole('super-admin')) {
            return redirect()->route('users.index')
                ->with('error', 'Tidak dapat mengedit Super Admin.');
        }

        $roles = collect($this->roleLabels)
            ->except('super-admin')
            ->map(fn($label, $name) => ['name' => $name, 'label' => $label])
            ->values();

        return Inertia::render('Admin/UserManagement/Edit', [
            'user'  => $this->formatUser($user, detail: true),
            'roles' => $roles,
        ]);
    }

    public function update(Request $request, User $user)
    {
        if ($user->hasRole('super-admin')) {
            return redirect()->route('users.index')
                ->with('error', 'Tidak dapat mengedit Super Admin.');
        }

        $request->validate([
            'name'      => 'required|string|max:255',
            'email'     => 'required|email|unique:users,email,' . $user->id,
            'phone'     => 'nullable|string|max:20',
            'address'   => 'nullable|string|max:500',
            'role'      => 'required|in:admin',
            'is_active' => 'boolean',
            'password'  => 'nullable|string|min:8|confirmed',
        ]);

        $updateData = [
            'name'      => $request->name,
            'email'     => $request->email,
            'phone'     => $request->phone,
            'address'   => $request->address,
            'is_active' => $request->boolean('is_active', true),
        ];

        if ($request->filled('password')) {
            $updateData['password'] = Hash::make($request->password);
        }

        $user->update($updateData);
        $user->syncRoles([$request->role]);

        ActivityLogger::log('update', 'user', "Update data akun: {$user->name} (role: {$request->role})", $user);

        return redirect()->route('users.index')
            ->with('success', "Data {$user->name} berhasil diperbarui.");
    }

    public function resetPassword(Request $request, User $user)
    {
        if ($user->hasRole('super-admin')) {
            return response()->json(['success' => false, 'message' => 'Tidak dapat reset password Super Admin.'], 403);
        }

        $newPassword = Str::random(10);
        $user->update(['password' => Hash::make($newPassword)]);

        try {
            Mail::to($user->email)->send(new UserPasswordResetMail($user, $newPassword));
            
            ActivityLogger::log('update', 'user', "Reset password untuk user: {$user->name}", $user);

            return response()->json([
                'success' => true,
                'message' => "Password berhasil direset. Email dikirim ke {$user->email}.",
            ]);
        } catch (\Exception $e) {
            Log::error('Gagal kirim email reset password: ' . $e->getMessage());

            ActivityLogger::log('update', 'user', "Reset password untuk user: {$user->name} (Email gagal terkirim)", $user);

            return response()->json([
                'success' => true,
                'message' => "Password direset. Password baru: {$newPassword}",
                'warning' => 'Gagal kirim email. Catat password di atas.',
            ]);
        }
    }

    public function destroy(User $user)
    {
        if ($user->hasRole('super-admin')) {
            return redirect()->route('users.index')
                ->with('error', 'Tidak dapat menghapus Super Admin.');
        }

        $name = $user->name;
        $role = $user->roles->first()?->name ?? '-';

        if ($user->avatar) {
            Storage::disk('public')->delete($user->avatar);
        }

        ActivityLogger::log('delete', 'user', "Hapus akun: {$name} (role: {$role})", $user);

        $user->delete();

        return redirect()->route('users.index')
            ->with('success', "Akun {$name} berhasil dihapus.");
    }

    public function bulkAction(Request $request)
    {
        $request->validate([
            'action'     => 'required|in:activate,deactivate,delete',
            'user_ids'   => 'required|array|min:1|max:100',
            'user_ids.*' => 'exists:users,id',
        ]);

        // Check permission per action
        $permissionMap = [
            'activate'   => 'edit users',
            'deactivate' => 'edit users',
            'delete'     => 'delete users',
        ];

        if (!auth()->user()->hasRole('super-admin') && !auth()->user()->can($permissionMap[$request->action])) {
            return redirect()->back()->with('error', 'Anda tidak memiliki izin untuk melakukan aksi ini.');
        }

        $users = User::whereIn('id', $request->user_ids)
            ->whereDoesntHave('roles', fn($q) => $q->where('name', 'super-admin'))
            ->get();

        $count = $users->count();
        if ($count === 0) {
            return redirect()->back()->with('error', 'Tidak ada akun yang dapat diproses.');
        }

        $names = $users->pluck('name')->implode(', ');

        match ($request->action) {
            'activate'   => $users->each->update(['is_active' => true]),
            'deactivate' => $users->each->update(['is_active' => false]),
            'delete'     => $users->each->each(function ($u) {
                if ($u->avatar) Storage::disk('public')->delete($u->avatar);
                $u->delete();
            }),
        };

        $messages = [
            'activate'   => "{$count} akun berhasil diaktifkan.",
            'deactivate' => "{$count} akun berhasil dinonaktifkan.",
            'delete'     => "{$count} akun berhasil dihapus.",
        ];

        $actionLabels = [
            'activate'   => 'Aktivasi',
            'deactivate' => 'Nonaktifkan',
            'delete'     => 'Hapus',
        ];

        ActivityLogger::log(
            action:      $request->action === 'delete' ? 'delete' : 'update',
            module:      'user',
            description: "Bulk {$actionLabels[$request->action]}: {$count} akun ({$names})"
        );

        return redirect()->route('users.index')
            ->with('success', $messages[$request->action]);
    }

    /** Format user untuk dikirim ke frontend */
    private function formatUser(User $user, bool $detail = false): array
    {
        $role     = $user->roles->first()?->name ?? '-';
        $data = [
            'id'           => $user->id,
            'name'         => $user->name,
            'email'        => $user->email,
            'phone'        => $user->phone,
            'role'         => $role,
            'role_label'   => $this->roleLabels[$role] ?? ucfirst($role),
            'is_active'    => $user->is_active ?? true,
            'avatar_url'   => $user->avatar_url,
            'last_login'   => $user->last_login_at?->diffForHumans(),
            'created_at'   => $user->created_at->isoFormat('DD MMM YYYY'),
        ];

        if ($detail) {
            $data['address'] = $user->address;
        }

        return $data;
    }
}