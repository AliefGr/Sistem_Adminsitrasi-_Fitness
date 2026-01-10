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
        //
          // Buat Admin
        $admin = User::updateOrCreate([
            'name' => 'Administrator',
            'email' => 'admin@fitpro.com',
            'password' => bcrypt('password123'),
        ]);
        $admin->assignRole('admin');

        // Buat Kasir
        $kasir = User::updateOrCreate([
            'name' => 'Kasir Staff', 
            'email' => 'kasir@fitpro.com',
            'password' => bcrypt('password123'),
        ]);
        $kasir->assignRole('kasir');

        // Buat Member
        $member = User::updateOrCreate([
            'name' => 'John Member',
            'email' => 'member@fitpro.com', 
            'password' => bcrypt('password123'),
        ]);
        $member->assignRole('member');

        // Buat Super Admin (jika perlu)
        $superAdmin = User::updateOrCreate([
            'name' => 'Super Admin',
            'email' => 'super@fitpro.com',
            'password' => bcrypt('password123'),
        ]);
        $superAdmin->assignRole('super-admin');

        $this->command->info('Testing users created!');
        $this->command->info('Admin: admin@fitpro.com / password123');
        $this->command->info('Kasir: kasir@fitpro.com / password123');
        $this->command->info('Member: member@fitpro.com / password123');
        $this->command->info('Super Admin: super@fitpro.com / password123');
    }
}
