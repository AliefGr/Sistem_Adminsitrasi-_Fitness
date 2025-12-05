<?php

namespace App\Console\Commands;

use App\Jobs\SendRenewalReminderEmail;
use App\Models\Member;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

class CheckMembershipRenewal extends Command
{

    protected $signature = 'membership:check-renewal';
    protected $description = 'Check for members that need renewal reminders and send notifications';

    public function handle()
    {
        $this->info('🔍 Starting membership renewal check...');
        Log::info('Membership renewal check started');
        
        $totalSent = 0;
        
        // 1. Check members expiring in 7 days
        $this->info('Checking 7-day reminders...');
        $sevenDaysDate = now()->addDays(7)->format('Y-m-d');
        $members7Days = Member::where('status', 'active')
            ->whereDate('membership_expiry', $sevenDaysDate)
            ->where('renewal_notified_7d', false)
            ->get();
            
        foreach ($members7Days as $member) {
            SendRenewalReminderEmail::dispatch($member, 7);
            $this->info("✅ 7-day reminder queued for: {$member->name} ({$member->email})");
            $totalSent++;
        }
        
        // 2. Check members expiring in 3 days
        $this->info('Checking 3-day reminders...');
        $threeDaysDate = now()->addDays(3)->format('Y-m-d');
        $members3Days = Member::where('status', 'active')
            ->whereDate('membership_expiry', $threeDaysDate)
            ->where('renewal_notified_3d', false)
            ->get();
            
        foreach ($members3Days as $member) {
            SendRenewalReminderEmail::dispatch($member, 3);
            $this->info("✅ 3-day reminder queued for: {$member->name} ({$member->email})");
            $totalSent++;
        }
        
        // 3. Check members expiring in 1 day
        $this->info('Checking 1-day reminders...');
        $oneDayDate = now()->addDays(1)->format('Y-m-d');
        $members1Day = Member::where('status', 'active')
            ->whereDate('membership_expiry', $oneDayDate)
            ->where('renewal_notified_1d', false)
            ->get();
            
        foreach ($members1Day as $member) {
            SendRenewalReminderEmail::dispatch($member, 1);
            $this->info("✅ 1-day reminder queued for: {$member->name} ({$member->email})");
            $totalSent++;
        }
        
        // 4. Check expired members (yesterday or earlier)
        $this->info('Checking expired members...');
        $expiredMembers = Member::where('status', 'active')
            ->whereDate('membership_expiry', '<', now())
            ->where('expiry_notified', false)
            ->get();
            
        foreach ($expiredMembers as $member) {
            SendRenewalReminderEmail::dispatch($member, 0); // 0 = expired
            $this->info("⚠️ Expiry notification queued for: {$member->name} ({$member->email})");
            $totalSent++;
        }
        
        $this->info("🎉 Renewal check completed! Total emails queued: {$totalSent}");
        Log::info("Membership renewal check completed. Total emails queued: {$totalSent}");
        
        return Command::SUCCESS;
    }
}
