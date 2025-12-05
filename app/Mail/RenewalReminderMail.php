<?php

namespace App\Mail;

use App\Models\Member;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class RenewalReminderMail extends Mailable
{
    use Queueable, SerializesModels;

    public $member;
    public $daysLeft;

    public function __construct(Member $member, $daysLeft)
    {
        $this->member = $member;
        $this->daysLeft = $daysLeft;
    }

   public function envelope(): Envelope
    {
        if ($this->daysLeft > 0) {
            $subject = "⏰ Reminder: Membership Anda berakhir dalam {$this->daysLeft} hari!";
        } else {
            $subject = "⚠️ Pemberitahuan: Membership Anda telah berakhir!";
        }
        
        return new Envelope(
            subject: $subject,
            to: $this->member->email, // ← TAMBAH INI!
        );
    }

    public function content(): Content
    {
        // Determine which template to use
        $viewName = 'emails.renewal-reminder';
        $viewData = [
            'member' => $this->member,
            'daysLeft' => $this->daysLeft,
            'expiryDate' => $this->member->membership_expiry->format('d F Y'),
            'renewalUrl' => url('/renew?member=' . $this->member->member_code),
            'loginUrl' => url('/login'),
            'contactEmail' => 'support@bandygym.com',
            'contactPhone' => '0812-3456-7890',
        ];
        
        return new Content(
            view: $viewName,
            with: $viewData,
        );
    }

    public function attachments(): array
    {
        return [];
    }
}
