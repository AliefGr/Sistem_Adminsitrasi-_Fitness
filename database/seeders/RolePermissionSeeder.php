<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;
use App\Models\User;

class RolePermissionSeeder extends Seeder
{
    public function run()
    {
        // Reset cached roles and permissions
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

        // Create permissions untuk fitness system
        $permissions = [
            // Dashboard
            'view dashboard',
            
            // Member Management
            'view members',
            'create members',
            'edit members', 
            'delete members',

            // Membership Plans
            'view membership_plans',      // ← TAMBAH
            'create membership_plans',    // ← TAMBAH  
            'edit membership_plans',      // ← TAMBAH
            'delete membership_plans',
            
            // Payment Management
            'view payments',
            'create payments',
            'edit payments',
            
            // Kasir Features
            'access kasir',
            'scan members',
            'print cards',
            
            // Reports
            'view reports',
            
            // Settings
            'manage settings',

            // User Management
            'view users',
            'create users',
            'edit users',
            'delete users',

            // Logs
            'view logs',
        ];

        foreach ($permissions as $permission) {
            Permission::firstOrCreate(['name' => $permission]);
        }

        // Create roles
        $superAdmin = Role::firstOrCreate(['name' => 'super-admin']);
        $superAdmin->givePermissionTo(Permission::all());

        $admin = Role::firstOrCreate(['name' => 'admin']);
        $admin->givePermissionTo([
            'view dashboard',
            'view members', 'create members', 'edit members', 'delete members',
            'view membership_plans', 'create membership_plans', 'edit membership_plans',
            'view payments', 'create payments', 'edit payments',
            'access kasir', 'scan members', 'print cards',
            'view reports',
            'view users', // Admin can view users but not edit/delete by default? Or as requested.
        ]);

        $kasir = Role::firstOrCreate(['name' => 'kasir']);
        $kasir->givePermissionTo([
            'view dashboard',
            'view members', 'create members', 'edit members',
            'view payments', 'create payments',
            'access kasir', 'scan members', 'print cards',
        ]);

        $member = Role::firstOrCreate(['name' => 'member']);
        $member->givePermissionTo([
            'view dashboard', // Member bisa lihat dashboard terbatas
            'renew membership',
        ]);

        // Assign role to existing users
        $firstUser = User::first();
        if ($firstUser) {
            $firstUser->assignRole('super-admin');
        }
    }
}