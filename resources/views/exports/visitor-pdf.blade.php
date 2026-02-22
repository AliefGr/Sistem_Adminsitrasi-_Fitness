<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Visitor Report</title>
    <style>
        body {
            font-family: DejaVu Sans, Arial, sans-serif;
            font-size: 11px;
            line-height: 1.4;
            color: #333;
        }

        .header {
            text-align: center;
            margin-bottom: 20px;
            border-bottom: 2px solid #d3d622;
            padding-bottom: 15px;
        }

        .header h1 {
            color: #d3d622;
            margin: 0;
            font-size: 22px;
        }

        .header h2 {
            margin: 5px 0;
            font-size: 16px;
        }

        .summary-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
        }

        .summary-table td {
            background: #f5f5f5;
            padding: 10px;
            text-align: center;
            border: 1px solid #ddd;
        }

        .summary-label {
            font-size: 9px;
            color: #666;
        }

        .summary-value {
            font-size: 14px;
            font-weight: bold;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            font-size: 10px;
        }

        th {
            background: #d3d622;
            color: #fff;
            padding: 6px;
            text-align: left;
        }

        td {
            padding: 5px;
            border-bottom: 1px solid #ddd;
        }

        tr:nth-child(even) {
            background: #f9f9f9;
        }

        .text-right { text-align: right; }
        .text-center { text-align: center; }

        .footer {
            text-align: center;
            font-size: 9px;
            color: #999;
            margin-top: 30px;
            border-top: 1px solid #ddd;
            padding-top: 10px;
        }
    </style>
</head>
<body>

<div class="header">
    <h1>BANDY GYM</h1>
    <h2>Visitor Report</h2>

    <p>
        Periode:
       {{ $startDate }} - {{ $endDate }}
    </p>

    <p>Generated: {{ now()->format('d/m/Y H:i') }}</p>
</div>

{{-- SUMMARY --}}
<table class="summary-table">
    <tr>
        <td>
            <div class="summary-label">Total Visitors</div>
            <div class="summary-value">
                {{ number_format($stats['total_visitors'] ?? 0) }}
            </div>
        </td>
        <td>
            <div class="summary-label">Avg per Day</div>
            <div class="summary-value">
                {{ number_format($stats['avg_per_day'] ?? 0, 1) }}
            </div>
        </td>
        <td>
            <div class="summary-label">Total Revenue</div>
            <div class="summary-value">
                Rp {{ number_format($stats['total_revenue'] ?? 0, 0, ',', '.') }}
            </div>
        </td>
    </tr>
</table>

{{-- TABLE --}}
<table>
    <thead>
        <tr>
            <th>Tanggal</th>
            <th>Jam</th>
            <th>Nama</th>
            <th>Tipe</th>
            <th>Metode</th>
            <th>Receipt</th>
            <th>Staff</th>
            <th class="text-right">Jumlah</th>
        </tr>
    </thead>
    <tbody>
        @forelse($visitors as $visitor)
            <tr>
                <td>
                    {{ $visitor->created_at
                        ? $visitor->created_at->format('d/m/Y')
                        : '-' }}
                </td>

                <td>
                    {{ $visitor->created_at
                        ? $visitor->created_at->format('H:i')
                        : '-' }}
                </td>

                <td>{{ $visitor->visitor_name ?? '-' }}</td>

                <td>
                    {{ $visitor->visitor_type
                        ? ucfirst($visitor->visitor_type)
                        : '-' }}
                </td>

                <td>
                    @switch($visitor->payment_method)
                        @case('midtrans') Online @break
                        @case('cash') Cash @break
                        @case('qris') QRIS @break
                        @default {{ $visitor->payment_method ?? '-' }}
                    @endswitch
                </td>

                <td>{{ $visitor->receipt_number ?? '-' }}</td>

                <td>{{ $visitor->staff->name ?? 'System' }}</td>

                <td class="text-right">
                    Rp {{ number_format($visitor->price ?? 0, 0, ',', '.') }}
                </td>
            </tr>
        @empty
            <tr>
                <td colspan="8" class="text-center">
                    Tidak ada data visitor
                </td>
            </tr>
        @endforelse
    </tbody>
</table>

<div class="footer">
    © {{ date('Y') }} Bandy Gym - Generated automatically by system
</div>

</body>
</html>