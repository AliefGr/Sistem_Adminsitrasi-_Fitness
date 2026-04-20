// resources/js/Pages/Member/Dashboard.tsx
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import AppLayout from '@/layouts/app-layout';
import MemberLayout from '@/Pages/Layouts/MemberLayout';
import { Head, Link } from '@inertiajs/react';
import { CheckCircle, Clock, CreditCard, RefreshCw, User } from 'lucide-react';

export default function MemberDashboard({
    member,
    stats,
    recent_transactions,
}) {
    return (
        <AppLayout title="Dashboard" member={member}>
            <Head title="Member Dashboard" />

            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Welcome Section */}
                <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold md:text-3xl">
                            Welcome back, {member.name}! 👋
                        </h1>
                        <p className="text-gray-600">
                            Member since {member.join_date} • Code:{' '}
                            {member.member_code}
                        </p>
                    </div>
                    <Button asChild className="mt-4 md:mt-0">
                        <Link href="/member/renew">
                            <RefreshCw className="mr-2 h-4 w-4" />
                            Perpanjang Membership
                        </Link>
                    </Button>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">
                                        Status
                                    </p>
                                    <Badge
                                        className={
                                            member.display_status?.badge ||
                                            (member.is_active
                                                ? 'bg-green-100 text-green-800'
                                                : 'bg-yellow-100 text-yellow-800')
                                        }
                                    >
                                        {member.display_status?.label ||
                                            (member.is_active ? 'Active' : 'Pending')}
                                    </Badge>
                                </div>
                                <div className="rounded-full bg-blue-100 p-3">
                                    <User className="h-6 w-6 text-blue-600" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">
                                        Plan
                                    </p>
                                    <p className="text-2xl font-bold">
                                        {member.plan?.name || 'No Plan'}
                                    </p>
                                </div>
                                <div className="rounded-full bg-purple-100 p-3">
                                    <CreditCard className="h-6 w-6 text-purple-600" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">
                                        Check-ins
                                    </p>
                                    <p className="text-2xl font-bold">
                                        {stats.total_checkins}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        {stats.checkins_this_month} this month
                                    </p>
                                </div>
                                <div className="rounded-full bg-green-100 p-3">
                                    <CheckCircle className="h-6 w-6 text-green-600" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">
                                        Days Left
                                    </p>
                                    <p className="text-2xl font-bold">
                                        {Math.max(0, Math.round(Number(member.days_remaining ?? member.days_until_expiry) || 0))}
                                    </p>
                                </div>
                                <div className="rounded-full bg-orange-100 p-3">
                                    <Clock className="h-6 w-6 text-orange-600" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Membership Progress */}
                <Card>
                    <CardHeader>
                        <CardTitle>Membership Progress</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                                <span>Join: {member.join_date}</span>
                                <span>Expiry: {member.membership_expiry_formatted ?? member.membership_expiry}</span>
                            </div>
                            <Progress
                                value={
                                    (member.days_remaining ?? member.days_until_expiry) > 0
                                        ? ((member.days_remaining ?? member.days_until_expiry) / 365) * 100
                                        : 0
                                }
                                className="h-2"
                            />
                        </div>
                    </CardContent>
                </Card>

                {/* Recent Activity */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    {/* Last Check-in */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Last Check-in</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {stats.last_checkin ? (
                                <p className="text-lg">
                                    {stats.last_checkin.date}
                                </p>
                            ) : (
                                <p className="text-gray-500">
                                    No check-in history
                                </p>
                            )}
                            <Button
                                variant="outline"
                                size="sm"
                                asChild
                                className="mt-4"
                            >
                                <Link href="/member/checkins">View All</Link>
                            </Button>
                        </CardContent>
                    </Card>

                    {/* Recent Transactions */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Recent Transactions</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {recent_transactions.length > 0 ? (
                                <div className="space-y-3">
                                    {recent_transactions.map((tx) => (
                                        <div
                                            key={tx.id}
                                            className="flex justify-between border-b pb-2"
                                        >
                                            <div>
                                                <p className="font-medium">
                                                    {tx.type_label}
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                    {tx.date}
                                                </p>
                                            </div>
                                            <p className="font-semibold">
                                                {tx.amount_formatted}
                                            </p>
                                        </div>
                                    ))}
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        asChild
                                        className="w-full"
                                    >
                                        <Link href="/member/transactions">
                                            View All
                                        </Link>
                                    </Button>
                                </div>
                            ) : (
                                <p className="text-gray-500">
                                    No transactions yet
                                </p>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}
