<?php

namespace Database\Seeders;

use App\Models\Member;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class TestNotificationMembersSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
         // Clear existing test members (optional)
        Member::where('email', 'like', 'test%@test.com')->delete();
        User::where('email', 'like', 'test%@test.com')->delete();
        
        // Create test members with different expiry dates
        $testMembers = [
            [
                'name' => 'Budi Santoso (H-7)',
                'email' => 'test7days@test.com',
                'membership_expiry' => now()->addDays(7),
                'status' => 'active',
                'member_code' => 'TEST001',
            ],
            [
                'name' => 'Sari Dewi (H-3)',
                'email' => 'test3days@test.com',
                'membership_expiry' => now()->addDays(3),
                'status' => 'active',
                'member_code' => 'TEST002',
            ],
            [
                'name' => 'Agus Wijaya (H-1)',
                'email' => 'test1day@test.com',
                'membership_expiry' => now()->addDays(1),
                'status' => 'active',
                'member_code' => 'TEST003',
            ],
            [
                'name' => 'Rina Melati (Expired)',
                'email' => 'expired@test.com',
                'membership_expiry' => now()->subDays(1),
                'status' => 'active',
                'member_code' => 'TEST004',
            ],
            [
                'name' => 'Joko Susilo (Active - 30 days)',
                'email' => 'active30@test.com',
                'membership_expiry' => now()->addDays(30),
                'status' => 'active',
                'member_code' => 'TEST005',
            ],
        ];
        
        foreach ($testMembers as $memberData) {
             // Dapatkan atau create default membership plan
    $membershipPlan = \App\Models\MembershipPlan::first();
    
    if (!$membershipPlan) {
        // Create default plan jika tidak ada
        $membershipPlan = \App\Models\MembershipPlan::create([
            'name' => 'Monthly',
            'type' => 'monthly',
            'price' => 200000,
            'duration_days' => 30,
            'features' => 'Basic access',
            'is_active' => true,
        ]);
    }
    
    // Create user account
    $user = User::create([
        'name' => $memberData['name'],
        'email' => $memberData['email'],
        'password' => Hash::make('password123'),
    ]);
    
    // Create member record DENGAN membership_plan_id
    Member::create([
        // 'user_id' => $user->id,
        'name' => $memberData['name'],
        'email' => $memberData['email'],
        'member_code' => $memberData['member_code'],
        'membership_plan_id' => $membershipPlan->id, // ← TAMBAH INI
        'membership_expiry' => $memberData['membership_expiry'],
        'status' => $memberData['status'],
        'phone' => '0812' . rand(1000000, 9999999),
        'gender' => rand(0, 1) ? 'laki-laki' : 'perempuan',
        'address' => 'Jl. Test No. ' . rand(1, 100),
        'join_date' => now()->subDays(rand(10, 60)),
    ]);
            
            // $this->command->info("Created test member: {$memberData['name']} ({$memberData['email']})");
        }
        
        $this->command->info('✅ Test members created successfully!');
        $this->command->info('Emails: test7days@test.com, test3days@test.com, test1day@test.com, expired@test.com');
        $this->command->info('All passwords: password123');
    }
}
