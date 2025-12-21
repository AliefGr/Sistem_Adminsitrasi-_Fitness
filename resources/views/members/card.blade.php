<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Member Card - {{ $member->name }}</title>
    {{-- <link href="https://fonts.googleapis.com/css2?family=Saira:wght@400;700&display=swap" rel="stylesheet"> --}}
    <style>
        /* Reset untuk DomPDF */
        * { 
            margin: 0; 
            padding: 0; 
            box-sizing: border-box; 
        }
        @font-face {
            font-family: 'SairaBlackItalic';
            src: url('{{ public_path("fonts/Saira-BlackItalic.ttf") }}') format('truetype');
            format('truetype');
            font-weight: 900;   /* Black */
            font-style: italic; /* Italic */
        }
        
        @page { 
            size: 85.6mm 53.98mm; /* Standard ID-1 card size */
            margin: 0; 
        }
        
        body { 
            /* font-family: 'Arial', 'Helvetica', sans-serif;  */
            font-family: 'SairaBlackItalic';
            background: white;
        }
        
        /* Container untuk setiap sisi kartu */
        .card-page {
            width: 85.6mm;
            height: 53.98mm;
            position: relative;
            overflow: hidden;
            page-break-after: always; /* Pisahkan halaman depan & belakang */
        }
        
        /* Background image */
        .card-background {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            z-index: 1;
        }
        
        /* Konten overlay di atas background */
        .card-content {
            position: relative;
            z-index: 2;
            width: 100%;
            height: 100%;
        }
        
        /* === FRONT CARD STYLING === */
        /* Posisi untuk nama member (atas kanan) */
        .member-name-front {
            position: absolute;
            top: 15mm;    /* Adjust sesuai gambar front.png */
            right: 10mm;  /* Posisi kanan */
            text-align: right;
            font-size: 9pt;
            font-weight: bold;
            color: #ffffff; /* Warna putih untuk kontras */
            text-shadow: 1px 1px 2px rgba(0,0,0,0.5);
            max-width: 40mm;
            line-height: 1.2;
        }
        
        /* Info member lainnya (customize sesuai gambar) */
        .member-info-front {
            position: absolute;
            bottom: 20mm;
            left: 10mm;
            font-size: 7pt;
            color: #ffffff;
            line-height: 1.3;
        }
        
        .member-code-front {
            font-weight: bold;
            font-size: 8pt;
            color: #FFD700; /* Warna emas untuk kode member */
        }
        
        /* === BACK CARD STYLING === */
        /* QR Code di kanan bawah */
        .qr-container {
            position: absolute;
            bottom: 15mm;
            right: 10mm;
            width: 17mm;
            height: 17mm;
            background: white;
            padding: 1mm;
            border-radius: 2mm;
            box-shadow: 0 1mm 2mm rgba(0,0,0,0.1);
        }
        
        .qr-container img {
            width: 100%;
            height: 100%;
            display: block;
        }
        
        /* Scan text di bawah QR */
        .scan-text {
            position: absolute;
            bottom: 10mm;
            right: 7mm;
            width: 25mm;
            text-align: center;
            font-size: 5pt;
            color: #fff;
            font-weight: bold;
        }
        
        /* Nama member di atas kanan (back side) */
        .member-name-back {
            position: absolute;
            top: 15mm;
            left: 1.6em;
            font-family: 'SairaBlackItalic';
            text-align: right;
            font-size: 12pt;
            font-weight: bold;
            color: #d3d624;
            line-height: 1.2;
            padding: 1mm 2mm;
            border-radius: 1mm;
        }
        
        /* Additional info di back */
        .additional-info {
            position: absolute;
            bottom: 40mm;
            left: 10mm;
            font-size: 6pt;
            color: #333333;
            line-height: 1.4;
            background: rgba(255, 255, 255, 0.8);
            padding: 2mm;
            border-radius: 1mm;
            max-width: 40mm;
        }
        
        /* Utility classes */
        .text-center { text-align: center; }
        .uppercase { text-transform: uppercase; }
        .bold { font-weight: bold; }
        
        /* Member photo styling untuk front */
        .member-photo {
            position: absolute;
            top: 20mm;
            left: 10mm;
            width: 20mm;
            height: 25mm;
            border-radius: 2mm;
            overflow: hidden;
            border: 1mm solid white;
            box-shadow: 0 1mm 2mm rgba(0,0,0,0.2);
            background: #f0f0f0;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        
        .member-photo img {
            width: 100%;
            height: 100%;
            object-fit: cover;
        }
        
        .no-photo {
            font-size: 6pt;
            color: #666;
            text-align: center;
            padding: 2mm;
        }
    </style>
</head>
<body>
    <!-- ==================== HALAMAN 1: DEPAN KARTU ==================== -->
    <div class="card-page">
        <!-- Background image depan -->
        <img src="{{ $backgroundFront }}" class="card-background" alt="Card Front">
        
        <div class="card-content">
            <!-- Foto member (jika ada) -->
            {{-- @if($photoBase64)
            <div class="member-photo">
                <img src="{{ $photoBase64 }}" alt="{{ $member->name }}">
            </div>
            @else
            <div class="member-photo">
                <div class="no-photo">NO<br>PHOTO</div>
            </div>
            @endif
            
            <!-- Nama member di atas kanan -->
            <div class="member-name-front uppercase bold">
                {{ $member->name }}
            </div>
             --}}
            <!-- Info member lainnya -->
            <div class="member-info-front">
                {{-- <div class="member-code-front">
                    ID: {{ $member->member_code }}
                </div> --}}
                {{-- <div style="margin-top: 1mm;">
                    Member Since: {{ $member->created_at->format('d/m/Y') }}
                </div> --}}
                {{-- <div>
                    Status: <span class="bold {{ $member->status === 'active' ? 'text-green' : 'text-red' }}">
                        {{ strtoupper($member->status) }}
                    </span>
                </div> --}}
                {{-- @if($member->expiry_date)
                <div>
                    Expires: {{ $member->expiry_date->format('d M Y') }}
                </div>
                @endif --}}
            </div>
        </div>
    </div>
    
    <!-- ==================== HALAMAN 2: BELAKANG KARTU ==================== -->
    <div class="card-page">
        <!-- Background image belakang -->
        <img src="{{ $backgroundBack }}" class="card-background" alt="Card Back">
        
        <div class="card-content">
            <!-- Nama member di atas kanan (back side) -->
            <div class="member-name-back uppercase bold">
                {{ $member->name }}
            </div>
            
            <!-- Additional info -->
            {{-- <div class="additional-info">
                <div class="bold">BANDY GYM MEMBER</div>
                <div style="margin-top: 1mm;">
                    Code: {{ $member->member_code }}
                </div>
                <div>
                    Phone: {{ $member->phone ?? '-' }}
                </div>
                <div>
                    Plan: {{ $member->membershipPlan->name ?? 'Standard' }}
                </div>
                @if($member->expiry_date)
                <div class="bold">
                    Valid until: {{ $member->expiry_date->format('M Y') }}
                </div>
                @endif
            </div> --}}
            
            <!-- QR Code di kanan bawah -->
            <div class="qr-container">
                <img src="{{ $qrCodeBase64 }}" alt="QR Code for {{ $member->member_code }}">
            </div>
            
            <!-- Scan text -->
            <div class="scan-text">
                SCAN FOR<br>CHECK-IN
            </div>
        </div>
    </div>
</body>
</html>