<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Akun Bandy Gym - Info Login</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: 'Segoe UI', Arial, sans-serif;
            background-color: #f0f2f5;
            color: #333;
            line-height: 1.6;
        }
        .wrapper {
            max-width: 600px;
            margin: 30px auto;
            background: #ffffff;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 4px 20px rgba(0,0,0,0.08);
        }
        /* Header */
        .header {
            background: linear-gradient(135deg, #f97316 0%, #ea580c 100%);
            padding: 36px 30px;
            text-align: center;
        }
        .header-logo {
            font-size: 28px;
            font-weight: 800;
            color: #ffffff;
            letter-spacing: 1px;
        }
        .header-logo span {
            display: inline-block;
            background: rgba(255,255,255,0.2);
            border-radius: 8px;
            padding: 2px 10px;
            margin-right: 6px;
        }
        .header-subtitle {
            color: rgba(255,255,255,0.85);
            font-size: 14px;
            margin-top: 6px;
        }
        /* Body */
        .body {
            padding: 36px 30px;
        }
        .greeting {
            font-size: 20px;
            font-weight: 700;
            color: #1a1a2e;
            margin-bottom: 12px;
        }
        .intro-text {
            color: #555;
            font-size: 14.5px;
            margin-bottom: 24px;
        }
        /* Role badge */
        .role-badge {
            display: inline-block;
            background: #fff7ed;
            color: #ea580c;
            border: 1px solid #fed7aa;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 600;
            padding: 3px 12px;
            margin-bottom: 20px;
        }
        /* Credentials box */
        .credentials-box {
            background: linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%);
            border: 1px solid #fed7aa;
            border-left: 4px solid #f97316;
            border-radius: 10px;
            padding: 22px 24px;
            margin-bottom: 24px;
        }
        .credentials-title {
            font-size: 13px;
            font-weight: 700;
            color: #ea580c;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-bottom: 14px;
        }
        .credential-row {
            display: flex;
            align-items: center;
            margin-bottom: 10px;
            font-size: 14px;
        }
        .credential-row:last-child { margin-bottom: 0; }
        .credential-label {
            color: #888;
            width: 80px;
            flex-shrink: 0;
            font-size: 13px;
        }
        .credential-value {
            color: #1a1a1a;
            font-weight: 600;
            word-break: break-all;
        }
        .credential-value.password {
            font-family: 'Courier New', monospace;
            background: #ffffff;
            border: 1px solid #fed7aa;
            border-radius: 6px;
            padding: 4px 10px;
            font-size: 15px;
            letter-spacing: 1px;
            color: #ea580c;
        }
        /* CTA Button */
        .cta-wrapper {
            text-align: center;
            margin: 28px 0;
        }
        .cta-button {
            display: inline-block;
            background: linear-gradient(135deg, #f97316 0%, #ea580c 100%);
            color: #ffffff !important;
            text-decoration: none;
            font-size: 15px;
            font-weight: 700;
            padding: 14px 36px;
            border-radius: 8px;
            letter-spacing: 0.3px;
            box-shadow: 0 4px 14px rgba(249, 115, 22, 0.35);
        }
        /* Security tips */
        .security-box {
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 10px;
            padding: 18px 22px;
            margin-bottom: 24px;
        }
        .security-title {
            font-size: 13px;
            font-weight: 700;
            color: #374151;
            margin-bottom: 10px;
        }
        .security-list {
            list-style: none;
            padding: 0;
        }
        .security-list li {
            font-size: 13px;
            color: #6b7280;
            padding: 3px 0;
            padding-left: 18px;
            position: relative;
        }
        .security-list li::before {
            content: '✓';
            position: absolute;
            left: 0;
            color: #22c55e;
            font-weight: 700;
        }
        /* Divider */
        .divider {
            border: none;
            border-top: 1px solid #f0f0f0;
            margin: 24px 0;
        }
        .note {
            font-size: 13px;
            color: #9ca3af;
            text-align: center;
        }
        /* Footer */
        .footer {
            background: #1a1a2e;
            padding: 22px 30px;
            text-align: center;
        }
        .footer-brand {
            color: #f97316;
            font-size: 16px;
            font-weight: 800;
            margin-bottom: 6px;
        }
        .footer-text {
            color: #9ca3af;
            font-size: 12px;
        }
    </style>
</head>
<body>
    <div class="wrapper">

        {{-- Header --}}
        <div class="header">
            <div class="header-logo">
                <span>🏋️</span> BANDY GYM
            </div>
            <p class="header-subtitle">Sistem Administrasi Fitness</p>
        </div>

        {{-- Body --}}
        <div class="body">

            <p class="greeting">Halo, {{ $name }}! 👋</p>

            <div class="role-badge">{{ $role }}</div>

            <p class="intro-text">
                Akun Anda sebagai <strong>{{ $role }}</strong> di sistem administrasi Bandy Gym telah berhasil dibuat
                oleh administrator. Berikut adalah informasi login Anda:
            </p>

            {{-- Credentials --}}
            <div class="credentials-box">
                <div class="credentials-title">🔐 Info Login Akun</div>
                <div class="credential-row">
                    <span class="credential-label">Email</span>
                    <span class="credential-value">{{ $email }}</span>
                </div>
                <div class="credential-row">
                    <span class="credential-label">Password</span>
                    <span class="credential-value password">{{ $password }}</span>
                </div>
                <div class="credential-row">
                    <span class="credential-label">Role</span>
                    <span class="credential-value">{{ $role }}</span>
                </div>
            </div>

            {{-- CTA --}}
            <div class="cta-wrapper">
                <a href="{{ $loginUrl }}" class="cta-button">
                    🚀 Login ke Sistem
                </a>
            </div>

            {{-- Security tips --}}
            <div class="security-box">
                <div class="security-title">💡 Tips Keamanan</div>
                <ul class="security-list">
                    <li>Segera ganti password setelah login pertama</li>
                    <li>Jangan bagikan info login kepada siapapun</li>
                    <li>Simpan email ini di tempat yang aman</li>
                    <li>Hubungi administrator jika ada masalah login</li>
                </ul>
            </div>

            <hr class="divider">

            <p class="note">
                Email ini dikirim otomatis oleh sistem. Jika Anda tidak merasa membuat akun ini,
                segera hubungi administrator Bandy Gym.
            </p>

        </div>

        {{-- Footer --}}
        <div class="footer">
            <div class="footer-brand">🏋️ BANDY GYM</div>
            <p class="footer-text">&copy; {{ date('Y') }} Bandy Gym. All rights reserved.</p>
        </div>

    </div>
</body>
</html>
