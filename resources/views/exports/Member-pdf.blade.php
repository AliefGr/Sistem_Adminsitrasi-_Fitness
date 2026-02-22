<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Member Report</title>
    <style>
        body {
            font-family: DejaVu Sans, Arial, sans-serif;
            font-size: 11px;
            line-height: 1.4;
            color: #333;
        }

        .header {
            text-align: center;
            margin-bottom: 25px;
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
            margin-bottom: 20px;
            border-collapse: collapse;
        }

        .summary-table td {
            background: #f5f5f5;
            padding: 10px;
            text-align: center;
            border: 1px solid #ddd;
            font-size: 10px;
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
            color: white;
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

        .text-center { text-align: center; }
        .text-right { text-align: right; }

        .footer {
            text-align: center;
            font-size: 9px;
            color: #999;
            margin-top: 30px;
            border-top: 1px solid #ddd;
            padding-top: 10px;
        }

        .alert {
            background: #fff3cd;
            color: #856404;
            padding: 8px;
            margin-bottom: 15px;
            text-align: center;
            border: 1px solid #ffeeba;
        }
    </style>
</head>
<body>

<div class="header">
    <h1>BANDY GYM</h1>
    <h2>Member Report</h2>
    <p>Generated: {{ now()->format('d/m/Y H:i') }}</p>

    @if(!empty($filters['status']) && $filters['status'] !== 'all')
        <p>Status: {{ ucfirst($filters['status']) }}</p>
    @endif

    @if(!empty($filters['start_date']))
        <p>
            Periode:
            {{ \Carbon\Carbon::parse($filters['start_date'])->format('d/m/Y') }}
            -
            {{ !empty($filters['end_date'])
                ? \Carbon\Carbon::parse($filters['end_date'])->format('d/m/Y')
                : now()->format('d/m/Y') }}
        </p>
    @endif
</div>

{{-- SUMMARY --}}
<table class="summary-table">
    <tr>
        <td>
            <div class="summary-label">Total</div>
            <div class="summary-value">{{ number_format($stats['total'] ?? 0) }}</div>
        </td>
        <td>
            <div class="summary-label">Aktif</div>
            <div class="summary-value">{{ number_format($stats['active'] ?? 0) }}</div>
        </td>
        <td>
            <div class="summary-label">Expired</div>
            <div class="summary-value">{{ number_format($stats['expired'] ?? 0) }}</div>
        </td>
        <td>
            <div class="summary-label">Pending</div>
            <div class="summary-value">{{ number_format($stats['pending'] ?? 0) }}</div>
        </td>
        <td>
            <div class="summary-label">New</div>
            <div class="summary-value">{{ number_format($stats['new_members'] ?? 0) }}</div>
        </td>
        <td>
            <div class="summary-label">Retention</div>
            <div class="summary-value">{{ $stats['retention_rate'] ?? 0 }}%</div>
        </td>
    </tr>
</table>

@if(($stats['expiring_soon'] ?? 0) > 0)
    <div class="alert">
        {{ $stats['expiring_soon'] }} member akan expired dalam 7 hari ke depan
    </div>
@endif

{{-- TABLE --}}
<table>
    <thead>
    <tr>
        <th>Code</th>
        <th>Nama</th>
        <th>Email</th>
        <th>Paket</th>
        <th>Status</th>
        <th>Join</th>
        <th>Expiry</th>
        <th>Sisa</th>
    </tr>
    </thead>
    <tbody>
    @forelse($members as $member)
        <tr>
            <td>{{ $member->member_code }}</td>
            <td>{{ $member->name }}</td>
            <td>{{ $member->email }}</td>
            <td>{{ $member->membershipPlan->name ?? '-' }}</td>
            <td class="text-center">{{ ucfirst($member->status) }}</td>

            {{-- JOIN DATE SAFE --}}
            <td>
                {{ $member->join_date
                    ? \Carbon\Carbon::parse($member->join_date)->format('d/m/Y')
                    : '-' }}
            </td>

            {{-- EXPIRY SAFE --}}
            <td>
                {{ $member->membership_expiry
                    ? \Carbon\Carbon::parse($member->membership_expiry)->format('d/m/Y')
                    : '-' }}
            </td>

            {{-- SISA HARI SAFE --}}
            <td class="text-center">
                @if($member->membership_expiry)
                    @php
                        $days = now()->diffInDays($member->membership_expiry, false);
                    @endphp

                    @if($days > 0)
                        {{ $days }} hari
                    @elseif($days === 0)
                        Hari ini
                    @else
                        Expired
                    @endif
                @else
                    -
                @endif
            </td>
        </tr>
    @empty
        <tr>
            <td colspan="8" class="text-center">Tidak ada data</td>
        </tr>
    @endforelse
    </tbody>
</table>

{{-- PLAN BREAKDOWN --}}
@if(!empty($stats['by_plan']))
    <br>
    <table class="summary-table">
        <tr>
            <td colspan="2"><strong>Member by Plan</strong></td>
        </tr>
        @foreach($stats['by_plan'] as $plan)
            <tr>
                <td>{{ $plan['plan'] ?? '-' }}</td>
                <td class="text-right">{{ $plan['count'] ?? 0 }}</td>
            </tr>
        @endforeach
    </table>
@endif

<div class="footer">
    © {{ date('Y') }} Bandy Gym - Generated automatically by system
</div>

</body>
</html>