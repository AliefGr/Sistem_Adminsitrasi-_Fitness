// resources/js/Pages/Member/Dashboard.tsx
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import AppLayout from '@/layouts/app-layout';
// import MemberLayout from '@/layouts/MemberLayout';
import appLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';
import {
    AlertCircle,
    Calendar,
    CheckCircle,
    Clock,
    CreditCard,
    History,
    RefreshCw,
    User,
} from 'lucide-react';

interface DashboardProps {
    member: any;
    stats: any;
    recent_transactions: any[];
}

export default function MemberDashboard({
    member,
    stats,
    recent_transactions,
}: DashboardProps) {
    const getStatusBadge = () => {
        if (member.is_active) {
            return (
                <Badge className="bg-green-100 text-green-800">Active</Badge>
            );
        } else if (member.days_remaining <= 0) {
            return <Badge className="bg-red-100 text-red-800">Expired</Badge>;
        } else {
            return (
                <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>
            );
        }
    };

    return (
        <AppLayout title="Dashboard" member={member}>
            <Head title="Member Dashboard" />

            <div className="space-y-6">
                {/* Welcome Section */}
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold md:text-3xl">
                            Welcome back hi, {member.name}! 👋
                        </h1>
                        <p className="text-gray-600">
                            Member since {member.join_date} • Code:{' '}
                            {member.member_code}
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Button asChild variant="outline">
                            <Link href="/member/renew">
                                <RefreshCw className="mr-2 h-4 w-4" />
                                Perpanjang
                            </Link>
                        </Button>
                        <Button asChild>
                            <Link href="/member/membership">
                                <CreditCard className="mr-2 h-4 w-4" />
                                Lihat Kartu
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* Status Cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">
                                        Status
                                    </p>
                                    <div className="mt-1">
                                        {getStatusBadge()}
                                    </div>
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
                                        Membership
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
                                        Days Remaining
                                    </p>
                                    <p className="text-2xl font-bold">
                                        {member.days_remaining}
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
                        <div className="space-y-4">
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-600">
                                    Join Date: {member.join_date}
                                </span>
                                <span className="text-gray-600">
                                    Expiry: {member.membership_expiry}
                                </span>
                            </div>
                            <Progress
                                value={member.expiry_percentage}
                                className="h-3"
                            />
                            <div className="flex justify-between text-xs text-gray-500">
                                <span>0%</span>
                                <span>
                                    {member.days_remaining} days remaining
                                </span>
                                <span>100%</span>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Last Check-in & Recent Transactions */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    {/* Last Check-in */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Clock className="h-5 w-5" />
                                Last Check-in
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {stats.last_checkin ? (
                                <div className="space-y-2">
                                    <p className="text-lg font-semibold">
                                        {stats.last_checkin.date}
                                    </p>
                                    <p className="text-sm text-gray-600">
                                        Duration: {stats.last_checkin.duration}{' '}
                                        minutes
                                    </p>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        asChild
                                        className="mt-2"
                                    >
                                        <Link href="/member/checkins">
                                            View All Check-ins
                                        </Link>
                                    </Button>
                                </div>
                            ) : (
                                <div className="py-8 text-center text-gray-500">
                                    <Calendar className="mx-auto h-12 w-12 text-gray-400" />
                                    <p className="mt-2">
                                        No check-in history yet
                                    </p>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Recent Transactions */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <History className="h-5 w-5" />
                                Recent Transactions
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {recent_transactions.length > 0 ? (
                                <div className="space-y-3">
                                    {recent_transactions.map((tx) => (
                                        <div
                                            key={tx.id}
                                            className="flex items-center justify-between border-b pb-2"
                                        >
                                            <div>
                                                <p className="font-medium">
                                                    {tx.type_label}
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                    {tx.date}
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-semibold">
                                                    {tx.amount_formatted}
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                    {tx.code}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        asChild
                                        className="w-full"
                                    >
                                        <Link href="/member/transactions">
                                            View All Transactions
                                        </Link>
                                    </Button>
                                </div>
                            ) : (
                                <div className="py-8 text-center text-gray-500">
                                    <History className="mx-auto h-12 w-12 text-gray-400" />
                                    <p className="mt-2">No transactions yet</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Alert for expiring soon */}
                {member.days_remaining > 0 && member.days_remaining <= 7 && (
                    <Card className="border-orange-200 bg-orange-50">
                        <CardContent className="p-4">
                            <div className="flex items-center gap-3">
                                <AlertCircle className="h-5 w-5 text-orange-600" />
                                <p className="text-orange-700">
                                    Your membership will expire in{' '}
                                    <strong>
                                        {member.days_remaining} days
                                    </strong>
                                    . Don't forget to renew!
                                </p>
                                <Button size="sm" className="ml-auto" asChild>
                                    <Link href="/member/renew">Renew Now</Link>
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>
        </AppLayout>
    );
}
