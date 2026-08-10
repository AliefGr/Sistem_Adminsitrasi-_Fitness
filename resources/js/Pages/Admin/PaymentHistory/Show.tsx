// resources/js/Pages/Admin/PaymentHistory/Show.tsx
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import AppLayout from '@/layouts/app-layout';
// import AdminLayout from '@/layouts/admin-layout';
import { Head, Link, router } from '@inertiajs/react';
import axios from 'axios';
import {
    ArrowLeft,
    Ban,
    CheckCircle,
    Clock,
    Download,
    Printer,
    XCircle,
} from 'lucide-react';
import { toast } from 'sonner';

export default function PaymentHistoryShow({ transaction }) {
    const updateStatus = async (newStatus) => {
        if (!confirm(`Change status to ${newStatus.toUpperCase()}?`)) return;

        try {
            const response = await axios.put(
                `/admin/payments/${transaction.id}/status`,
                {
                    status: newStatus,
                },
            );

            if (response.data.success) {
                toast.success(response.data.message);
                router.reload();
            }
        } catch (error) {
            toast.error(
                error.response?.data?.error || 'Failed to update status',
            );
        }
    };

    const getStatusBadge = (status) => {
        const badges = {
            completed: (
                <Badge className="bg-green-100 text-green-800">
                    <CheckCircle className="mr-1 h-3 w-3" /> Success
                </Badge>
            ),
            pending: (
                <Badge className="bg-yellow-100 text-yellow-800">
                    <Clock className="mr-1 h-3 w-3" /> Pending
                </Badge>
            ),
            failed: (
                <Badge className="bg-red-100 text-red-800">
                    <XCircle className="mr-1 h-3 w-3" /> Failed
                </Badge>
            ),
            cancelled: (
                <Badge className="bg-gray-100 text-gray-800">
                    <Ban className="mr-1 h-3 w-3" /> Cancelled
                </Badge>
            ),
        };
        return badges[status] || <Badge>{status}</Badge>;
    };

    return (
        <AppLayout>
            <Head title="Transaction Details" />

            <div className="space-y-6 p-6">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="icon" asChild>
                        <Link href="/admin/payments">
                            <ArrowLeft className="h-4 w-4" />
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-2xl font-bold">
                            Transaction Details
                        </h1>
                        <p className="text-gray-600 dark:text-gray-400">
                            Invoice: {transaction.invoice}
                        </p>
                    </div>
                </div>

                {/* Main Content */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    {/* Left Column - Transaction Info */}
                    <div className="lg:col-span-2">
                        <Card>
                            <CardHeader>
                                <CardTitle>Transaction Information</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-sm text-gray-500">
                                            Invoice
                                        </p>
                                        <p className="font-mono font-semibold">
                                            {transaction.invoice}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">
                                            Status
                                        </p>
                                        <div>
                                            {getStatusBadge(transaction.status)}
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">
                                            Type
                                        </p>
                                        <p className="font-medium">
                                            {transaction.type_label}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">
                                            Payment Method
                                        </p>
                                        <p className="font-medium">
                                            {transaction.payment_method}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">
                                            Created At
                                        </p>
                                        <p>{transaction.created_at}</p>
                                    </div>
                                    {transaction.paid_at && (
                                        <div>
                                            <p className="text-sm text-gray-500">
                                                Paid At
                                            </p>
                                            <p>{transaction.paid_at}</p>
                                        </div>
                                    )}
                                </div>

                                <Separator />

                                <div className="flex justify-between text-lg font-bold">
                                    <span>Total Amount</span>
                                    <span className="text-green-600">
                                        {transaction.amount_formatted}
                                    </span>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Member Info */}
                        {transaction.member && (
                            <Card className="mt-6">
                                <CardHeader>
                                    <CardTitle>Member Information</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <p className="text-sm text-gray-500">
                                                Name
                                            </p>
                                            <p className="font-medium">
                                                {transaction.member.name}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-500">
                                                Member Code
                                            </p>
                                            <p className="font-mono">
                                                {transaction.member.member_code}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-500">
                                                Email
                                            </p>
                                            <p>{transaction.member.email}</p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-500">
                                                Phone
                                            </p>
                                            <p>{transaction.member.phone}</p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {/* Plan Info */}
                        {transaction.plan && (
                            <Card className="mt-6">
                                <CardHeader>
                                    <CardTitle>Membership Plan</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <p className="text-sm text-gray-500">
                                                Plan Name
                                            </p>
                                            <p className="font-medium">
                                                {transaction.plan.name}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-500">
                                                Price
                                            </p>
                                            <p>
                                                Rp{' '}
                                                {Number(transaction.plan.price ?? 0).toLocaleString('id-ID')}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-500">
                                                Duration
                                            </p>
                                            <p>
                                                {transaction.plan.duration_days}{' '}
                                                days
                                            </p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </div>

                    {/* Right Column - Actions */}
                    <div>
                        <Card>
                            <CardHeader>
                                <CardTitle>Actions</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <Button variant="outline" className="w-full">
                                    <Printer className="mr-2 h-4 w-4" />
                                    Print Invoice
                                </Button>
                                <Button variant="outline" className="w-full">
                                    <Download className="mr-2 h-4 w-4" />
                                    Download PDF
                                </Button>

                                {transaction.status === 'pending' && (
                                    <>
                                        <Separator />
                                        <p className="text-sm font-medium">
                                            Update Status
                                        </p>
                                        <Button
                                            className="w-full bg-green-600 hover:bg-green-700"
                                            onClick={() =>
                                                updateStatus('completed')
                                            }
                                        >
                                            <CheckCircle className="mr-2 h-4 w-4" />
                                            Mark as Success
                                        </Button>
                                        <Button
                                            variant="destructive"
                                            className="w-full"
                                            onClick={() =>
                                                updateStatus('failed')
                                            }
                                        >
                                            <XCircle className="mr-2 h-4 w-4" />
                                            Mark as Failed
                                        </Button>
                                        <Button
                                            variant="outline"
                                            className="w-full"
                                            onClick={() =>
                                                updateStatus('cancelled')
                                            }
                                        >
                                            <Ban className="mr-2 h-4 w-4" />
                                            Mark as Cancelled
                                        </Button>
                                    </>
                                )}
                            </CardContent>
                        </Card>

                        {/* Created By */}
                        {transaction.created_by && (
                            <Card className="mt-6">
                                <CardHeader>
                                    <CardTitle>Audit</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-gray-500">
                                        Created By
                                    </p>
                                    <p className="font-medium">
                                        {transaction.created_by}
                                    </p>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
