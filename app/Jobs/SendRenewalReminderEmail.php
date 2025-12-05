<?php

namespace App\Jobs;

use App\Mail\RenewalReminderMail;
use App\Models\Member;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Notification;

class SendRenewalReminderEmail implements ShouldQueue
{
     use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public $member;
    public $daysLeft;
    public $tries = 3; // Retry 3 times if fails

    public function __construct(Member $member, $daysLeft)
    {
        $this->member = $member;
        $this->daysLeft = $daysLeft;
    }

    public function handle()
{
    Log::info("📧 [JOB START] Sending renewal email to: " . $this->member->email);
    
    try {
        // 1. Send email
        Mail::to($this->member->email)->send(
            new \App\Mail\RenewalReminderMail($this->member, $this->daysLeft)
        );
        
        Log::info("✅ [EMAIL SENT] Successfully sent to: " . $this->member->email);
        
        // 2. Update member status (SIMPLE VERSION)
        $updateData = [
            'last_reminder_sent' => now(),
            'reminder_count' => $this->member->reminder_count + 1,
        ];
        
        if ($this->daysLeft == 7) {
            $updateData['renewal_notified_7d'] = true;
        } elseif ($this->daysLeft == 3) {
            $updateData['renewal_notified_3d'] = true;
        } elseif ($this->daysLeft == 1) {
            $updateData['renewal_notified_1d'] = true;
        } elseif ($this->daysLeft == 0) {
            $updateData['expiry_notified'] = true;
        }
        
        $this->member->update($updateData);
        
        Log::info("✅ [JOB COMPLETE] All updates done for: " . $this->member->email);
        
    } catch (\Exception $e) {
        Log::error("❌ [JOB FAILED] Error for {$this->member->email}: " . $e->getMessage());
        throw $e;
    }
}
    
    private function updateMemberReminderStatus()
    {
        $updateData = [
            'last_reminder_sent' => now(),
            'last_email_sent' => now(),
            'reminder_count' => $this->member->reminder_count + 1,
        ];
        
        // Mark which notification was sent
        if ($this->daysLeft == 7) {
            $updateData['renewal_notified_7d'] = true;
        } elseif ($this->daysLeft == 3) {
            $updateData['renewal_notified_3d'] = true;
        } elseif ($this->daysLeft == 1) {
            $updateData['renewal_notified_1d'] = true;
        } elseif ($this->daysLeft == 0) {
            $updateData['expiry_notified'] = true;
        }
        
        $this->member->update($updateData);
    }
    
    // private function createNotificationRecord($status, $errorMessage = null)
    // {
    //     Notification::create([
    //         'type' => $this->daysLeft > 0 ? 'renewal_reminder' : 'membership_expired',
    //         'notifiable_type' => Member::class,
    //         'notifiable_id' => $this->member->id,
    //         'data' => json_encode([
    //             'member_id' => $this->member->id,
    //             'member_name' => $this->member->name,
    //             'member_email' => $this->member->email,
    //             'days_left' => $this->daysLeft,
    //             'expiry_date' => $this->member->membership_expiry,
    //         ]),
    //         'sent_at' => $status === 'sent' ? now() : null,
    //         'status' => $status,
    //         'error_message' => $errorMessage,
    //     ]);
    // }
}
