<?php

namespace Database\Seeders;

use App\Models\EmailTemplate;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class EmailTemplatesSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
            $templates = [
                [
                    'name' => 'Welcome New Member',
                    'slug' => 'welcome_new_member',
                    'subject' => 'Selamat Bergabung di FitPro Gym, {member_name}! 🎉',
                    'body' => $this->getWelcomeTemplate(),
                    'variables' => ['member_name', 'member_code', 'email', 'password', 'expiry_date', 'login_url'],
                    'type' => 'system',
                    'is_system' => true,
                    'is_active' => true,
                ],
                [
                    'name' => 'Renewal Reminder - 7 Days',
                    'slug' => 'renewal_reminder_7',
                    'subject' => '⏰ Peringatan: Membership Anda berakhir dalam 7 hari, {member_name}!',
                    'body' => $this->getRenewalTemplate(7),
                    'variables' => ['member_name', 'member_code', 'expiry_date', 'days_left', 'renewal_url', 'contact_phone'],
                    'type' => 'system',
                    'is_system' => true,
                    'is_active' => true,
                ],
                [
                    'name' => 'Renewal Reminder - 3 Days',
                    'slug' => 'renewal_reminder_3',
                    'subject' => '⚠️ Segera Perpanjang! Membership berakhir dalam 3 hari, {member_name}!',
                    'body' => $this->getRenewalTemplate(3),
                    'variables' => ['member_name', 'member_code', 'expiry_date', 'days_left', 'renewal_url', 'contact_phone'],
                    'type' => 'system',
                    'is_system' => true,
                    'is_active' => true,
                ],
                [
                    'name' => 'Renewal Reminder - 1 Day',
                    'slug' => 'renewal_reminder_1',
                    'subject' => '🚨 BESOK BERAKHIR! Membership Anda berakhir besok, {member_name}!',
                    'body' => $this->getRenewalTemplate(1),
                    'variables' => ['member_name', 'member_code', 'expiry_date', 'days_left', 'renewal_url', 'contact_phone'],
                    'type' => 'system',
                    'is_system' => true,
                    'is_active' => true,
                ],
                [
                    'name' => 'Membership Expired',
                    'slug' => 'membership_expired',
                    'subject' => '❌ Membership Anda telah berakhir, {member_name}',
                    'body' => $this->getExpiredTemplate(),
                    'variables' => ['member_name', 'member_code', 'expiry_date', 'renewal_url', 'contact_phone'],
                    'type' => 'system',
                    'is_system' => true,
                    'is_active' => true,
                ],
                [
                    'name' => 'Payment Confirmation',
                    'slug' => 'payment_confirmation',
                    'subject' => '✅ Pembayaran Berhasil - FitPro Gym',
                    'body' => $this->getPaymentTemplate(),
                    'variables' => ['member_name', 'member_code', 'amount', 'payment_method', 'payment_date', 'new_expiry_date'],
                    'type' => 'system',
                    'is_system' => true,
                    'is_active' => true,
                ],
                [
                    'name' => 'Birthday Greeting',
                    'slug' => 'birthday_greeting',
                    'subject' => '🎂 Selamat Ulang Tahun, {member_name}! 🎉',
                    'body' => $this->getBirthdayTemplate(),
                    'variables' => ['member_name', 'member_code', 'special_offer'],
                    'type' => 'promotional',
                    'is_system' => false,
                    'is_active' => true,
                ],
            ];

            foreach ($templates as $template) {
                EmailTemplate::updateOrCreate(
                    ['slug' => $template['slug']],
                    $template
                );
            }

            $this->command->info('✅ Email templates seeded successfully!');
        }

        private function getWelcomeTemplate(): string
        {
            return <<<'HTML'
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <title>Welcome to FitPro Gym</title>
        <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; }
            .content { background: #f9f9f9; padding: 30px; }
            .credentials { background: #e8f4fd; padding: 20px; border-radius: 5px; margin: 20px 0; }
            .button { background: #3B82F6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>🏋️ FitPro Gym</h1>
                <p>Your Fitness Journey Starts Here!</p>
            </div>
            
            <div class="content">
                <h2>Halo, {member_name}! 🎉</h2>
                <p>Selamat bergabung menjadi member FitPro Gym! Berikut detail akun Anda:</p>
                
                <div class="credentials">
                    <h3>🔐 Login Credentials:</h3>
                    <p><strong>Email:</strong> {email}</p>
                    <p><strong>Password:</strong> {password}</p>
                    <p><strong>Member Code:</strong> {member_code}</p>
                </div>
                
                <h3>📋 Membership Details:</h3>
                <p><strong>Berlaku hingga:</strong> {expiry_date}</p>
                
                <p>Silakan login ke member dashboard Anda:</p>
                <a href="{login_url}" class="button">🚀 Login ke Dashboard</a>
            </div>
            
            <div class="footer">
                <p>&copy; {year} FitPro Gym. All rights reserved.</p>
            </div>
        </div>
    </body>
    </html>
    HTML;
        }

        private function getRenewalTemplate(int $days): string
        {
            $urgency = $days == 1 ? 'BESOK' : "dalam {$days} hari";
            
            return <<<HTML
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <title>Renewal Reminder</title>
        <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; text-align: center; }
            .alert { background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 15px 0; }
            .button { background: #28a745; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block; }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>🏋️ FitPro Gym</h1>
                <p>Membership Update</p>
            </div>
            
            <div class="content">
                <h2>Halo, {member_name}! ⏰</h2>
                
                <div class="alert">
                    <h3>⚠️ Membership Anda akan berakhir {$urgency}!</h3>
                    <p><strong>Tanggal Berakhir:</strong> {expiry_date}</p>
                    <p><strong>Member Code:</strong> {member_code}</p>
                    <p><strong>Hari Tersisa:</strong> {$days}</p>
                </div>
                
                <p>Segera perpanjang membership Anda untuk terus menikmati fasilitas gym:</p>
                
                <a href="{renewal_url}" class="button">🔄 Perpanjang Sekarang</a>
                
                <p><strong>📞 Butuh bantuan?</strong> Hubungi kami: {contact_phone}</p>
            </div>
        </div>
    </body>
    </html>
    HTML;
        }

        private function getExpiredTemplate(): string
        {
            return <<<'HTML'
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <title>Membership Expired</title>
        <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #dc3545 0%, #c82333 100%); color: white; padding: 20px; text-align: center; }
            .alert { background: #f8d7da; border-left: 4px solid #dc3545; padding: 15px; margin: 15px 0; }
            .button { background: #dc3545; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block; }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>🏋️ FitPro Gym</h1>
                <p>Important Notice</p>
            </div>
            
            <div class="content">
                <h2>Halo, {member_name}! ❌</h2>
                
                <div class="alert">
                    <h3>⚠️ Membership Anda telah berakhir!</h3>
                    <p><strong>Tanggal Berakhir:</strong> {expiry_date}</p>
                    <p><strong>Member Code:</strong> {member_code}</p>
                </div>
                
                <p>Akses ke gym telah dinonaktifkan. Segera perpanjang untuk kembali berolahraga:</p>
                
                <a href="{renewal_url}" class="button">🚀 Aktifkan Kembali</a>
                
                <p><strong>📞 Butuh bantuan?</strong> Hubungi kami: {contact_phone}</p>
            </div>
        </div>
    </body>
    </html>
    HTML;
        }

        private function getPaymentTemplate(): string
        {
            return <<<'HTML'
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <title>Payment Confirmation</title>
        <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #28a745 0%, #20c997 100%); color: white; padding: 20px; text-align: center; }
            .receipt { background: #e8f4fd; padding: 20px; border-radius: 5px; margin: 20px 0; }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>🏋️ FitPro Gym</h1>
                <p>Payment Confirmation</p>
            </div>
            
            <div class="content">
                <h2>Halo, {member_name}! ✅</h2>
                <p>Pembayaran Anda telah berhasil diproses.</p>
                
                <div class="receipt">
                    <h3>📋 Payment Details:</h3>
                    <p><strong>Member Code:</strong> {member_code}</p>
                    <p><strong>Amount:</strong> Rp {amount}</p>
                    <p><strong>Payment Method:</strong> {payment_method}</p>
                    <p><strong>Payment Date:</strong> {payment_date}</p>
                    <p><strong>New Expiry Date:</strong> {new_expiry_date}</p>
                </div>
                
                <p>Terima kasih telah memperpanjang membership Anda! 🎉</p>
            </div>
        </div>
    </body>
    </html>
    HTML;
        }

        private function getBirthdayTemplate(): string
        {
            return <<<'HTML'
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <title>Happy Birthday!</title>
        <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #ff6b6b 0%, #ff8e53 100%); color: white; padding: 30px; text-align: center; }
            .gift { background: #fff3cd; padding: 20px; border-radius: 5px; margin: 20px 0; }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>🎂 FitPro Gym 🎉</h1>
                <p>Happy Birthday!</p>
            </div>
            
            <div class="content">
                <h2>Selamat Ulang Tahun, {member_name}! 🎊</h2>
                
                <p>Tim FitPro Gym mengucapkan:</p>
                <h1 style="text-align: center; color: #ff6b6b;">SELAMAT ULANG TAHUN! 🎂🎈</h1>
                
                <div class="gift">
                    <h3>🎁 Special Gift for You:</h3>
                    <p>{special_offer}</p>
                </div>
                
                <p>Datang ke gym hari ini untuk klaim hadiah spesial Anda!</p>
                <p>Semoga sehat selalu dan tetap semangat berolahraga! 💪</p>
            </div>
        </div>
    </body>
    </html>
    HTML;
    }
}
