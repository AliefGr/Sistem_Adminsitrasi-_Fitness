// resources/js/Pages/Reports/Revenue.tsx
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { Head, router } from '@inertiajs/react';
import {
    DollarSign,
    Download,
    FileText,
    Filter,
    Printer,
    Receipt,
    RefreshCw,
    TrendingUp,
    Users,
} from 'lucide-react';
import { useState } from 'react';
import {
    CartesianGrid,
    Cell,
    Legend,
    Line,
    LineChart,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import { route } from 'ziggy-js';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

// Di bagian bawah file, sebelum export default

<style>{`
    @media print {
        .no-print {
            display: none !important;
        }
        body {
            background: white;
            font-size: 12px;
        }
        .print-only {
            display: block !important;
        }
        .print-header {
            text-align: center;
            margin-bottom: 20px;
            border-bottom: 2px solid #000;
            padding-bottom: 10px;
        }
    }
`}</style>;

export default function RevenueReport({
    stats,
    chartData,
    transactions,
    filters,
    presets,
}) {
    const [dateRange, setDateRange] = useState({
        start: filters.start_date,
        end: filters.end_date,
    });
    const [type, setType] = useState(filters.type || 'all');
    const [paymentMethod, setPaymentMethod] = useState(
        filters.payment_method || 'all',
    );
    const [status, setStatus] = useState(filters.status || 'completed');

    const applyFilter = () => {
        router.get(
            '/reports/revenue',
            {
                start_date: dateRange.start,
                end_date: dateRange.end,
                type: type !== 'all' ? type : null,
                payment_method: paymentMethod !== 'all' ? paymentMethod : null,
                status: status,
            },
            {
                preserveState: true,
                preserveScroll: true,
            },
        );
    };

    const setPreset = (days) => {
        const end = new Date();
        const start = new Date();
        start.setDate(start.getDate() - days + 1);

        setDateRange({
            start: start.toISOString().split('T')[0],
            end: end.toISOString().split('T')[0],
        });
    };

    const resetFilter = () => {
        const end = new Date();
        const start = new Date();
        start.setDate(start.getDate() - 29);

        setDateRange({
            start: start.toISOString().split('T')[0],
            end: end.toISOString().split('T')[0],
        });

        setType('all');
        setPaymentMethod('all');
        setStatus('completed');
    };

    const formatCurrency = (value) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(value);
    };

    // Di dalam component RevenueReport, tambahkan:
    const buildParams = () => ({
        start_date: dateRange.start,
        end_date: dateRange.end,
        type: type !== 'all' ? type : '',
        payment_method: paymentMethod !== 'all' ? paymentMethod : '',
        status: status,
    });

    const exportExcel = () => {
        window.open(route('reports.export.excel', buildParams()), '_blank');
    };

    const exportPDF = () => {
        window.open(route('reports.export.pdf', buildParams()), '_blank');
    };

    const handlePrint = () => {
        window.print();
    };

    return (
        <AppLayout>
            <Head title="Revenue Report" />

            <div className="space-y-6 p-4 md:p-6">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold md:text-3xl">
                            Revenue Report
                        </h1>
                        <p className="text-gray-600">
                            Laporan pendapatan dan transaksi
                        </p>
                    </div>
                    <div className="mt-4 flex gap-2 md:mt-0">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={exportExcel}
                        >
                            <Download className="mr-2 h-4 w-4" />
                            Excel
                        </Button>
                        <Button variant="outline" size="sm" onClick={exportPDF}>
                            <FileText className="mr-2 h-4 w-4" />
                            PDF
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={handlePrint}
                        >
                            <Printer className="mr-2 h-4 w-4" />
                            Print
                        </Button>
                    </div>
                </div>

                {/* Filter Section */}
                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <Filter className="h-5 w-5" />
                            Filter
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {/* Preset Buttons */}
                            <div className="flex flex-wrap gap-2">
                                {presets.map((preset) => (
                                    <Button
                                        key={preset.days}
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setPreset(preset.days)}
                                    >
                                        {preset.label}
                                    </Button>
                                ))}
                            </div>

                            {/* Date Range */}
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div>
                                    <Label>Start Date</Label>
                                    <Input
                                        type="date"
                                        value={dateRange.start}
                                        onChange={(e) =>
                                            setDateRange({
                                                ...dateRange,
                                                start: e.target.value,
                                            })
                                        }
                                    />
                                </div>
                                <div>
                                    <Label>End Date</Label>
                                    <Input
                                        type="date"
                                        value={dateRange.end}
                                        onChange={(e) =>
                                            setDateRange({
                                                ...dateRange,
                                                end: e.target.value,
                                            })
                                        }
                                    />
                                </div>
                            </div>

                            {/* Additional Filters */}
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                <div>
                                    <Label>Transaction Type</Label>
                                    <Select
                                        value={type}
                                        onValueChange={setType}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="All Types" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">
                                                All Types
                                            </SelectItem>
                                            <SelectItem value="member_registration">
                                                Registrasi
                                            </SelectItem>
                                            <SelectItem value="member_renewal">
                                                Perpanjangan
                                            </SelectItem>
                                            <SelectItem value="daily_visitor">
                                                Visitor
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <Label>Payment Method</Label>
                                    <Select
                                        value={paymentMethod}
                                        onValueChange={setPaymentMethod}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="All Methods" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">
                                                All Methods
                                            </SelectItem>
                                            <SelectItem value="cash">
                                                Cash
                                            </SelectItem>
                                            <SelectItem value="midtrans">
                                                Online
                                            </SelectItem>
                                            <SelectItem value="transfer">
                                                Transfer
                                            </SelectItem>
                                            <SelectItem value="qris">
                                                QRIS
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <Label>Status</Label>
                                    <Select
                                        value={status}
                                        onValueChange={setStatus}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Status" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="completed">
                                                Completed
                                            </SelectItem>
                                            <SelectItem value="pending">
                                                Pending
                                            </SelectItem>
                                            <SelectItem value="failed">
                                                Failed
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex justify-end gap-2">
                                <Button variant="outline" onClick={resetFilter}>
                                    <RefreshCw className="mr-2 h-4 w-4" />
                                    Reset
                                </Button>
                                <Button onClick={applyFilter}>
                                    <Filter className="mr-2 h-4 w-4" />
                                    Apply Filter
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">
                                        Total Revenue
                                    </p>
                                    <p className="text-2xl font-bold">
                                        {stats.formatted.total_revenue}
                                    </p>
                                    <p className="mt-1 text-xs text-green-600">
                                        ↑ {stats.growth}% from previous period
                                    </p>
                                </div>
                                <div className="rounded-full bg-green-100 p-3">
                                    <DollarSign className="h-6 w-6 text-green-600" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">
                                        Transactions
                                    </p>
                                    <p className="text-2xl font-bold">
                                        {stats.total_transactions}
                                    </p>
                                    <p className="mt-1 text-xs text-gray-500">
                                        Avg:{' '}
                                        {stats.formatted.average_transaction}
                                    </p>
                                </div>
                                <div className="rounded-full bg-blue-100 p-3">
                                    <Receipt className="h-6 w-6 text-blue-600" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">
                                        Registration
                                    </p>
                                    <p className="text-2xl font-bold">
                                        {stats.formatted.registration}
                                    </p>
                                    <p className="mt-1 text-xs text-gray-500">
                                        {stats.by_type.registration > 0
                                            ? (
                                                  (stats.by_type.registration /
                                                      stats.total_revenue) *
                                                  100
                                              ).toFixed(1)
                                            : 0}
                                        % of total
                                    </p>
                                </div>
                                <div className="rounded-full bg-purple-100 p-3">
                                    <Users className="h-6 w-6 text-purple-600" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">
                                        Renewal
                                    </p>
                                    <p className="text-2xl font-bold">
                                        {stats.formatted.renewal}
                                    </p>
                                    <p className="mt-1 text-xs text-gray-500">
                                        {stats.by_type.renewal > 0
                                            ? (
                                                  (stats.by_type.renewal /
                                                      stats.total_revenue) *
                                                  100
                                              ).toFixed(1)
                                            : 0}
                                        % of total
                                    </p>
                                </div>
                                <div className="rounded-full bg-orange-100 p-3">
                                    <TrendingUp className="h-6 w-6 text-orange-600" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Charts */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    {/* Revenue Trend Chart */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Revenue Trend</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="h-80">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={chartData}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="date" />
                                        <YAxis />
                                        <Tooltip
                                            formatter={(value) =>
                                                formatCurrency(value)
                                            }
                                        />
                                        <Legend />
                                        <Line
                                            type="monotone"
                                            dataKey="revenue"
                                            stroke="#8884d8"
                                            activeDot={{ r: 8 }}
                                            name="Revenue"
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Payment Methods Chart */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Payment Methods</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="h-80">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={stats.by_payment_method}
                                            cx="50%"
                                            cy="50%"
                                            labelLine={false}
                                            label={({ method, percent }) =>
                                                `${method}: ${(percent * 100).toFixed(0)}%`
                                            }
                                            outerRadius={80}
                                            fill="#8884d8"
                                            dataKey="total"
                                            nameKey="method"
                                        >
                                            {stats.by_payment_method.map(
                                                (entry, index) => (
                                                    <Cell
                                                        key={`cell-${index}`}
                                                        fill={
                                                            COLORS[
                                                                index %
                                                                    COLORS.length
                                                            ]
                                                        }
                                                    />
                                                ),
                                            )}
                                        </Pie>
                                        <Tooltip
                                            formatter={(value) =>
                                                formatCurrency(value)
                                            }
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Transactions Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Transaction Details</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Invoice</TableHead>
                                        <TableHead>Customer</TableHead>
                                        <TableHead>Type</TableHead>
                                        <TableHead>Payment</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">
                                            Amount
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {transactions.data.length > 0 ? (
                                        transactions.data.map((tx) => (
                                            <TableRow key={tx.id}>
                                                <TableCell className="whitespace-nowrap">
                                                    {tx.date}
                                                </TableCell>
                                                <TableCell className="font-mono text-sm">
                                                    {tx.invoice}
                                                </TableCell>
                                                <TableCell>
                                                    {tx.customer}
                                                </TableCell>
                                                <TableCell>{tx.type}</TableCell>
                                                <TableCell>
                                                    {tx.payment_method}
                                                </TableCell>
                                                <TableCell>
                                                    <span
                                                        className={`rounded-full px-2 py-1 text-xs ${
                                                            tx.status ===
                                                            'completed'
                                                                ? 'bg-green-100 text-green-800'
                                                                : tx.status ===
                                                                    'pending'
                                                                  ? 'bg-yellow-100 text-yellow-800'
                                                                  : 'bg-red-100 text-red-800'
                                                        }`}
                                                    >
                                                        {tx.status}
                                                    </span>
                                                </TableCell>
                                                <TableCell className="text-right font-semibold whitespace-nowrap">
                                                    {tx.amount_formatted}
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell
                                                colSpan={7}
                                                className="py-8 text-center text-gray-500"
                                            >
                                                No transactions found for
                                                selected period
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>

                        {/* Pagination */}
                        {transactions.links &&
                            transactions.links.length > 3 && (
                                <div className="mt-4 flex flex-wrap justify-center gap-1">
                                    {transactions.links.map((link, i) => (
                                        <Button
                                            key={i}
                                            variant={
                                                link.active
                                                    ? 'default'
                                                    : 'outline'
                                            }
                                            size="sm"
                                            onClick={() =>
                                                link.url && router.get(link.url)
                                            }
                                            disabled={!link.url}
                                            className={
                                                !link.url
                                                    ? 'cursor-not-allowed opacity-50'
                                                    : ''
                                            }
                                            dangerouslySetInnerHTML={{
                                                __html: link.label,
                                            }}
                                        />
                                    ))}
                                </div>
                            )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
