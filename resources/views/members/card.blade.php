<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Member Card</title>
    <style>
        * { box-sizing: border-box; }
        body { margin: 0; padding: 0; font-family: Arial, Helvetica, sans-serif; }
        .card { width: 242.65pt; height: 153.07pt; border-radius: 10pt; overflow: hidden; position: relative; }
        .front, .back { width: 242.65pt; height: 153.07pt; position: relative; }
        .front { background: linear-gradient(135deg, #d3d622, #b6b80f); color: #111; }
        .back { background: linear-gradient(135deg, #222, #444); color: #fff; }
        .row { display: flex; gap: 12pt; padding: 12pt; }
        .info { position: absolute; left: 12pt; right: 12pt; bottom: 12pt; }
        .label { font-size: 8pt; opacity: 0.8; }
        .value { font-size: 12pt; font-weight: bold; }
        .badge { display: inline-block; padding: 3pt 6pt; border-radius: 6pt; font-size: 8pt; background: rgba(255,255,255,0.25); color: #fff; }
        .qr { width: 64pt; height: 64pt; background: #fff; padding: 4pt; border-radius: 6pt; }
        .photo { width: 50pt; height: 50pt; border-radius: 6pt; overflow: hidden; background: #eee; }
        .title { position: absolute; top: 10pt; right: 12pt; font-weight: bold; font-size: 10pt; }
        .brand { position: absolute; top: 10pt; left: 12pt; font-weight: bold; font-size: 12pt; }
        .grid { display: grid; grid-template-columns: 1fr; gap: 6pt; }
    </style>
</head>
<body>
    <!-- FRONT -->
    <div class="card front">
        <div class="brand">BANDY GYM</div>
        <div class="title">MEMBER CARD</div>
        <div class="row" style="position:absolute; top:45pt;">
            <div class="photo">
                @if(!empty($photoBase64))
                    <img src="{{ $photoBase64 }}" alt="Photo" style="width:100%; height:100%; object-fit:cover;">
                @endif
            </div>
            <div class="grid">
                <div>
                    <div class="label">NAME</div>
                    <div class="value">{{ $member->name }}</div>
                </div>
                <div>
                    <div class="label">MEMBER CODE</div>
                    <div class="value">{{ $member->member_code }}</div>
                </div>
            </div>
        </div>
        <div class="info">
            <span class="badge">Printed: {{ $printDate ?? date('d M Y H:i') }}</span>
        </div>
    </div>

    <!-- BACK -->
    <div class="card back" style="margin-top: 12pt;">
        <div class="brand">BANDY GYM</div>
        <div class="title">SCAN FOR CHECK-IN</div>
        <div class="row" style="justify-content: space-between; align-items: flex-end; position:absolute; bottom: 12pt; left:12pt; right:12pt;">
            <div>
                <div class="label">MEMBER</div>
                <div class="value">{{ $member->name }}</div>
                <div class="label" style="margin-top:4pt;">STATUS</div>
                <div class="value" style="font-size:10pt;">
                    {{ strtoupper($member->status ?? 'active') }}
                </div>
            </div>
            <div class="qr">
                <img src="{{ $qrCodeBase64 }}" alt="QR" style="width:100%; height:100%; object-fit:contain;">
            </div>
        </div>
    </div>
</body>
</html>
