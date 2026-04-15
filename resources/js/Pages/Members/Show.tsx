// resources/js/pages/Members/Show.tsx
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    Activity,
    ArrowLeft,
    Calendar,
    Clock,
    CreditCard,
    Download,
    Edit,
    Mail,
    MapPin,
    Phone,
    Printer,
    QrCode,
    User,
} from 'lucide-react';
import { toast } from 'sonner';

interface Member {
    id: string;
    member_code: string;
    name: string;
    email: string;
    phone: string;
    birth_date: string;
    gender: string;
    address: string;
    join_date: string;
    membership_expiry: string;
    status: string;
    member_type: string;
    photo?: string;
    card_number?: string;
    qr_code?: string;
    card_printed_at?: string;
    membership_plan: {
        id: string;
        name: string;
        type: string;
        price: number;
    };
    trainer?: {
        id: string;
        name: string;
        email: string;
    };
    payments?: Array<{
        id: string;
        amount: number;
        payment_date: string;
        status: string;
        payment_method: string;
    }>;
    attendances?: Array<{
        id: string;
        check_in: string;
        check_out?: string;
    }>;
}

interface Props {
    member: Member;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: dashboard() },
    { title: 'Members', href: '/members' },
];

export default function MemberShow({ member }: Props) {
    const { post, processing } = useForm();

    // Update breadcrumbs dengan nama member
    const currentBreadcrumbs = [
        ...breadcrumbs,
        { title: member.name, href: `/members/${member.id}` },
    ];

    const handlePrintCard = () => {
        post(`/members/${member.id}/print-card`, {
            onSuccess: () => {
                toast.success('Card printed successfully!');
            },
            onError: () => {
                toast.error('Failed to print card');
            },
        });
    };

    const handleDownloadCard = () => {
        window.open(`/members/${member.id}/print-card?download=1`, '_blank');
    };

    const isActive =
        member.status === 'active' &&
        new Date(member.membership_expiry) > new Date();
    const daysUntilExpiry = Math.ceil(
        (new Date(member.membership_expiry).getTime() - new Date().getTime()) /
            (1000 * 60 * 60 * 24),
    );

    const hasPendingPayment = member.payments?.some(
        (p) => p.status === 'pending',
    );

    const getMemberStatus = () => {
        if (hasPendingPayment) {
            return {
                label: 'PENDING PAYMENT',
                className: 'bg-orange-100 text-orange-800 border-orange-200',
            };
        }
        if (!isActive || new Date(member.membership_expiry) < new Date()) {
            return {
                label: 'EXPIRED',
                className: 'bg-red-100 text-red-800 border-red-200',
            };
        }
        const statusMap: Record<string, { label: string; className: string }> =
            {
                active: {
                    label: 'ACTIVE',
                    className: 'bg-green-100 text-green-800 border-green-200',
                },
                inactive: {
                    label: 'INACTIVE',
                    className: 'bg-gray-100 text-gray-800 border-gray-200',
                },
                suspended: {
                    label: 'SUSPENDED',
                    className: 'bg-red-100 text-red-800 border-red-200',
                },
            };
        return {
            label:
                statusMap[member.status]?.label || member.status.toUpperCase(),
            className:
                statusMap[member.status]?.className ||
                'bg-gray-100 text-gray-800 border-gray-200',
        };
    };

    const getStatusColor = (status: string) => {
        const colors = {
            active: 'bg-green-100 text-green-800',
            inactive: 'bg-gray-100 text-gray-800',
            suspended: 'bg-red-100 text-red-800',
        };
        return colors[status as keyof typeof colors];
    };

    const formatDate = (date: string) => {
        return new Date(date).toLocaleDateString('id-ID', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(amount);
    };

    return (
        <AppLayout breadcrumbs={currentBreadcrumbs}>
            <Head title={`Member - ${member.name}`} />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/members">
                            <Button variant="outline" size="sm">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Back to Members
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">
                                {member.name}
                            </h1>
                            <p className="text-muted-foreground">
                                Member since {formatDate(member.join_date)}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <Link href={`/members/${member.id}/edit`}>
                            <Button variant="outline" className="gap-2">
                                <Edit className="h-4 w-4" />
                                Edit
                            </Button>
                        </Link>
                    </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Left Column - Member Info & Card */}
                    <div className="space-y-6 lg:col-span-2">
                        {/* Member Information */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Member Information</CardTitle>
                                <CardDescription>
                                    Personal details and contact information
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="grid gap-4 md:grid-cols-2">
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-3">
                                            <User className="h-5 w-5 text-muted-foreground" />
                                            <div>
                                                <p className="text-sm font-medium">
                                                    Full Name
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    {member.name}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <Mail className="h-5 w-5 text-muted-foreground" />
                                            <div>
                                                <p className="text-sm font-medium">
                                                    Email
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    {member.email}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <Phone className="h-5 w-5 text-muted-foreground" />
                                            <div>
                                                <p className="text-sm font-medium">
                                                    Phone
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    {member.phone}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <div className="flex items-center gap-3">
                                            <Calendar className="h-5 w-5 text-muted-foreground" />
                                            <div>
                                                <p className="text-sm font-medium">
                                                    Birth Date
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    {formatDate(
                                                        member.birth_date,
                                                    )}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <User className="h-5 w-5 text-muted-foreground" />
                                            <div>
                                                <p className="text-sm font-medium">
                                                    Gender
                                                </p>
                                                <p className="text-sm text-muted-foreground capitalize">
                                                    {member.gender}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <MapPin className="h-5 w-5 text-muted-foreground" />
                                            <div>
                                                <p className="text-sm font-medium">
                                                    Address
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    {member.address}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Membership Details */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Membership Details</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="grid gap-4 md:grid-cols-2">
                                    <div className="space-y-3">
                                        <div>
                                            <p className="text-sm font-medium">
                                                Membership Plan
                                            </p>
                                            <p className="font-semibold">
                                                {member.membership_plan.name}
                                            </p>
                                            <p className="text-sm text-muted-foreground capitalize">
                                                {member.membership_plan.type} •{' '}
                                                {formatCurrency(
                                                    member.membership_plan
                                                        .price,
                                                )}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-sm font-medium">
                                                Join Date
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                                {formatDate(member.join_date)}
                                            </p>
                                        </div>

                                        {member.trainer && (
                                            <div>
                                                <p className="text-sm font-medium">
                                                    Personal Trainer
                                                </p>
                                                <p className="font-semibold">
                                                    {member.trainer.name}
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    {member.trainer.email}
                                                </p>
                                            </div>
                                        )}
                                    </div>

                                    <div className="space-y-3">
                                        <div>
                                            <p className="text-sm font-medium">
                                                Membership Status
                                            </p>
                                            <Badge
                                                className={`mt-1 ${getMemberStatus().className}`}
                                            >
                                                {getMemberStatus().label}
                                            </Badge>
                                        </div>

                                        <div>
                                            <p className="text-sm font-medium">
                                                Expiry Date
                                            </p>
                                            <p
                                                className={`font-semibold ${
                                                    daysUntilExpiry <= 7
                                                        ? 'text-red-600'
                                                        : daysUntilExpiry <= 30
                                                          ? 'text-orange-600'
                                                          : 'text-green-600'
                                                }`}
                                            >
                                                {formatDate(
                                                    member.membership_expiry,
                                                )}
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                                {daysUntilExpiry > 0
                                                    ? `${daysUntilExpiry} days remaining`
                                                    : `${Math.abs(daysUntilExpiry)} days expired`}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-sm font-medium">
                                                Member Type
                                            </p>
                                            <Badge
                                                variant="outline"
                                                className="capitalize"
                                            >
                                                {member.member_type}
                                            </Badge>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Column - Card & Actions */}
                    <div className="space-y-6">
                        {/* Member Card Preview */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <QrCode className="h-5 w-5" />
                                    Member Card
                                </CardTitle>
                                <CardDescription>
                                    Print member identification card
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="flex flex-col items-center gap-4">
                                    {/* Card Preview */}
                                    <div className="w-full max-w-xs rounded-xl border-2 border-gray-300 bg-white p-6 shadow-lg">
                                        {/* Header */}
                                        <div className="-mx-6 -mt-6 mb-4 rounded-t-xl bg-gradient-to-r from-blue-600 to-purple-600 py-3 text-center text-white">
                                            <h3 className="text-sm font-bold">
                                                FITPRO GYM
                                            </h3>
                                            <p className="text-xs opacity-90">
                                                Fitness & Health Center
                                            </p>
                                        </div>

                                        {/* Photo & Info */}
                                        <div className="mb-4 flex gap-4">
                                            <div className="flex h-20 w-16 items-center justify-center rounded-lg border-2 border-gray-300 bg-gray-200">
                                                {member.photo ? (
                                                    <img
                                                        src={`/storage/${member.photo}`}
                                                        alt={member.name}
                                                        className="h-full w-full rounded-lg object-cover"
                                                    />
                                                ) : (
                                                    <div className="text-center">
                                                        <User className="mx-auto mb-1 h-6 w-6 text-gray-400" />
                                                        <span className="text-xs text-gray-500">
                                                            PHOTO
                                                        </span>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="flex-1 text-left">
                                                <h4 className="mb-1 text-sm leading-tight font-bold">
                                                    {member.name}
                                                </h4>
                                                <p className="mb-1 text-xs text-gray-600">
                                                    ID: {member.member_code}
                                                </p>
                                                <p className="mb-1 text-xs text-gray-600">
                                                    {
                                                        member.membership_plan
                                                            .name
                                                    }
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                    Exp:{' '}
                                                    {new Date(
                                                        member.membership_expiry,
                                                    ).toLocaleDateString(
                                                        'id-ID',
                                                    )}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Barcode Area */}
                                        <div className="border-t border-gray-200 pt-3 text-center">
                                            <div className="mb-1 rounded bg-gray-100 py-1 font-mono text-sm tracking-widest">
                                                {member.card_number ||
                                                    member.member_code}
                                            </div>
                                            <div className="text-xs text-gray-500">
                                                Scan for check-in
                                            </div>
                                        </div>
                                    </div>

                                    {/* Print Actions */}
                                    <div className="flex w-full gap-2">
                                        <Button
                                            onClick={handlePrintCard}
                                            disabled={processing}
                                            className="flex-1 gap-2"
                                        >
                                            <Printer className="h-4 w-4" />
                                            {processing
                                                ? 'Printing...'
                                                : 'Print Card'}
                                        </Button>

                                        <Button
                                            onClick={handleDownloadCard}
                                            variant="outline"
                                            className="gap-2"
                                        >
                                            <Download className="h-4 w-4" />
                                        </Button>
                                    </div>

                                    {/* Print Status */}
                                    {member.card_printed_at ? (
                                        <div className="w-full rounded-lg border border-green-200 bg-green-50 p-3 text-center">
                                            <p className="text-sm text-green-800">
                                                ✅ Card printed on{' '}
                                                {new Date(
                                                    member.card_printed_at,
                                                ).toLocaleDateString()}
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="w-full rounded-lg border border-yellow-200 bg-yellow-50 p-3 text-center">
                                            <p className="text-sm text-yellow-800">
                                                🎉 New member card! Please print
                                                physical card.
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Quick Actions */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Quick Actions</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <Link
                                    href={`/payments/create?member_id=${member.id}`}
                                    className="w-full"
                                >
                                    <Button
                                        variant="outline"
                                        className="w-full justify-start gap-2"
                                    >
                                        <CreditCard className="h-4 w-4" />
                                        Record Payment
                                    </Button>
                                </Link>

                                <Link
                                    href={`/attendance/check-in?member_id=${member.id}`}
                                    className="w-full"
                                >
                                    <Button
                                        variant="outline"
                                        className="w-full justify-start gap-2"
                                    >
                                        <Activity className="h-4 w-4" />
                                        Check-in Member
                                    </Button>
                                </Link>

                                <Link
                                    href={`/members/${member.id}/renew`}
                                    className="w-full"
                                >
                                    <Button
                                        variant="outline"
                                        className="w-full justify-start gap-2"
                                    >
                                        <Clock className="h-4 w-4" />
                                        Renew Membership
                                    </Button>
                                </Link>

                                {hasPendingPayment && (
                                    <Button
                                        variant="outline"
                                        className="w-full justify-start gap-2 text-orange-600 hover:bg-orange-50 hover:text-orange-700"
                                        onClick={() => {
                                            const pendingTx =
                                                member.payments?.find(
                                                    (p) =>
                                                        p.status === 'pending',
                                                );
                                            if (pendingTx) {
                                                router.post(
                                                    `/payments/${pendingTx.id}/retry`,
                                                    {},
                                                    {
                                                        onSuccess: () => {
                                                            toast.success(
                                                                'Payment retry initiated!',
                                                            );
                                                            window.location.reload();
                                                        },
                                                        onError: () => {
                                                            toast.error(
                                                                'Failed to retry payment',
                                                            );
                                                        },
                                                    },
                                                );
                                            }
                                        }}
                                    >
                                        <RefreshCw className="h-4 w-4" />
                                        Retry Payment
                                    </Button>
                                )}
                            </CardContent>
                        </Card>

                        {/* Member Stats */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Member Stats</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div className="flex justify-between">
                                    <span className="text-sm text-muted-foreground">
                                        Total Payments:
                                    </span>
                                    <span className="font-medium">
                                        {member.payments?.length || 0}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-sm text-muted-foreground">
                                        Total Visits:
                                    </span>
                                    <span className="font-medium">
                                        {member.attendances?.length || 0}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-sm text-muted-foreground">
                                        Last Visit:
                                    </span>
                                    <span className="text-sm font-medium">
                                        {member.attendances?.length
                                            ? new Date(
                                                  member.attendances[0].check_in,
                                              ).toLocaleDateString()
                                            : 'Never'}
                                    </span>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* Additional Tabs for Payments & Attendance */}
                <Tabs defaultValue="payments" className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="payments">
                            Payment History
                        </TabsTrigger>
                        <TabsTrigger value="attendance">
                            Attendance History
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="payments">
                        <Card>
                            <CardHeader>
                                <CardTitle>Payment History</CardTitle>
                            </CardHeader>
                            <CardContent>
                                {member.payments &&
                                member.payments.length > 0 ? (
                                    <div className="space-y-3">
                                        {member.payments.map((payment) => (
                                            <div
                                                key={payment.id}
                                                className="flex items-center justify-between rounded-lg border p-3"
                                            >
                                                <div>
                                                    <p className="font-medium">
                                                        {formatCurrency(
                                                            payment.amount,
                                                        )}
                                                    </p>
                                                    <p className="text-sm text-muted-foreground">
                                                        {new Date(
                                                            payment.payment_date,
                                                        ).toLocaleDateString()}{' '}
                                                        •
                                                        {payment.payment_method}{' '}
                                                        •
                                                        <Badge
                                                            variant={
                                                                payment.status ===
                                                                'paid'
                                                                    ? 'default'
                                                                    : 'secondary'
                                                            }
                                                            className="ml-2"
                                                        >
                                                            {payment.status}
                                                        </Badge>
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="py-8 text-center">
                                        <CreditCard className="mx-auto mb-3 h-12 w-12 text-muted-foreground" />
                                        <p className="text-muted-foreground">
                                            No payment history found
                                        </p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="attendance">
                        <Card>
                            <CardHeader>
                                <CardTitle>Attendance History</CardTitle>
                            </CardHeader>
                            <CardContent>
                                {member.attendances &&
                                member.attendances.length > 0 ? (
                                    <div className="space-y-3">
                                        {member.attendances.map(
                                            (attendance) => (
                                                <div
                                                    key={attendance.id}
                                                    className="flex items-center justify-between rounded-lg border p-3"
                                                >
                                                    <div>
                                                        <p className="font-medium">
                                                            {new Date(
                                                                attendance.check_in,
                                                            ).toLocaleDateString()}
                                                        </p>
                                                        <p className="text-sm text-muted-foreground">
                                                            Check-in:{' '}
                                                            {new Date(
                                                                attendance.check_in,
                                                            ).toLocaleTimeString()}
                                                            {attendance.check_out &&
                                                                ` • Check-out: ${new Date(attendance.check_out).toLocaleTimeString()}`}
                                                        </p>
                                                    </div>
                                                </div>
                                            ),
                                        )}
                                    </div>
                                ) : (
                                    <div className="py-8 text-center">
                                        <Activity className="mx-auto mb-3 h-12 w-12 text-muted-foreground" />
                                        <p className="text-muted-foreground">
                                            No attendance records found
                                        </p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </AppLayout>
    );
}
