<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>Revenue Report</title>

<style>
body {
    font-family: DejaVu Sans, sans-serif;
    font-size: 11px;
    color: #2c3e50;
    margin: 0;
}

/* HEADER */
.header-table {
    width: 100%;
    margin-bottom: 25px;
}

.company-name {
    font-size: 20px;
    font-weight: bold;
    color: #1a1a1a;
}

.report-title {
    font-size: 14px;
    margin-top: 4px;
    color: #555;
}

.meta {
    text-align: right;
    font-size: 10px;
    color: #666;
}

/* SECTION TITLE */
.section-title {
    font-size: 13px;
    font-weight: bold;
    margin: 25px 0 10px 0;
    border-bottom: 1px solid #ccc;
    padding-bottom: 5px;
}

/* SUMMARY */
.summary-table {
    width: 100%;
    margin-bottom: 20px;
}

.summary-table td {
    width: 25%;
    padding: 8px;
}

.summary-box {
    border: 1px solid #ddd;
    padding: 10px;
    text-align: center;
}

.summary-label {
    font-size: 9px;
    text-transform: uppercase;
    color: #777;
    margin-bottom: 4px;
}

.summary-value {
    font-size: 14px;
    font-weight: bold;
}

/* TABLE */
table.data-table {
    width: 100%;
    border-collapse: collapse;
}

.data-table th {
    background: #f2f2f2;
    border: 1px solid #ddd;
    padding: 6px;
    font-size: 10px;
    text-align: left;
}

.data-table td {
    border: 1px solid #eee;
    padding: 6px;
    font-size: 10px;
}

.data-table tr:nth-child(even) {
    background: #fafafa;
}

.text-right { text-align: right; }
.text-center { text-align: center; }

.total-row td {
    font-weight: bold;
    background: #f4f6f8;
}

/* FOOTER */
.footer {
    margin-top: 40px;
    font-size: 9px;
    text-align: center;
    color: #999;
    border-top: 1px solid #ddd;
    padding-top: 10px;
}
</style>
</head>

<body>

<!-- HEADER -->
<table class="header-table">
<tr>
    <td>
        <div class="company-name">BANDY GYM</div>
        <div class="report-title">Revenue Report</div>
    </td>
    <td class="meta">
        Period: {{ $startDate }} - {{ $endDate }}<br>
        Generated: {{ now()->format('d/m/Y H:i') }}
    </td>
</tr>
</table>

<!-- SUMMARY -->
<div class="section-title">Summary</div>

<table class="summary-table">
<tr>
    <td>
        <div class="summary-box">
            <div class="summary-label">Total Revenue</div>
            <div class="summary-value">
                {{ $stats['formatted']['total_revenue'] }}
            </div>
        </div>
    </td>
    <td>
        <div class="summary-box">
            <div class="summary-label">Transactions</div>
            <div class="summary-value">
                {{ $stats['total_transactions'] }}
            </div>
        </div>
    </td>
    <td>
        <div class="summary-box">
            <div class="summary-label">Average</div>
            <div class="summary-value">
                {{ $stats['formatted']['average_transaction'] }}
            </div>
        </div>
    </td>
    <td>
        <div class="summary-box">
            <div class="summary-label">Growth</div>
            <div class="summary-value">
                {{ $stats['growth'] }}%
            </div>
        </div>
    </td>
</tr>
</table>

<!-- TRANSACTION TABLE -->
<div class="section-title">Transaction Details</div>

<table class="data-table">
<thead>
<tr>
    <th>Date</th>
    <th>Invoice</th>
    <th>Customer</th>
    <th>Type</th>
    <th>Method</th>
    <th>Status</th>
    <th class="text-right">Amount</th>
</tr>
</thead>
<tbody>
@foreach($transactions as $tx)
<tr>
    <td>{{ date('d/m/Y', strtotime($tx->created_at)) }}</td>
    <td>{{ $tx->transaction_code }}</td>
    <td>{{ $tx->member->name ?? $tx->dailyVisitor->visitor_name ?? 'Guest' }}</td>
    <td>{{ ucfirst(str_replace('_',' ',$tx->type)) }}</td>
    <td>{{ ucfirst($tx->payment_method ?? 'Cash') }}</td>
    <td class="text-center">{{ ucfirst($tx->status) }}</td>
    <td class="text-right">
        Rp {{ number_format($tx->total_amount,0,',','.') }}
    </td>
</tr>
@endforeach
</tbody>

<tfoot>
<tr class="total-row">
    <td colspan="6" class="text-right">TOTAL</td>
    <td class="text-right">
        Rp {{ number_format($transactions->sum('total_amount'),0,',','.') }}
    </td>
</tr>
</tfoot>
</table>

<div class="footer">
© {{ date('Y') }} Bandy Gym — Confidential Financial Report
</div>

</body>
</html>
