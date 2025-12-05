{{-- <!-- resources/views/members/card.blade.php -->
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Member Card - {{ $member->name }}</title>
    <style>
        @page {
            margin: 0;
            padding: 0;
            size: 85.6mm 53.98mm; /* Standard ID card size */
        }
        
        body {
            margin: 0;
            padding: 3mm;
            font-family: 'Arial', sans-serif;
            background: white;
            width: 79.6mm;
            height: 47.98mm;
            position: relative;
        }
        
        /* Card Design */
        .card {
            width: 100%;
            height: 100%;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            border-radius: 8px;
            overflow: hidden;
            position: relative;
            box-shadow: 0 4px 8px rgba(0,0,0,0.1);
        }
        
        .card-content {
            background: white;
            margin: 2mm;
            border-radius: 6px;
            height: calc(100% - 4mm);
            padding: 3mm;
            position: relative;
        }
        
        /* Header */
        .card-header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 2mm 3mm;
            text-align: center;
            border-radius: 4px 4px 0 0;
            margin: -3mm -3mm 3mm -3mm;
        }
        
        .gym-name {
            font-size: 9pt;
            font-weight: bold;
            margin: 0;
        }
        
        .gym-subtitle {
            font-size: 6pt;
            opacity: 0.9;
            margin: 0;
        }
        
        /* Member Info Section */
        .member-info {
            display: flex;
            gap: 3mm;
            margin-bottom: 2mm;
        }
        
        .photo-section {
            flex-shrink: 0;
        }
        
        .member-photo {
            width: 20mm;
            height: 25mm;
            border-radius: 3px;
            border: 1px solid #e2e8f0;
            background: #f7fafc;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 6pt;
            color: #718096;
        }
        
        .details-section {
            flex: 1;
            min-width: 0;
        }
        
        .member-name {
            font-size: 8pt;
            font-weight: bold;
            margin: 0 0 1mm 0;
            color: #2d3748;
            line-height: 1.2;
        }
        
        .member-details {
            font-size: 6pt;
            color: #4a5568;
            line-height: 1.3;
        }
        
        .detail-item {
            margin-bottom: 0.5mm;
        }
        
        /* Barcode Section */
        .barcode-section {
            border-top: 1px dashed #cbd5e0;
            padding-top: 2mm;
            text-align: center;
        }
        
        .barcode-number {
            font-family: 'Courier New', monospace;
            font-size: 7pt;
            font-weight: bold;
            letter-spacing: 1px;
            background: #f7fafc;
            padding: 1mm 2mm;
            border-radius: 2px;
            margin-bottom: 1mm;
            display: inline-block;
        }
        
        .scan-text {
            font-size: 5pt;
            color: #718096;
            margin: 0;
        }
        
        /* Expiry & Footer */
        .expiry-date {
            position: absolute;
            bottom: 2mm;
            right: 3mm;
            font-size: 5pt;
            color: #718096;
        }
        
        .member-type {
            position: absolute;
            bottom: 2mm;
            left: 3mm;
            font-size: 6pt;
            font-weight: bold;
            color: #667eea;
        }
        
        /* QR Code Style */
        .qr-code {
            text-align: center;
            margin: 1mm 0;
        }
        
        .qr-placeholder {
            width: 15mm;
            height: 15mm;
            background: #f7fafc;
            border: 1px dashed #cbd5e0;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            font-size: 5pt;
            color: #718096;
            border-radius: 2px;
        }
        
        /* Utility Classes */
        .text-sm { font-size: 6pt; }
        .text-xs { font-size: 5pt; }
        .font-bold { font-weight: bold; }
        .text-center { text-align: center; }
        .uppercase { text-transform: uppercase; }
    </style>
</head>
<body>
    <div class="card">
        <div class="card-content">
            <!-- Header -->
            <div class="card-header">
                <h1 class="gym-name">FITPRO GYM</h1>
                <p class="gym-subtitle">Fitness & Health Center</p>
            </div>
            
            <!-- Member Information -->
            <div class="member-info">
                <div class="photo-section">
                    <div class="member-photo">
                        @if($member->photo && file_exists(storage_path('app/public/' . $member->photo)))
                            <img src="{{ storage_path('app/public/' . $member->photo) }}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 2px;">
                        @else
                            NO PHOTO
                        @endif
                    </div>
                </div>
                
                <div class="details-section">
                    <h2 class="member-name uppercase">{{ strtoupper($member->name) }}</h2>
                    
                    <div class="member-details">
                        <div class="detail-item">
                            <strong>ID:</strong> {{ $member->member_code }}
                        </div>
                        <div class="detail-item">
                            <strong>Plan:</strong> {{ $member->membershipPlan->name }}
                        </div>
                        <div class="detail-item">
                            <strong>Join:</strong> {{ \Carbon\Carbon::parse($member->join_date)->format('d/m/Y') }}
                        </div>
                        <div class="detail-item">
                            <strong>Expires:</strong> {{ \Carbon\Carbon::parse($member->membership_expiry)->format('d/m/Y') }}
                        </div>
                        @if($member->trainer)
                        <div class="detail-item">
                            <strong>Trainer:</strong> {{ $member->trainer->name }}
                        </div>
                        @endif
                    </div>
                </div>
            </div>
            
            <!-- QR Code Section -->
            <div class="qr-code">
                <div class="qr-placeholder">
                    QR CODE<br>SCAN HERE
                </div>
            </div>
            
            <!-- Barcode Section -->
            <div class="barcode-section">
                <div class="barcode-number">
                    *{{ $member->card_number ?? $member->member_code }}*
                </div>
                <p class="scan-text">Scan barcode for check-in</p>
            </div>
            
            <!-- Footer -->
            <div class="member-type uppercase">
                {{ $member->member_type }} MEMBER
            </div>
            <div class="expiry-date">
                Valid until {{ \Carbon\Carbon::parse($member->membership_expiry)->format('M Y') }}
            </div>
        </div>
    </div>
</body>
</html> --}}