<?php

namespace Database\Seeders;

use App\Models\Member;
use App\Models\MembershipPlan;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class MemberSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        //
         $monthlyPlan = MembershipPlan::where('type', 'monthly')->first();
        // $yearlyPlan = MembershipPlan::where('type', 'monthly')->first();
        // $trainer = User::first();

        $members = [
            [
                'name' => 'Ahmad Santoso',
                'email' => 'ahmad@santoso.com',
                'phone' => '081234567890',
                'gender' => 'laki-laki',
                'address' => 'Jl. Merdeka No. 123, Jakarta',
                'join_date' => now()->subMonths(2),
                'membership_expiry' => now()->addMonth(),
                'status' => 'active',
                'member_type' => 'member',
                'membership_plan_id' => $monthlyPlan->id,

            ],
            [
                'name' => 'Siti Rahayu',
                'email' => 'siti@rahayu.com', 
                'phone' => '081298765432',
                'gender' => 'perempuan',
                'address' => 'Jl. Sudirman No. 456, Jakarta',
                'join_date' => now()->subYear(),
                'membership_expiry' => now()->addYear(),
                'status' => 'active',
                'member_type' => 'member',
                'membership_plan_id' => $monthlyPlan->id,

            ],
            [
                'name' => 'Budi Pratama',
                'email' => 'budi@pratama.com',
                'phone' => '081112223333',
                'gender' => 'laki-laki',
                'address' => 'Jl. Thamrin No. 789, Jakarta',
                'join_date' => now()->subDays(15),
                'membership_expiry' => now()->addDays(15),
                'status' => 'active', 
                'member_type' => 'member',
                'membership_plan_id' => $monthlyPlan->id,
            ],
        ];

        foreach ($members as $memberData) {
            Member::create($memberData);
        }

        $this->command->info('Sample members created successfully!');
    }
}
