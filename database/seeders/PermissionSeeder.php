<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class PermissionSeeder extends Seeder
{
    /** Definisi permission — sama persis dengan nama yang dipakai controller */
    private array $permissionMap = [
        'Member'     => ['view members', 'create members', 'edit members', 'delete members'],
        'Kasir'      => ['access kasir', 'scan members', 'print cards'],
        'Pembayaran' => ['view payments', 'create payments', 'edit payments'],
        'Paket'      => ['view membership_plans', 'create membership_plans', 'edit membership_plans', 'delete membership_plans'],
        'Laporan'    => ['view reports'],
        'Pengaturan' => ['manage settings'],
        'Dashboard'  => ['view dashboard'],
    ];

    private array $adminPermissions = [
        'view dashboard', 'view members', 'create members', 'edit members', 'delete members',
        'view membership_plans', 'create membership_plans', 'edit membership_plans', 'delete membership_plans',
        'view payments', 'create payments', 'edit payments',
        'access kasir', 'scan members', 'print cards',
        'view reports', 'manage settings',
    ];

    private array $kasirPermissions = [
        'view dashboard', 'view members', 'access kasir', 'scan members', 'print cards',
        'view payments', 'view membership_plans',
    ];

    public function run(): void
    {
        // Reset cache
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        // Buat semua permission yang belum ada
        $all = collect($this->permissionMap)->flatten()->all();
        foreach ($all as $perm) {
            Permission::firstOrCreate(['name' => $perm, 'guard_name' => 'web']);
        }

        // Hapus permission dot-notation yang salah (dibuat sebelumnya)
        Permission::whereIn('name', [
            'member.view', 'member.create', 'member.edit', 'member.delete',
            'kasir.checkin', 'kasir.register', 'kasir.renewal', 'kasir.daily-visitor', 'kasir.pending',
            'payment.view', 'payment.update-status', 'payment.delete',
            'plan.view', 'plan.create', 'plan.edit', 'plan.delete',
            'user.view', 'user.create', 'user.edit', 'user.delete',
            'report.view', 'report.export',
        ])->delete();

        // Sync permissions ke roles
        $adminRole = Role::firstOrCreate(['name' => 'admin', 'guard_name' => 'web']);
        $adminRole->syncPermissions($this->adminPermissions);

        $kasirRole = Role::firstOrCreate(['name' => 'kasir', 'guard_name' => 'web']);
        $kasirRole->syncPermissions($this->kasirPermissions);

        $this->command->info('✅ Permissions restored: admin (' . count($this->adminPermissions) . '), kasir (' . count($this->kasirPermissions) . ')');
    }
}
