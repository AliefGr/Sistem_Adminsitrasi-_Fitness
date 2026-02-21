import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
    LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { 
    DollarSign, 
    Users, 
    RefreshCw, 
    UserPlus, 
    TrendingUp, 
    Calendar, 
    Download,
    CreditCard,
    Dumbbell,
    Activity,
    Clock
} from 'lucide-react';

// Colors for charts
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

interface DashboardProps {
    user: any;
    isStaff: boolean;
    stats?: any;
    revenueChart?: any[];
    memberChart?: any[];
    paymentMethods?: any[];
    recentTransactions?: any[];
    recentMembers?: any[];
    member?: any;
    recentCheckins?: any[];
    memberTransactions?: any[];
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
];

export default function Dashboard({
    user,
    isStaff,
    stats,
    revenueChart,
    memberChart,
    paymentMethods,
    recentTransactions,
    recentMembers,
    member,
    recentCheckins,
    memberTransactions
}: DashboardProps) {
    
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            
            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Welcome Section */}
                <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold md:text-3xl">
                            Welcome back, {user?.name}! 👋
                        </h1>
                        <p className="text-gray-600">
                            Role: {user?.roles?.join(', ')} • Last login: {new Date().toLocaleDateString('id-ID')}
                        </p>
                    </div>
                    {isStaff && (
                        <div className="mt-4 flex gap-2 md:mt-0">
                            <Button variant="outline" size="sm">
                                <Calendar className="mr-2 h-4 w-4" />
                                Filter
                            </Button>
                            <Button variant="outline" size="sm">
                                <Download className="mr-2 h-4 w-4" />
                                Export
                            </Button>
                        </div>
                    )}
                </div>

                {/* STAFF VIEW */}
                {isStaff && stats && (
                    <>
                        {/* Stats Cards */}
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            <Card>
                                <CardContent className="p-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm font-medium text-gray-500">Revenue Today</p>
                                            <p className="text-2xl font-bold">
                                                Rp {stats.revenue?.today?.toLocaleString() || '0'}
                                            </p>
                                            <p className="mt-1 text-xs text-green-600">
                                                ↑ {stats.revenue?.growth || 0}% from last month
                                            </p>
                                        </div>
                                        <div className="rounded-full bg-green-100 p-3">
                                            <DollarSign className="h-6 w-6 text-green-600" />
                                        </div>
                                    </div>
                                    <div className="mt-4 flex gap-2 text-xs text-gray-500">
                                        <span>Month: Rp {stats.revenue?.month?.toLocaleString()}</span>
                                        <span>•</span>
                                        <span>Year: Rp {stats.revenue?.year?.toLocaleString()}</span>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardContent className="p-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm font-medium text-gray-500">Total Members</p>
                                            <p className="text-2xl font-bold">{stats.members?.total || 0}</p>
                                            <div className="mt-1 flex gap-2 text-xs">
                                                <span className="text-green-600">{stats.members?.active || 0} active</span>
                                                <span className="text-yellow-600">{stats.members?.pending || 0} pending</span>
                                            </div>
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
                                            <p className="text-sm font-medium text-gray-500">Renewals Today</p>
                                            <p className="text-2xl font-bold">{stats.renewals?.today || 0}</p>
                                            <p className="mt-1 text-xs text-gray-500">
                                                Week: {stats.renewals?.week || 0} | Month: {stats.renewals?.month || 0}
                                            </p>
                                        </div>
                                        <div className="rounded-full bg-purple-100 p-3">
                                            <RefreshCw className="h-6 w-6 text-purple-600" />
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardContent className="p-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm font-medium text-gray-500">Visitors Today</p>
                                            <p className="text-2xl font-bold">{stats.visitors?.today || 0}</p>
                                            <p className="mt-1 text-xs text-gray-500">
                                                Week: {stats.visitors?.week || 0} | Avg: {stats.visitors?.avg_per_day || 0}/day
                                            </p>
                                        </div>
                                        <div className="rounded-full bg-orange-100 p-3">
                                            <UserPlus className="h-6 w-6 text-orange-600" />
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Charts */}
                        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <TrendingUp className="h-5 w-5" />
                                        Revenue Trend (6 Months)
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="h-80">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <LineChart data={revenueChart}>
                                                <CartesianGrid strokeDasharray="3 3" />
                                                <XAxis dataKey="month" />
                                                <YAxis />
                                                <Tooltip formatter={(value) => `Rp ${value.toLocaleString()}`} />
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

                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Users className="h-5 w-5" />
                                        New Members (6 Months)
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="h-80">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={memberChart}>
                                                <CartesianGrid strokeDasharray="3 3" />
                                                <XAxis dataKey="month" />
                                                <YAxis />
                                                <Tooltip />
                                                <Legend />
                                                <Bar dataKey="new_members" fill="#82ca9d" name="New Members" />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Recent Transactions & Members */}
                        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Recent Transactions</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        {recentTransactions?.map((transaction) => (
                                            <div key={transaction.id} className="flex items-center justify-between border-b pb-2">
                                                <div>
                                                    <p className="font-medium">{transaction.member_name}</p>
                                                    <p className="text-sm text-gray-500">{transaction.code}</p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="font-semibold">{transaction.amount_formatted}</p>
                                                    <p className="text-xs text-gray-500">{transaction.date}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle>Recent Members</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        {recentMembers?.map((member) => (
                                            <div key={member.id} className="flex items-center justify-between border-b pb-2">
                                                <div>
                                                    <p className="font-medium">{member.name}</p>
                                                    <p className="text-sm text-gray-500">{member.code}</p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-sm">{member.plan}</p>
                                                    <p className="text-xs text-gray-500">{member.join_date}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </>
                )}

                {/* MEMBER VIEW */}
                {!isStaff && member && (
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                        <Card>
                            <CardHeader>
                                <CardTitle>My Membership</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <div className="flex justify-between border-b pb-2">
                                        <span className="text-gray-600">Member Code:</span>
                                        <span className="font-mono font-semibold">{member.member_code}</span>
                                    </div>
                                    <div className="flex justify-between border-b pb-2">
                                        <span className="text-gray-600">Status:</span>
                                        <span className={`font-semibold ${
                                            member.status === 'active' ? 'text-green-600' : 'text-yellow-600'
                                        }`}>
                                            {member.status}
                                        </span>
                                    </div>
                                    <div className="flex justify-between border-b pb-2">
                                        <span className="text-gray-600">Membership Plan:</span>
                                        <span className="font-semibold">{member.membership_plan?.name || 'N/A'}</span>
                                    </div>
                                    <div className="flex justify-between border-b pb-2">
                                        <span className="text-gray-600">Expiry Date:</span>
                                        <span className="font-semibold">
                                            {member.membership_expiry ? new Date(member.membership_expiry).toLocaleDateString('id-ID') : 'N/A'}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Join Date:</span>
                                        <span className="font-semibold">
                                            {new Date(member.join_date).toLocaleDateString('id-ID')}
                                        </span>
                                    </div>
                                </div>
                                <div className="mt-6 grid grid-cols-2 gap-3">
                                    <Button asChild>
                                        <Link href="/renew">
                                            <RefreshCw className="mr-2 h-4 w-4" />
                                            Renew
                                        </Link>
                                    </Button>
                                    <Button variant="outline" asChild>
                                        <Link href="/profile">
                                            <Users className="mr-2 h-4 w-4" />
                                            Profile
                                        </Link>
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Recent Activity</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <div className="flex items-center gap-3 border-b pb-3">
                                        <div className="rounded-full bg-green-100 p-2">
                                            <Activity className="h-4 w-4 text-green-600" />
                                        </div>
                                        <div>
                                            <p className="font-medium">Last Check-in</p>
                                            <p className="text-sm text-gray-500">
                                                {recentCheckins?.[0]?.created_at 
                                                    ? new Date(recentCheckins[0].created_at).toLocaleString('id-ID')
                                                    : 'No check-in yet'}
                                            </p>
                                        </div>
                                    </div>
                                    
                                    <h4 className="font-medium mt-4">Recent Payments</h4>
                                    {memberTransactions?.map((transaction) => (
                                        <div key={transaction.id} className="flex justify-between items-center border-b pb-2">
                                            <div>
                                                <p className="text-sm font-medium">{transaction.transaction_code}</p>
                                                <p className="text-xs text-gray-500">
                                                    {new Date(transaction.created_at).toLocaleDateString('id-ID')}
                                                </p>
                                            </div>
                                            <p className="font-semibold">
                                                Rp {transaction.total_amount?.toLocaleString()}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}