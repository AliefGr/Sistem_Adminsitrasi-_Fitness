<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Member Card</title>
    <style>
        @page {
            margin: 0;
            size: 85.6mm 53.98mm landscape;
        }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        html, body {
            width: 85.6mm;
            height: 53.98mm;
            margin: 0;
            padding: 0;
            font-family: Arial, Helvetica, sans-serif;
            background: #fff;
            overflow: hidden;
        }
        
        /* ========== FRONT CARD ========== */
        .page-front {
            width: 85.6mm;
            height: 53.98mm;
            position: relative;
            background-image: url("{{ $backgroundFront }}");
            background-size: cover;
            background-position: center;
            background-repeat: no-repeat;
            page-break-after: always;
        }
        
        .front-brand {
            position: absolute;
            top: 5mm;
            left: 5mm;
            font-size: 6mm;
            font-weight: bold;
            color: #000;
        }
        .front-title {
            position: absolute;
            top: 4mm;
            right: 5mm;
            font-size: 2mm;
            color: #444;
            letter-spacing: 0.5mm;
        }
        
        /* Photo on front */
        .front-photo {
            position: absolute;
            top: 18mm;
            left: 5mm;
            width: 18mm;
            height: 18mm;
            border-radius: 2mm;
            overflow: hidden;
            background: #ddd;
            border: 0.5mm solid rgba(255,255,255,0.3);
        }
        .front-photo img {
            width: 100%;
            height: 100%;
            object-fit: cover;
        }
        
        /* Info on front */
        .front-info {
            position: absolute;
            top: 18mm;
            left: 26mm;
            right: 5mm;
        }
        .front-label {
            font-size: 2.5mm;
            color: #555;
            text-transform: uppercase;
            letter-spacing: 0.3mm;
            margin-bottom: 0.5mm;
        }
        .front-value {
            font-size: 4mm;
            font-weight: bold;
            color: #000;
            margin-bottom: 3mm;
            white-space: nowrap;
            overflow: hidden;
        }
        
        /* Footer front */
        .front-footer {
            position: absolute;
            bottom: 4mm;
            left: 5mm;
            right: 5mm;
        }
        .front-badge {
            display: inline-block;
            padding: 1mm 2mm;
            border-radius: 1mm;
            font-size: 2mm;
            background: rgba(0,0,0,0.1);
            color: #333;
        }
        
        /* ========== BACK CARD ========== */
        .page-back {
            width: 85.6mm;
            height: 53.98mm;
            position: relative;
            background-image: url("{{ $backgroundBack }}");
            background-size: cover;
            background-position: center;
            background-repeat: no-repeat;
        }
        
        .back-brand {
            position: absolute;
            top: 5mm;
            left: 5mm;
            font-size: 6mm;
            font-weight: bold;
            color: #fff;
        }
        .back-title {
            position: absolute;
            top: 10mm;
            right: 7mm;
            font-size: 1.4mm;
            color: #ccc;
            letter-spacing: 0.5mm;
        }
        
        /* QR Code container on back */
        .back-qr {
            position: absolute;
            top: 50%;
            right: 8mm;
            margin-top: -14mm;
            width: 20mm;
            height: 20mm;
            background: #fff;
            padding: 1mm;
            border-radius: 2mm;
            box-shadow: 0 1mm 2mm rgba(0,0,0,0.15);
        }
        .back-qr img {
            width: 100%;
            height: 100%;
        }
        
        /* Info on back */
        .back-info {
            position: absolute;
            top: 50%;
            left: 10mm;
            margin-top: -17mm;
        }
        .back-label {
            font-size: 1.5mm;
            color: #aaa;
            text-transform: uppercase;
            letter-spacing: 0.3mm;
        }
        .back-value {
            font-size: 2.5mm;
            font-weight: bold;
            color: #fff;
            margin-bottom: 2mm;
        }
        
        /* Footer back */
        .back-footer {
            position: absolute;
            bottom: 4mm;
            left: 0;
            right: 0;
            text-align: center;
            font-size: 2mm;
            color: #888;
        }
    </style>
</head>
<body>
    <!-- ========== FRONT SIDE ========== -->
    <div class="page-front">
        
        <div class="front-title">MEMBER CARD</div>
        
        <div class="front-footer">
            <span class="front-badge">Valid Since: {{ $member->join_date->format('d M Y') }}</span>
            <span class="front-badge">Status: {{ strtoupper($member->status ?? 'active') }}</span>
        </div>
    </div>

    <!-- ========== BACK SIDE ========== -->
    <div class="page-back">
        <div class="back-title">SCAN FOR CHECK-IN</div>
        
        <div class="back-info">
            <div class="back-label">Member Name</div>
            <div class="back-value">{{ $member->name }}</div>
            
            <div class="back-label">Member ID</div>
            <div class="back-value">{{ $member->member_code }}</div>
        </div>
        
        <div class="back-qr">
            <img src="{{ $qrCodeBase64 }}" alt="QR">
        </div>
        
        <div class="back-footer">www.bandygym.com</div>
    </div>
</body>
</html>