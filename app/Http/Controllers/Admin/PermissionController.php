<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\ActivityLogger;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class PermissionController extends Controller
{
    /** Definisi modul + permission — HARUS sama persis dengan nama yang dipakai controller */
    private array $permissionMap = [
        'Member'     => ['view members', 'create members', 'edit members', 'delete members'],
        'Kasir'      => ['access kasir', 'scan members', 'print cards'],
        'Pembayaran' => ['view payments', 'create payments', 'edit payments'],
        'Paket'      => ['view membership_plans', 'create membership_plans', 'edit membership_plans', 'delete membership_plans'],
        'Laporan'    => ['view reports'],
        'Pengaturan' => ['manage settings'],
        'User'       => ['view users', 'create users', 'edit users', 'delete users'],
        'Log'        => ['view logs'],
    ];

    public function index()
    {
        // Pastikan semua permission terdefinisi ada di DB
        $this->ensurePermissionsExist();

        $roles = Role::whereIn('name', ['admin', 'kasir'])
            ->with('permissions')
            ->get()
            ->map(fn($role) => [
                'id'          => $role->id,
                'name'        => $role->name,
                'label'       => ucfirst($role->name),
                'permissions' => $role->permissions->pluck('name')->toArray(),
            ]);

        return Inertia::render('Admin/Permissions/Index', [
            'roles'         => $roles,
            'permissionMap' => $this->permissionMap,
        ]);
    }

    public function updateRolePermissions(Request $request, string $roleName)
    {
        $request->validate([
            'permissions'   => 'present|array',   // present = boleh array kosong
            'permissions.*' => 'string',
        ]);

        if ($roleName === 'super-admin') {
            return response()->json(['error' => 'Tidak dapat mengubah permission Super Admin.'], 403);
        }

        $role = Role::findByName($roleName, 'web');

        // Hanya izinkan permission yang terdefinisi
        $allDefined = collect($this->permissionMap)->flatten()->all();
        $toSync     = array_values(array_intersect($request->permissions, $allDefined));

        $role->syncPermissions($toSync);

        // Clear Spatie permission cache
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

        ActivityLogger::log(
            action:      'update',
            module:      'system',
            description: "Update permission role [{$roleName}]: " . (count($toSync) ? implode(', ', $toSync) : '(kosong)'),
            subject:     $role
        );

        return response()->json([
            'success'     => true,
            'message'     => "Permission role {$roleName} berhasil diperbarui.",
            'permissions' => $toSync,
        ]);
    }

    /** Pastikan semua permission terdefinisi ada di tabel permissions */
    private function ensurePermissionsExist(): void
    {
        $all = collect($this->permissionMap)->flatten()->all();
        foreach ($all as $perm) {
            Permission::firstOrCreate(['name' => $perm, 'guard_name' => 'web']);
        }
    }

}
