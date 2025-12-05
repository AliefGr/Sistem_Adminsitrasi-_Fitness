<?php
// app/Mail/WelcomeMemberMail.php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class WelcomeMemberMail extends Mailable
{
    use Queueable, SerializesModels;

    /**
     * Create a new message instance.
     */
    public function __construct(
        public array $emailData
    ) {}

    /**
     * Get the message envelope.
     */
    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Selamat Datang di Bandy Gym! - Akun Member Anda',
        );
    }

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        return new Content(
            view: 'emails.welcome-member',
            with: [
                'name' => $this->emailData['user']['name'],
                'email' => $this->emailData['user']['email'],
                'password' => $this->emailData['password'],
                'memberCode' => $this->emailData['member']['member_code'],
                'membershipPlan' => $this->emailData['membership_plan']['name'], // String
                'membershipPrice' => $this->emailData['membership_plan']['price'], // Formatted string
                'expiryDate' => $this->emailData['member']['membership_expiry'],
                'loginUrl' => url('/login'),
            ],
        );
    }

    /**
     * Get the attachments for the message.
     */
    public function attachments(): array
    {
        return [];
    }
}