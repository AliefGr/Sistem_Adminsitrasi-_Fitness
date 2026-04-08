import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import {
    Calendar,
    DollarSign,
    Download,
    RefreshCw,
    TrendingUp,
    UserPlus,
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

// Colors for charts
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

export default function Dashboard({
    stats,
    revenueChart,
    memberChart,
    paymentMethods,
    recentTransactions,
    recentMembers,
}) {
    const [dateRange, setDateRange] = useState('month');

    return (
        <AppLayout>
            <Head title="Admin Dashboard" />

            <div className="space-y-6 p-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <h1 className="text-3xl font-bold">Dashboard</h1>
                    {/* <div className="flex gap-2">
                        <Button variant="outline" size="sm">
                            <Calendar className="mr-2 h-4 w-4" />
                            Filter
                        </Button>
                        <Button variant="outline" size="sm">
                            <Download className="mr-2 h-4 w-4" />
                            Export
                        </Button>
                    </div> */}
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                    {/* Revenue Card */}
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">
                                        Total Revenue
                                    </p>
                                    <p className="text-2xl font-bold">
                                        Rp{' '}
                                        {stats?.revenue?.today?.toLocaleString?.() ??
                                            '0'}
                                    </p>
                                    <p className="mt-1 text-xs text-green-600">
                                        +{stats?.revenue?.growth ?? 0}% from
                                        last month
                                    </p>
                                </div>
                                <div className="rounded-full bg-green-100 p-3">
                                    <DollarSign className="h-6 w-6 text-green-600" />
                                </div>
                            </div>
                            <div className="mt-4 text-xs text-gray-500">
                                <span>
                                    Month: Rp{' '}
                                    {stats?.revenue?.month?.toLocaleString?.() ??
                                        '0'}
                                </span>
                                <span className="mx-2">•</span>
                                <span>
                                    Year: Rp{' '}
                                    {stats?.revenue?.year?.toLocaleString?.() ??
                                        '0'}
                                </span>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Members Card */}
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">
                                        Total Members
                                    </p>
                                    <p className="text-2xl font-bold">
                                        {stats?.members?.total ?? 0}
                                    </p>
                                    <p className="mt-1 text-xs">
                                        <span className="text-green-600">
                                            {stats?.members?.active ?? 0} active
                                        </span>
                                        <span className="mx-1">•</span>
                                        <span className="text-yellow-600">
                                            {stats?.members?.pending ?? 0}{' '}
                                            pending
                                        </span>
                                    </p>
                                </div>
                                <div className="rounded-full bg-blue-100 p-3">
                                    <Users className="h-6 w-6 text-blue-600" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Renewals Card */}
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">
                                        Renewals Today
                                    </p>
                                    <p className="text-2xl font-bold">
                                        {stats?.renewals?.today ?? 0}
                                    </p>
                                    <p className="mt-1 text-xs text-gray-500">
                                        Week: {stats?.renewals?.week ?? 0} |
                                        Month: {stats?.renewals?.month ?? 0}
                                    </p>
                                </div>
                                <div className="rounded-full bg-purple-100 p-3">
                                    <RefreshCw className="h-6 w-6 text-purple-600" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Visitors Card */}
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">
                                        Visitors Today
                                    </p>
                                    <p className="text-2xl font-bold">
                                        {stats?.visitors?.today ?? 0}
                                    </p>
                                    <p className="mt-1 text-xs text-gray-500">
                                        Week: {stats?.visitors?.week ?? 0} |
                                        Avg: {stats?.visitors?.avg_per_day ?? 0}
                                        /day
                                    </p>
                                </div>
                                <div className="rounded-full bg-orange-100 p-3">
                                    <UserPlus className="h-6 w-6 text-orange-600" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Charts Row */}
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    {/* Revenue Chart */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <TrendingUp className="h-5 w-5" />
                                Revenue Trend
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="h-80">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={revenueChart || []}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="month" />
                                        <YAxis />
                                        <Tooltip
                                            formatter={(value) =>
                                                `Rp ${value.toLocaleString()}`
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

                    {/* Member Growth Chart */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Users className="h-5 w-5" />
                                New Members
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="h-80">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={memberChart || []}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="month" />
                                        <YAxis />
                                        <Tooltip />
                                        <Legend />
                                        <Bar
                                            dataKey="new_members"
                                            fill="#82ca9d"
                                            name="New Members"
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Payment Methods & Recent Transactions */}
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    {/* Payment Methods Pie */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Payment Methods</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="h-64">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={paymentMethods}
                                            cx="50%"
                                            cy="50%"
                                            labelLine={false}
                                            label={({ method, percentage }) =>
                                                `${method}: ${percentage}%`
                                            }
                                            outerRadius={80}
                                            fill="#8884d8"
                                            dataKey="count"
                                        >
                                            {(paymentMethods || []).map(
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
                                        <Tooltip />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Recent Transactions */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Recent Transactions</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {(recentTransactions || []).map(
                                    (transaction) => (
                                        <div
                                            key={transaction.id}
                                            className="flex items-center justify-between border-b pb-2"
                                        >
                                            <div>
                                                <p className="font-medium">
                                                    {transaction.member_name}
                                                </p>
                                                <p className="text-sm text-gray-500">
                                                    {transaction.code}
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-semibold">
                                                    {
                                                        transaction.amount_formatted
                                                    }
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                    {transaction.date}
                                                </p>
                                            </div>
                                        </div>
                                    ),
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Recent Members */}
                <Card>
                    <CardHeader>
                        <CardTitle>New Members</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b">
                                        <th className="py-2 text-left">Code</th>
                                        <th className="text-left">Name</th>
                                        <th className="text-left">Plan</th>
                                        <th className="text-left">Status</th>
                                        <th className="text-left">Expiry</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {(recentMembers || []).map((member) => (
                                        <tr
                                            key={member.id}
                                            className="border-b"
                                        >
                                            <td className="py-2 font-mono text-sm">
                                                {member.code}
                                            </td>
                                            <td>{member.name}</td>
                                            <td>{member.plan}</td>
                                            <td>
                                                <span
                                                    className={`rounded-full px-2 py-1 text-xs ${member.status ===
                                                            'active'
                                                            ? 'bg-green-100 text-green-800'
                                                            : member.status ===
                                                                'pending'
                                                                ? 'bg-yellow-100 text-yellow-800'
                                                                : 'bg-gray-100 text-gray-800'
                                                        }`}
                                                >
                                                    {member.status}
                                                </span>
                                            </td>
                                            <td className="text-sm">
                                                {member.expiry}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
