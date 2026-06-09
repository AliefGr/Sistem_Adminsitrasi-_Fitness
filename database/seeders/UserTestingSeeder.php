<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class UserTestingSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Buat Admin
        $admin = User::updateOrCreate(
            ['email' => 'admin@fitpro.com'],
            [
                'name'     => 'Administrator',
                'password' => bcrypt('password123'),
            ]
        );
        $admin->syncRoles('admin');

        // Buat Kasir
        $kasir = User::updateOrCreate(
            ['email' => 'kasir@fitpro.com'],
            [
                'name'     => 'Kasir Staff',
                'password' => bcrypt('password123'),
            ]
        );
        $kasir->syncRoles('kasir');

        // Buat Member
        $member = User::updateOrCreate(
            ['email' => 'member@fitpro.com'],
            [
                'name'     => 'John Member',
                'password' => bcrypt('password123'),
            ]
        );
        $member->syncRoles('member');

        // Buat Super Admin
        $superAdmin = User::updateOrCreate(
            ['email' => 'super@fitpro.com'],
            [
                'name'     => 'Super Admin',
                'password' => bcrypt('password123'),
            ]
        );
        
        $superAdmin->syncRoles('super-admin');

        $this->command->info('Testing users created/updated!');
        $this->command->info('Admin      : admin@fitpro.com / password123');
        $this->command->info('Kasir      : kasir@fitpro.com / password123');
        $this->command->info('Member     : member@fitpro.com / password123');
        $this->command->info('Super Admin: super@fitpro.com / password123');
    }

}
