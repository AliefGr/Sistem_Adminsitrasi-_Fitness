import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import MemberLayout from '@/layouts/MemberLayout';
import { Head, router } from '@inertiajs/react';
import {
    Activity,
    Calendar,
    CalendarCheck,
    Clock,
    Filter,
    RefreshCw,
    TrendingUp,
} from 'lucide-react';
import { useState } from 'react';
import {
    Bar,
    BarChart,
    CartesianGrid,
    Legend,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';

export default function MemberCheckins({
    member,
    checkins,
    summary,
    chartData,
    filters,
    filterOptions,
}) {
    const [selectedYear, setSelectedYear] = useState(
        filters.year?.toString() || new Date().getFullYear().toString(),
    );
    const [selectedMonth, setSelectedMonth] = useState(filters.month || 'all');

    const applyFilter = () => {
        router.get(
            '/member/checkins',
            {
                year: selectedYear,
                month: selectedMonth !== 'all' ? selectedMonth : null,
            },
            {
                preserveState: true,
                preserveScroll: true,
            },
        );
    };

    const resetFilter = () => {
        setSelectedYear(new Date().getFullYear().toString());
        setSelectedMonth('all');

        router.get(
            '/member/checkins',
            {},
            {
                preserveState: true,
                preserveScroll: true,
            },
        );
    };

    const getStatusBadge = (status) => {
        if (status === 'completed') {
            return (
                <Badge className="bg-green-100 text-green-800">Completed</Badge>
            );
        } else {
            return (
                <Badge className="bg-yellow-100 text-yellow-800">Active</Badge>
            );
        }
    };

    const getDayColor = (day) => {
        const colors = {
            Senin: 'text-blue-600',
            Selasa: 'text-green-600',
            Rabu: 'text-purple-600',
            Kamis: 'text-orange-600',
            Jumat: 'text-red-600',
            Sabtu: 'text-indigo-600',
            Minggu: 'text-pink-600',
        };
        return colors[day] || 'text-gray-600';
    };

    return (
        <AppLayout title="Check-in History" member={member}>
            <Head title="Check-in History" />

            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">Check-in History</h1>
                        <p className="text-gray-600 dark:text-gray-400">
                            Track your gym attendance and statistics
                        </p>
                    </div>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">
                                        Total Check-ins
                                    </p>
                                    <p className="text-2xl font-bold">
                                        {summary.total_checkins}
                                    </p>
                                </div>
                                <div className="rounded-full bg-blue-100 p-3 dark:bg-blue-900">
                                    <CalendarCheck className="h-6 w-6 text-blue-600 dark:text-blue-300" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">
                                        This Month
                                    </p>
                                    <p className="text-2xl font-bold">
                                        {summary.checkins_this_month}
                                    </p>
                                </div>
                                <div className="rounded-full bg-green-100 p-3 dark:bg-green-900">
                                    <Activity className="h-6 w-6 text-green-600 dark:text-green-300" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">
                                        Total Hours
                                    </p>
                                    <p className="text-2xl font-bold">
                                        {summary.total_hours_formatted}
                                    </p>
                                </div>
                                <div className="rounded-full bg-purple-100 p-3 dark:bg-purple-900">
                                    <Clock className="h-6 w-6 text-purple-600 dark:text-purple-300" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">
                                        Avg Duration
                                    </p>
                                    <p className="text-2xl font-bold">
                                        {summary.avg_duration}
                                    </p>
                                </div>
                                <div className="rounded-full bg-orange-100 p-3 dark:bg-orange-900">
                                    <TrendingUp className="h-6 w-6 text-orange-600 dark:text-orange-300" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Last Check-in Card */}
                <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20">
                    <CardContent className="p-6">
                        <div className="flex items-center gap-4">
                            <div className="rounded-full bg-blue-500 p-3">
                                <Calendar className="h-6 w-6 text-white" />
                            </div>
                            <div>
                                <p className="text-sm text-blue-600 dark:text-blue-400">
                                    Last Check-in
                                </p>
                                <p className="text-lg font-semibold">
                                    {summary.last_checkin || 'No check-in yet'}
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Chart Section */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <TrendingUp className="h-5 w-5" />
                            Attendance Trend (Last 6 Months)
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={chartData}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="month" />
                                    <YAxis allowDecimals={false} />
                                    <Tooltip />
                                    <Legend />
                                    <Bar
                                        dataKey="count"
                                        fill="#8884d8"
                                        name="Check-ins"
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>

                {/* Filter Section */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <Filter className="h-5 w-5" />
                            Filter Check-ins
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                            <div>
                                <label className="text-sm font-medium">
                                    Year
                                </label>
                                <Select
                                    value={selectedYear}
                                    onValueChange={setSelectedYear}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select year" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {filterOptions.years.map((year) => (
                                            <SelectItem
                                                key={year}
                                                value={year.toString()}
                                            >
                                                {year}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div>
                                <label className="text-sm font-medium">
                                    Month
                                </label>
                                <Select
                                    value={selectedMonth}
                                    onValueChange={setSelectedMonth}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select month" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {filterOptions.months.map((month) => (
                                            <SelectItem
                                                key={month.value}
                                                value={month.value.toString()}
                                            >
                                                {month.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="flex items-end gap-2">
                                <Button
                                    onClick={applyFilter}
                                    className="flex-1"
                                >
                                    <Filter className="mr-2 h-4 w-4" />
                                    Apply
                                </Button>
                                <Button variant="outline" onClick={resetFilter}>
                                    <RefreshCw className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Check-ins Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Check-in List</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Day</TableHead>
                                        <TableHead>Check-in</TableHead>
                                        <TableHead>Check-out</TableHead>
                                        <TableHead>Duration</TableHead>
                                        <TableHead>Status</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {checkins.length > 0 ? (
                                        checkins.map((checkin) => (
                                            <TableRow key={checkin.id}>
                                                <TableCell className="font-medium">
                                                    {checkin.date}
                                                </TableCell>
                                                <TableCell
                                                    className={getDayColor(
                                                        checkin.day,
                                                    )}
                                                >
                                                    {checkin.day}
                                                </TableCell>
                                                <TableCell>
                                                    {checkin.check_in_time}
                                                </TableCell>
                                                <TableCell>
                                                    {checkin.check_out_time ||
                                                        '-'}
                                                </TableCell>
                                                <TableCell>
                                                    {checkin.duration || '-'}
                                                </TableCell>
                                                <TableCell>
                                                    {getStatusBadge(
                                                        checkin.status,
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell
                                                colSpan={6}
                                                className="py-8 text-center text-gray-500"
                                            >
                                                No check-in records found
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
