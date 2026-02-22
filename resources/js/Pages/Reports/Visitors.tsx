import { Badge } from '@/components/ui/badge';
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
    Calendar,
    Clock,
    DollarSign,
    Download,
    FileText,
    Filter,
    Printer,
    RefreshCw,
    Search,
    Users,
} from 'lucide-react';
import { useState } from 'react';
import {
    Bar,
    BarChart,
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

export default function VisitorsReport({
    stats,
    chartData,
    peakHoursData,
    visitors,
    visitorTypes,
    filters,
    presets,
}) {
    const [dateRange, setDateRange] = useState({
        start: filters.start_date || '',
        end: filters.end_date || '',
    });
    const [type, setType] = useState(filters.type || 'all');
    const [paymentMethod, setPaymentMethod] = useState(
        filters.payment_method || 'all',
    );
    const [search, setSearch] = useState(filters.search || '');

    const applyFilter = () => {
        router.get(
            '/reports/visitors',
            {
                start_date: dateRange.start,
                end_date: dateRange.end,
                type: type !== 'all' ? type : null,
                payment_method: paymentMethod !== 'all' ? paymentMethod : null,
                search: search || null,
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
        setDateRange({ start: '', end: '' });
        setType('all');
        setPaymentMethod('all');
        setSearch('');
    };

    const handleSearch = (e) => {
        e.preventDefault();
        applyFilter();
    };

    const buildParams = () => ({
        start_date: dateRange.start || undefined,
        end_date: dateRange.end || undefined,
        type: type !== 'all' ? type : undefined,
        payment_method: paymentMethod !== 'all' ? paymentMethod : undefined,
        search: search || undefined,
    });

    const exportExcel = () => {
        window.location.href = route(
            'reports.visitors.export.excel',
            buildParams(),
        );
    };

    const exportPDF = () => {
        window.location.href = route(
            'reports.visitors.export.pdf',
            buildParams(),
        );
    };

    const handlePrint = () => {
        window.print();
    };

    // Data untuk pie chart by type
    const pieData =
        stats.by_type?.map((item) => ({
            name: item.type,
            value: item.count,
        })) || [];

    return (
        <AppLayout>
            <Head title="Visitor Report" />

            <div className="space-y-6 p-4 md:p-6">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold md:text-3xl">
                            Visitor Report
                        </h1>
                        <p className="text-gray-600">
                            Laporan pengunjung harian non-member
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
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div>
                                    <Label>Visitor Type</Label>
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
                                            {visitorTypes.map((vt) => (
                                                <SelectItem
                                                    key={vt.value}
                                                    value={vt.value}
                                                >
                                                    {vt.label}
                                                </SelectItem>
                                            ))}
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
                                            <SelectItem value="qris">
                                                QRIS
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            {/* Search */}
                            <form onSubmit={handleSearch}>
                                <div className="flex gap-2">
                                    <div className="flex-1">
                                        <Input
                                            placeholder="Search by visitor name..."
                                            value={search}
                                            onChange={(e) =>
                                                setSearch(e.target.value)
                                            }
                                        />
                                    </div>
                                    <Button type="submit">
                                        <Search className="h-4 w-4" />
                                    </Button>
                                </div>
                            </form>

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
                                        Total Visitors
                                    </p>
                                    <p className="text-2xl font-bold">
                                        {stats.formatted?.total_visitors}
                                    </p>
                                    <p className="mt-1 text-xs text-gray-500">
                                        Avg: {stats.formatted?.avg_per_day}/day
                                    </p>
                                </div>
                                <div className="rounded-full bg-blue-100 p-3">
                                    <Users className="h-6 w-6 text-blue-600" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">
                                        Total Revenue
                                    </p>
                                    <p className="text-2xl font-bold">
                                        {stats.total_revenue_formatted}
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
                                        Peak Day
                                    </p>
                                    <p className="text-lg font-bold">
                                        {stats.peak_day?.count || 0} visitors
                                    </p>
                                    <p className="mt-1 text-xs text-gray-500">
                                        {stats.peak_day?.formatted_date || '-'}
                                    </p>
                                </div>
                                <div className="rounded-full bg-purple-100 p-3">
                                    <Calendar className="h-6 w-6 text-purple-600" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">
                                        Peak Hour
                                    </p>
                                    <p className="text-lg font-bold">
                                        {stats.peak_hour?.count || 0} visitors
                                    </p>
                                    <p className="mt-1 text-xs text-gray-500">
                                        {stats.peak_hour?.hour || '-'}
                                    </p>
                                </div>
                                <div className="rounded-full bg-orange-100 p-3">
                                    <Clock className="h-6 w-6 text-orange-600" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Charts */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    {/* Visitor Trend Chart */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Visitor Trend</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="h-80">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={chartData}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="date" />
                                        <YAxis />
                                        <Tooltip />
                                        <Legend />
                                        <Line
                                            type="monotone"
                                            dataKey="visitors"
                                            stroke="#8884d8"
                                            name="Visitors"
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Peak Hours Chart */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Peak Hours Distribution</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="h-80">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={peakHoursData}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis
                                            dataKey="hour"
                                            angle={-45}
                                            textAnchor="end"
                                            height={80}
                                        />
                                        <YAxis />
                                        <Tooltip />
                                        <Legend />
                                        <Bar
                                            dataKey="count"
                                            fill="#82ca9d"
                                            name="Visitors"
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Visitor by Type Chart */}
                    <Card className="lg:col-span-2">
                        <CardHeader>
                            <CardTitle>Visitor by Type</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                                <div className="h-64">
                                    <ResponsiveContainer
                                        width="100%"
                                        height="100%"
                                    >
                                        <PieChart>
                                            <Pie
                                                data={pieData}
                                                cx="50%"
                                                cy="50%"
                                                labelLine={false}
                                                label={({ name, percent }) =>
                                                    `${name}: ${(percent * 100).toFixed(0)}%`
                                                }
                                                outerRadius={80}
                                                fill="#8884d8"
                                                dataKey="value"
                                            >
                                                {pieData.map((entry, index) => (
                                                    <Cell
                                                        key={`cell-${index}`}
                                                        fill={
                                                            COLORS[
                                                                index %
                                                                    COLORS.length
                                                            ]
                                                        }
                                                    />
                                                ))}
                                            </Pie>
                                            <Tooltip />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                                <div className="space-y-3">
                                    {stats.by_type?.map((item, index) => (
                                        <div
                                            key={item.type}
                                            className="flex items-center justify-between border-b pb-2"
                                        >
                                            <div className="flex items-center gap-2">
                                                <div
                                                    className="h-3 w-3 rounded-full"
                                                    style={{
                                                        backgroundColor:
                                                            COLORS[
                                                                index %
                                                                    COLORS.length
                                                            ],
                                                    }}
                                                />
                                                <span className="font-medium capitalize">
                                                    {item.type}
                                                </span>
                                            </div>
                                            <div className="text-right">
                                                <span className="font-bold">
                                                    {item.count}
                                                </span>
                                                <span className="ml-2 text-sm text-gray-500">
                                                    ({item.percentage}%)
                                                </span>
                                                <div className="text-xs text-gray-500">
                                                    {item.revenue_formatted ||
                                                        'Rp 0'}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Visitors Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Visitor List</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Date & Time</TableHead>
                                        <TableHead>Name</TableHead>
                                        <TableHead>Type</TableHead>
                                        <TableHead>Payment</TableHead>
                                        <TableHead>Receipt</TableHead>
                                        <TableHead>Staff</TableHead>
                                        <TableHead className="text-right">
                                            Amount
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {visitors.data.length > 0 ? (
                                        visitors.data.map((visitor) => (
                                            <TableRow key={visitor.id}>
                                                <TableCell className="whitespace-nowrap">
                                                    {visitor.datetime}
                                                </TableCell>
                                                <TableCell className="font-medium">
                                                    {visitor.name}
                                                </TableCell>
                                                <TableCell>
                                                    <Badge
                                                        variant="outline"
                                                        className="capitalize"
                                                    >
                                                        {visitor.type_label}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    {visitor.payment_method}
                                                </TableCell>
                                                <TableCell className="font-mono text-sm">
                                                    {visitor.receipt}
                                                </TableCell>
                                                <TableCell>
                                                    {visitor.staff}
                                                </TableCell>
                                                <TableCell className="text-right font-semibold whitespace-nowrap">
                                                    {visitor.price_formatted}
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell
                                                colSpan={7}
                                                className="py-8 text-center text-gray-500"
                                            >
                                                No visitors found for selected
                                                period
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>

                        {/* Pagination */}
                        {visitors.links && visitors.links.length > 3 && (
                            <div className="mt-4 flex flex-wrap justify-center gap-1">
                                {visitors.links.map((link, i) => (
                                    <Button
                                        key={i}
                                        variant={
                                            link.active ? 'default' : 'outline'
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
