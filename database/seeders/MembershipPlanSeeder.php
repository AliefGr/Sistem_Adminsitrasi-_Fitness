<?php

namespace Database\Seeders;

use App\Models\MembershipPlan;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class MembershipPlanSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        //
        MembershipPlan::create([
            'name' => 'Dailys Pass',
            'type' => 'daily',
            'price' => '10000',
            'duration_days' => 1,
            'features' => 'Akses harian, semua fasilitas'
        ]);
        MembershipPlan::create([
            'name' => 'Monthly',
            'type' => 'monthly',
            'price' => '14000',
            'duration_days' => 30,
            'features' => 'Akses selama 1 bulan, semua fasilitas'
        ]);

    }
}
