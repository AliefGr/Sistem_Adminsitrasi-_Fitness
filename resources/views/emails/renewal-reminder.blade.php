<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Renewal Reminder - Bandy Gym</title>
    <style>
        /* Reset & Base Styles */
        body { margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; background: #f5f7fa; }
        .container { max-width: 600px; margin: 0 auto; background: #ffffff; }
        
        /* Header */
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px 20px; text-align: center; }
        .logo { font-size: 28px; font-weight: bold; margin-bottom: 10px; }
        .tagline { font-size: 14px; opacity: 0.9; }
        
        /* Content */
        .content { padding: 30px; }
        .greeting { font-size: 18px; margin-bottom: 20px; }
        
        /* Alert Box */
        .alert-box { 
            background: {{ $daysLeft > 0 ? '#fff3cd' : '#f8d7da' }};
            border-left: 4px solid {{ $daysLeft > 0 ? '#ffc107' : '#dc3545' }};
            padding: 20px;
            border-radius: 4px;
            margin: 20px 0;
        }
        .alert-title { 
            font-size: 18px; 
            font-weight: bold; 
            color: {{ $daysLeft > 0 ? '#856404' : '#721c24' }};
            margin-bottom: 10px;
        }
        
        /* Member Info */
        .member-info { 
            background: #e8f4fd; 
            border-radius: 8px; 
            padding: 20px; 
            margin: 20px 0;
        }
        .info-row { display: flex; margin-bottom: 10px; }
        .info-label { font-weight: bold; width: 150px; color: #495057; }
        .info-value { color: #212529; }
        
        /* Button */
        .button { 
            display: inline-block; 
            background: #28a745; 
            color: white; 
            padding: 14px 28px; 
            text-decoration: none; 
            border-radius: 6px; 
            font-weight: bold;
            text-align: center;
            margin: 20px 0;
        }
        .button:hover { background: #218838; }
        
        /* Tips */
        .tips { 
            background: #f8f9fa; 
            border: 1px solid #e9ecef; 
            border-radius: 6px; 
            padding: 20px; 
            margin-top: 25px;
        }
        .tips-title { font-weight: bold; color: #495057; margin-bottom: 10px; }
        
        /* Footer */
        .footer { 
            text-align: center; 
            padding: 25px; 
            color: #6c757d; 
            font-size: 12px; 
            border-top: 1px solid #e9ecef;
            background: #f8f9fa;
        }
        .contact-info { margin-top: 15px; font-size: 11px; }
        
        /* Responsive */
        @media (max-width: 600px) {
            .content { padding: 20px; }
            .info-row { flex-direction: column; }
            .info-label { width: 100%; margin-bottom: 5px; }
        }
    </style>
</head>
<body>
    <div class="container">
        <!-- Header -->
        <div class="header">
            <div class="logo">🏋️ Bandy Gym</div>
            <div class="tagline">Your Fitness Journey Partner</div>
        </div>
        
        <!-- Content -->
        <div class="content">
            <!-- Greeting -->
            <div class="greeting">
                <strong>Halo, {{ $member->name }}!</strong>
                <p>Berikut adalah update terbaru mengenai membership Anda:</p>
            </div>
            
            <!-- Alert Box -->
            <div class="alert-box">
                <div class="alert-title">
                    @if($daysLeft > 0)
                    ⏰ Membership Anda akan berakhir dalam {{ $daysLeft }} hari!
                    @else
                    ⚠️ Membership Anda telah berakhir!
                    @endif
                </div>
                <p>
                    @if($daysLeft > 0)
                    Segera perpanjang membership untuk terus menikmati fasilitas gym kami tanpa gangguan.
                    @else
                    Membership Anda sudah tidak aktif. Segera perpanjang untuk kembali berolahraga.
                    @endif
                </p>
            </div>
            
            <!-- Member Information -->
            <div class="member-info">
                <div class="info-row">
                    <div class="info-label">Nama Member:</div>
                    <div class="info-value">{{ $member->name }}</div>
                </div>
                <div class="info-row">
                    <div class="info-label">Member Code:</div>
                    <div class="info-value">{{ $member->member_code }}</div>
                </div>
                <div class="info-row">
                    <div class="info-label">Tanggal Berakhir:</div>
                    <div class="info-value">{{ $expiryDate }}</div>
                </div>
                <div class="info-row">
                    <div class="info-label">Status:</div>
                    <div class="info-value">
                        @if($daysLeft > 0)
                        <span style="color: #28a745;">● Aktif ({{ $daysLeft }} hari lagi)</span>
                        @else
                        <span style="color: #dc3545;">● Tidak Aktif</span>
                        @endif
                    </div>
                </div>
            </div>
            
            <!-- Action Button -->
            <div style="text-align: center;">
                <a href="{{ $renewalUrl }}" class="button">
                    @if($daysLeft > 0)
                    🔄 Perpanjang Sekarang
                    @else
                    🚀 Aktifkan Kembali
                    @endif
                </a>
                <p style="font-size: 12px; color: #6c757d; margin-top: 10px;">
                    Atau datang langsung ke gym kami untuk perpanjangan
                </p>
            </div>
            
            <!-- Tips Section -->
            <div class="tips">
                <div class="tips-title">💡 Informasi Penting:</div>
                <ul style="margin: 10px 0; padding-left: 20px;">
                    <li>Perpanjangan dapat dilakukan secara online atau di front desk gym</li>
                    <li>Paket membership tersedia: Monthly, 3 Months, dan Yearly</li>
                    <li>Dapatkan promo khusus untuk perpanjangan early bird</li>
                    <li>Untuk bantuan, hubungi kami melalui kontak di bawah</li>
                </ul>
            </div>
        </div>
        
        <!-- Footer -->
        <div class="footer">
            <p>&copy; {{ date('Y') }} Bandy Gym. Semua hak dilindungi undang-undang.</p>
            <div class="contact-info">
                <p>📍 Jl. Fitness No. 123, Jakarta | 📞 {{ $contactPhone }} | ✉️ {{ $contactEmail }}</p>
                <p>Jam Operasional: Senin-Minggu, 06:00 - 22:00 WIB</p>
            </div>
            <p style="margin-top: 15px; font-size: 11px; color: #adb5bd;">
                Email ini dikirim secara otomatis. Jika Anda merasa tidak mendaftar, abaikan email ini.
            </p>
        </div>
    </div>
</body>
</html>