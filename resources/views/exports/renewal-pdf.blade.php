// resources/views/exports/renewal-pdf.blade.php
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Renewal Report</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            font-size: 10px;
            line-height: 1.4;
            color: #333;
        }
        .header {
            text-align: center;
            margin-bottom: 30px;
            border-bottom: 2px solid #d3d622;
            padding-bottom: 20px;
        }
        .header h1 {
            color: #d3d622;
            margin: 0 0 5px 0;
            font-size: 24px;
        }
        .summary {
            margin-bottom: 30px;
            display: flex;
            justify-content: space-between;
            flex-wrap: wrap;
            gap: 10px;
        }
        .summary-box {
            background: #f5f5f5;
            padding: 12px;
            border-radius: 5px;
            text-align: center;
            flex: 1;
            min-width: 120px;
        }
        .summary-box .label {
            font-size: 9px;
            color: #666;
        }
        .summary-box .value {
            font-size: 14px;
            font-weight: bold;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 30px;
            font-size: 9px;
        }
        th {
            background: #d3d622;
            color: white;
            font-weight: bold;
            padding: 6px;
            text-align: left;
        }
        td {
            padding: 5px 6px;
            border-bottom: 1px solid #ddd;
        }
        .footer {
            text-align: center;
            font-size: 8px;
            color: #999;
            margin-top: 40px;
            border-top: 1px solid #ddd;
            padding-top: 15px;
        }
        .text-right {
            text-align: right;
        }
        .status-completed {
            color: #22c55e;
            font-weight: bold;
        }
        .status-pending {
            color: #eab308;
            font-weight: bold;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>BANDY GYM</h1>
        <h2>Renewal Report</h2>
        <p>Periode: {{ $startDate }} s/d {{ $endDate }}</p>
        <p>Generated: {{ now()->format('d/m/Y H:i') }}</p>
    </div>

    <div class="summary">
        <div class="summary-box">
            <div class="label">Total Renewals</div>
            <div class="value">{{ number_format($stats['total_renewals']) }}</div>
        </div>
        <div class="summary-box">
            <div class="label">Total Revenue</div>
            <div class="value">Rp {{ number_format($stats['total_revenue'], 0, ',', '.') }}</div>
        </div>
        <div class="summary-box">
            <div class="label">Average</div>
            <div class="value">Rp {{ number_format($stats['avg_transaction'], 0, ',', '.') }}</div>
        </div>
        <div class="summary-box">
            <div class="label">Renewal Rate</div>
            <div class="value">{{ $stats['renewal_rate'] }}%</div>
        </div>
    </div>

    <table>
        <thead>
            <tr>
                <th>Tanggal</th>
                <th>Member</th>
                <th>Plan</th>
                <th>Old Expiry</th>
                <th>New Expiry</th>
                <th>Metode</th>
                <th>Status</th>
                <th class="text-right">Jumlah</th>
            </tr>
        </thead>
        <tbody>
            @foreach($renewals as $renewal)
            <tr>
                <td>{{ $renewal->created_at->format('d/m/Y H:i') }}</td>
                <td>
                    {{ $renewal->member->name ?? 'Unknown' }}<br>
                    <small>{{ $renewal->member->member_code ?? '-' }}</small>
                </td>
                <td>{{ $renewal->plan->name ?? 'Unknown' }}</td>
                <td>{{ $renewal->old_expiry_date?->format('d/m/Y') }}</td>
                <td>{{ $renewal->new_expiry_date?->format('d/m/Y') }}</td>
                <td>
                    @if($renewal->payment_method == 'midtrans') Online
                    @elseif($renewal->payment_method == 'cash') Cash
                    @elseif($renewal->payment_method == 'transfer') Transfer
                    @else {{ $renewal->payment_method }}
                    @endif
                </td>
                <td class="status-{{ $renewal->status }}">
                    {{ ucfirst($renewal->status) }}
                </td>
                <td class="text-right">Rp {{ number_format($renewal->amount, 0, ',', '.') }}</td>
            </tr>
            @endforeach
        </tbody>
    </table>

    @if(!empty($stats['popular_plan']))
    <div style="margin-top: 20px; padding: 15px; background: #fef9c3; border-radius: 5px;">
        <h3 style="margin: 0 0 10px 0;">🌟 Most Popular Plan</h3>
        <p style="font-size: 18px; font-weight: bold; margin: 0;">
            {{ $stats['popular_plan']['plan_name'] }}
        </p>
        <p style="margin: 5px 0 0 0;">
            {{ $stats['popular_plan']['count'] }} renewals • 
            Rp {{ number_format($stats['popular_plan']['revenue'], 0, ',', '.') }}
        </p>
    </div>
    @endif

    <div class="footer">
        <p>© {{ date('Y') }} Bandy Gym - All Rights Reserved</p>
    </div>
</body>
</html>