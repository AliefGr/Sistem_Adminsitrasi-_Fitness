<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Welcome to Bandy Gym</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #3B82F6; color: white; padding: 20px; text-align: center; }
        .content { background: #f9f9f9; padding: 20px; }
        .credentials { background: #e8f4fd; padding: 15px; border-radius: 5px; margin: 15px 0; }
        .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🏋️ Bandy Gym</h1>
            <p>Selamat Bergabung!</p>
        </div>
        
        <div class="content">
            <h2>Halo, {{ $name }}! 🎉</h2>
            
            <p>Selamat bergabung menjadi member Bandy Gym! Berikut adalah detail akun Anda:</p>
            
            <div class="credentials">
                <h3>🔐 Login Credentials:</h3>
                <p><strong>Email:</strong> {{ $email }}</p>
                <p><strong>Password:</strong> {{ $password }}</p>
                <p><strong>Member Code:</strong> {{ $memberCode }}</p>
            </div>
            
            <h3>📋 Detail Membership:</h3>
            <p><strong>Paket:</strong> {{ $membershipPlan }} - Rp {{ $membershipPrice }}</p>
            <p><strong>Berlaku hingga:</strong> {{ $expiryDate }}</p>
            
            <p>Silakan login ke member dashboard Anda:</p>
            <a href="{{ $loginUrl }}" style="background: #3B82F6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
                🚀 Login ke Dashboard
            </a>
            
            <div style="margin-top: 20px; padding: 15px; background: #fff3cd; border-radius: 5px;">
                <strong>💡 Tips Keamanan:</strong>
                <ul>
                    <li>Simpan email ini dengan aman</li>
                    <li>Ganti password setelah login pertama</li>
                    <li>Jangan bagikan credentials kepada siapapun</li>
                </ul>
            </div>
        </div>
        
        <div class="footer">
            <p>&copy; {{ date('Y') }} Bandy Gym. All rights reserved.</p>
            <p>Jika Anda tidak merasa mendaftar, abaikan email ini.</p>
        </div>
    </div>
</body>
</html>