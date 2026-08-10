// resources/js/Pages/Reports/Renewals.tsx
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
    Crown,
    DollarSign,
    Download,
    FileText,
    Filter,
    Printer,
    RefreshCw,
    Search,
    TrendingUp,
    Users,
} from 'lucide-react';
import { useState } from 'react';
import {
    Bar,
    BarChart,
    CartesianGrid,
    Legend,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import { route } from 'ziggy-js';

export default function RenewalsReport({
    stats,
    popularPlansData,
    renewals,
    plans,
    filters,
    presets,
}) {
    const [dateRange, setDateRange] = useState({
        start: filters.start_date || '',
        end: filters.end_date || '',
    });
    const [planId, setPlanId] = useState(filters.plan_id || 'all');
    const [status, setStatus] = useState(filters.status || 'all');
    const [search, setSearch] = useState(filters.search || '');

    const applyFilter = () => {
        router.get(
            '/reports/renewals',
            {
                start_date: dateRange.start,
                end_date: dateRange.end,
                plan_id: planId !== 'all' ? planId : null,
                status: status !== 'all' ? status : null,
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
        setPlanId('all');
        setStatus('all');
        setSearch('');
    };

    const handleSearch = (e) => {
        e.preventDefault();
        applyFilter();
    };

    const exportExcel = () => {
        const params = {
            start_date: dateRange.start ?? '',
            end_date: dateRange.end ?? '',
            plan_id: planId !== 'all' ? planId : '',
            status: status !== 'all' ? status : '',
            search: search ?? '',
        };

        window.open(route('reports.renewals.export.excel', params), '_blank');
    };

    const exportPDF = () => {
        const params = {
            start_date: dateRange.start ?? '',
            end_date: dateRange.end ?? '',
            plan_id: planId !== 'all' ? planId : '',
            status: status !== 'all' ? status : '',
            search: search ?? '',
        };

        window.open(route('reports.renewals.export.pdf', params), '_blank');
    };

    const handlePrint = () => {
        window.print();
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'completed':
                return (
                    <Badge className="bg-green-100 text-green-800">
                        Completed
                    </Badge>
                );
            case 'pending':
                return (
                    <Badge className="bg-yellow-100 text-yellow-800">
                        Pending
                    </Badge>
                );
            case 'failed':
                return (
                    <Badge className="bg-red-100 text-red-800">Failed</Badge>
                );
            default:
                return <Badge>{status}</Badge>;
        }
    };

    return (
        <AppLayout>
            <Head title="Renewal Report" />

            <div className="space-y-6 p-4 md:p-6">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold md:text-3xl">
                            Renewal Report
                        </h1>
                        <p className="text-gray-600">
                            Laporan perpanjangan membership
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
                                    <Label>Membership Plan</Label>
                                    <Select
                                        value={planId}
                                        onValueChange={setPlanId}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="All Plans" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">
                                                All Plans
                                            </SelectItem>
                                            {plans.map((plan) => (
                                                <SelectItem
                                                    key={plan.value}
                                                    value={plan.value.toString()}
                                                >
                                                    {plan.label}
                                                </SelectItem>
                                            ))}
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
                                            <SelectValue placeholder="All Status" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">
                                                All Status
                                            </SelectItem>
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
                                <div>
                                    <Label>Search</Label>
                                    <form onSubmit={handleSearch}>
                                        <div className="flex gap-2">
                                            <Input
                                                placeholder="Member name/code..."
                                                value={search}
                                                onChange={(e) =>
                                                    setSearch(e.target.value)
                                                }
                                            />
                                            <Button type="submit" size="icon">
                                                <Search className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </form>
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
                                        Total Renewals
                                    </p>
                                    <p className="text-2xl font-bold">
                                        {stats.formatted?.total_renewals}
                                    </p>
                                </div>
                                <div className="rounded-full bg-blue-100 p-3">
                                    <TrendingUp className="h-6 w-6 text-blue-600" />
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
                                        Average per Transaction
                                    </p>
                                    <p className="text-2xl font-bold">
                                        {stats.avg_transaction_formatted}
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
                                        Renewal Rate
                                    </p>
                                    <p className="text-2xl font-bold">
                                        {stats.renewal_rate}%
                                    </p>
                                </div>
                                <div className="rounded-full bg-orange-100 p-3">
                                    <Users className="h-6 w-6 text-orange-600" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Charts */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    {/* Renewal Trend Chart */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Renewal Trend</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="h-80">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={stats.by_month || []}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="month" />
                                        <YAxis yAxisId="left" />
                                        <YAxis
                                            yAxisId="right"
                                            orientation="right"
                                        />
                                        <Tooltip />
                                        <Legend />
                                        <Line
                                            yAxisId="left"
                                            type="monotone"
                                            dataKey="count"
                                            stroke="#8884d8"
                                            name="Number of Renewals"
                                        />
                                        <Line
                                            yAxisId="right"
                                            type="monotone"
                                            dataKey="revenue"
                                            stroke="#82ca9d"
                                            name="Revenue"
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Popular Plans Chart */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Popular Plans</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="h-80">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={popularPlansData}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="plan" />
                                        <YAxis />
                                        <Tooltip />
                                        <Legend />
                                        <Bar
                                            dataKey="count"
                                            fill="#8884d8"
                                            name="Number of Renewals"
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Popular Plan & Top Members */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    {/* Popular Plan Detail */}
                    {stats.popular_plan && (
                        <Card className="border-yellow-200 bg-gradient-to-r from-yellow-50 to-amber-50">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Crown className="h-5 w-5 text-yellow-600" />
                                    Most Popular Plan
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="py-4 text-center">
                                    <h3 className="text-3xl font-bold text-yellow-700">
                                        {stats.popular_plan.plan_name}
                                    </h3>
                                    <p className="mt-2 text-lg">
                                        {stats.popular_plan.count} renewals
                                    </p>
                                    <p className="text-sm text-gray-600">
                                        Revenue: Rp{' '}
                                        {Number(stats.popular_plan.revenue ?? 0).toLocaleString('id-ID')}
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* Top Members */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Users className="h-5 w-5" />
                                Top Members by Renewal
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3">
                                {stats.top_members?.map((member, index) => (
                                    <div
                                        key={member.member_id}
                                        className="flex items-center justify-between border-b pb-2"
                                    >
                                        <div className="flex items-center gap-3">
                                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-600">
                                                {index + 1}
                                            </span>
                                            <div>
                                                <p className="font-medium">
                                                    {member.member_name}
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                    {member.member_code}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-bold">
                                                {member.renewal_count}x
                                            </p>
                                            <p className="text-xs text-gray-500">
                                                Rp{' '}
                                                {Number(member.total_spent ?? 0).toLocaleString('id-ID')}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Renewals Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Renewal List</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Date & Time</TableHead>
                                        <TableHead>Member</TableHead>
                                        <TableHead>Plan</TableHead>
                                        <TableHead>Old Expiry</TableHead>
                                        <TableHead>New Expiry</TableHead>
                                        <TableHead>Payment</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">
                                            Amount
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {renewals.data.length > 0 ? (
                                        renewals.data.map((renewal) => (
                                            <TableRow key={renewal.id}>
                                                <TableCell className="whitespace-nowrap">
                                                    {renewal.datetime}
                                                </TableCell>
                                                <TableCell>
                                                    <div>
                                                        <p className="font-medium">
                                                            {
                                                                renewal.member_name
                                                            }
                                                        </p>
                                                        <p className="text-xs text-gray-500">
                                                            {
                                                                renewal.member_code
                                                            }
                                                        </p>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    {renewal.plan}
                                                </TableCell>
                                                <TableCell className="whitespace-nowrap">
                                                    {renewal.old_expiry}
                                                </TableCell>
                                                <TableCell className="font-medium whitespace-nowrap text-green-600">
                                                    {renewal.new_expiry}
                                                </TableCell>
                                                <TableCell>
                                                    {renewal.payment_method}
                                                </TableCell>
                                                <TableCell>
                                                    {getStatusBadge(
                                                        renewal.status,
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-right font-semibold whitespace-nowrap">
                                                    {renewal.amount_formatted}
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell
                                                colSpan={8}
                                                className="py-8 text-center text-gray-500"
                                            >
                                                No renewals found for selected
                                                period
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>

                        {/* Pagination */}
                        {renewals.links && renewals.links.length > 3 && (
                            <div className="mt-4 flex flex-wrap justify-center gap-1">
                                {renewals.links.map((link, i) => (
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
