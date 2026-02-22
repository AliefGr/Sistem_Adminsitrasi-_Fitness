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
    Clock,
    Download,
    FileText,
    Filter,
    Printer,
    RefreshCw,
    Search,
    TrendingUp,
    UserCheck,
    Users,
    UserX,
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

const STATUS_COLORS = {
    active: '#22c55e',
    expired: '#ef4444',
    pending: '#eab308',
    suspended: '#94a3b8',
};

const COLORS = [
    '#0088FE',
    '#00C49F',
    '#FFBB28',
    '#FF8042',
    '#8884D8',
    '#FF6B6B',
];

export default function MembersReport({
    stats,
    growthChart,
    members,
    plans,
    filters,
    presets,
}) {
    const [dateRange, setDateRange] = useState({
        start: filters.start_date || '',
        end: filters.end_date || '',
    });
    const [status, setStatus] = useState(filters.status || 'all');
    const [planId, setPlanId] = useState(filters.plan_id || 'all');
    const [search, setSearch] = useState(filters.search || '');

    const applyFilter = () => {
        router.get(
            '/reports/members',
            {
                start_date: dateRange.start,
                end_date: dateRange.end,
                status: status !== 'all' ? status : null,
                plan_id: planId !== 'all' ? planId : null,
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
        setStatus('all');
        setPlanId('all');
        setSearch('');
    };

    const handleSearch = (e) => {
        e.preventDefault();
        applyFilter();
    };

    const getStatusBadge = (status) => {
        const variants = {
            active: 'bg-green-100 text-green-800',
            expired: 'bg-red-100 text-red-800',
            pending: 'bg-yellow-100 text-yellow-800',
            suspended: 'bg-gray-100 text-gray-800',
        };
        return variants[status] || 'bg-gray-100 text-gray-800';
    };

    const getDaysRemainingColor = (days) => {
        if (days === null) return 'text-gray-500';
        if (days < 0) return 'text-red-600 font-bold';
        if (days <= 7) return 'text-orange-600 font-bold';
        if (days <= 30) return 'text-yellow-600';
        return 'text-green-600';
    };

    // Data untuk pie chart member distribution
    const memberDistribution = [
        { name: 'Active', value: stats.active, color: STATUS_COLORS.active },
        { name: 'Expired', value: stats.expired, color: STATUS_COLORS.expired },
        { name: 'Pending', value: stats.pending, color: STATUS_COLORS.pending },
    ];

    const buildParams = () => ({
        status: status !== 'all' ? status : '',
        plan_id: planId !== 'all' ? planId : '',
        search: search || '',
        start_date: dateRange.start || '',
        end_date: dateRange.end || '',
    });

    const exportExcel = () => {
        window.open(
            route('reports.members.export.excel', buildParams()),
            '_blank',
        );
    };

    const exportPDF = () => {
        window.open(
            route('reports.members.export.pdf', buildParams()),
            '_blank',
        );
    };

    return (
        <AppLayout>
            <Head title="Member Report" />

            <div className="space-y-6 p-4 md:p-6">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold md:text-3xl">
                            Member Report
                        </h1>
                        <p className="text-gray-600">
                            Laporan data dan statistik member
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
                                    <Label>Join Date From</Label>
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
                                    <Label>Join Date To</Label>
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

                            {/* Filters */}
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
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
                                            <SelectItem value="active">
                                                Active
                                            </SelectItem>
                                            <SelectItem value="expired">
                                                Expired
                                            </SelectItem>
                                            <SelectItem value="pending">
                                                Pending
                                            </SelectItem>
                                            <SelectItem value="suspended">
                                                Suspended
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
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
                            </div>

                            {/* Search */}
                            <form onSubmit={handleSearch}>
                                <div className="flex gap-2">
                                    <div className="flex-1">
                                        <Input
                                            placeholder="Search by name, code, email, phone..."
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
                                        Total Members
                                    </p>
                                    <p className="text-2xl font-bold">
                                        {stats.formatted.total}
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
                                        Active
                                    </p>
                                    <p className="text-2xl font-bold text-green-600">
                                        {stats.formatted.active}
                                    </p>
                                    <p className="mt-1 text-xs text-gray-500">
                                        {stats.retention_rate}% retention
                                    </p>
                                </div>
                                <div className="rounded-full bg-green-100 p-3">
                                    <UserCheck className="h-6 w-6 text-green-600" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">
                                        Expired
                                    </p>
                                    <p className="text-2xl font-bold text-red-600">
                                        {stats.formatted.expired}
                                    </p>
                                </div>
                                <div className="rounded-full bg-red-100 p-3">
                                    <UserX className="h-6 w-6 text-red-600" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">
                                        New Members
                                    </p>
                                    <p className="text-2xl font-bold text-purple-600">
                                        {stats.formatted.new_members}
                                    </p>
                                    <p className="mt-1 text-xs text-gray-500">
                                        In selected period
                                    </p>
                                </div>
                                <div className="rounded-full bg-purple-100 p-3">
                                    <TrendingUp className="h-6 w-6 text-purple-600" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Expiring Soon Alert */}
                {stats.expiring_soon > 0 && (
                    <Card className="border-orange-200 bg-orange-50">
                        <CardContent className="p-4">
                            <div className="flex items-center gap-3">
                                <Clock className="h-5 w-5 text-orange-600" />
                                <p className="text-orange-700">
                                    <span className="font-bold">
                                        {stats.expiring_soon} members
                                    </span>{' '}
                                    will expire in the next 7 days.
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Charts */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    {/* Member Growth Chart */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Member Growth</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="h-80">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={growthChart}>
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
                                            dataKey="new_members"
                                            stroke="#8884d8"
                                            name="New Members"
                                        />
                                        <Line
                                            yAxisId="right"
                                            type="monotone"
                                            dataKey="cumulative"
                                            stroke="#82ca9d"
                                            name="Cumulative"
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Member Distribution */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Member Status Distribution</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="h-80">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={memberDistribution}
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
                                            {memberDistribution.map(
                                                (entry, index) => (
                                                    <Cell
                                                        key={`cell-${index}`}
                                                        fill={entry.color}
                                                    />
                                                ),
                                            )}
                                        </Pie>
                                        <Tooltip />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Member by Plan Chart */}
                    <Card className="lg:col-span-2">
                        <CardHeader>
                            <CardTitle>Members by Plan</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="h-80">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={stats.by_plan}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="plan" />
                                        <YAxis />
                                        <Tooltip />
                                        <Legend />
                                        <Bar
                                            dataKey="count"
                                            fill="#8884d8"
                                            name="Members"
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Members Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Member List</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Code</TableHead>
                                        <TableHead>Name</TableHead>
                                        <TableHead>Plan</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Join Date</TableHead>
                                        <TableHead>Expiry Date</TableHead>
                                        <TableHead>Days Left</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {members.data.length > 0 ? (
                                        members.data.map((member) => (
                                            <TableRow key={member.id}>
                                                <TableCell className="font-mono text-sm">
                                                    {member.code}
                                                </TableCell>
                                                <TableCell className="font-medium">
                                                    {member.name}
                                                </TableCell>
                                                <TableCell>
                                                    {member.plan}
                                                </TableCell>
                                                <TableCell>
                                                    <Badge
                                                        className={getStatusBadge(
                                                            member.status,
                                                        )}
                                                    >
                                                        {member.status}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    {member.join_date}
                                                </TableCell>
                                                <TableCell>
                                                    {member.expiry_date || '-'}
                                                </TableCell>
                                                <TableCell>
                                                    {member.days_remaining !==
                                                        null && (
                                                        <span
                                                            className={getDaysRemainingColor(
                                                                member.days_remaining,
                                                            )}
                                                        >
                                                            {member.days_remaining >
                                                            0
                                                                ? `${member.days_remaining} hari`
                                                                : member.days_remaining ===
                                                                    0
                                                                  ? 'Hari ini'
                                                                  : 'Expired'}
                                                        </span>
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell
                                                colSpan={7}
                                                className="py-8 text-center text-gray-500"
                                            >
                                                No members found
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>

                        {/* Pagination */}
                        {members.links && members.links.length > 3 && (
                            <div className="mt-4 flex flex-wrap justify-center gap-1">
                                {members.links.map((link, i) => (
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
