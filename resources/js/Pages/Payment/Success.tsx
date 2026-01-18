// resources/js/Pages/Payment/Success.tsx
import AppLayout from '@/layouts/app-layout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    Calendar,
    CheckCircle,
    Copy,
    Mail,
    Printer,
    User,
} from 'lucide-react';
import { toast } from 'sonner';
import { route } from 'ziggy-js';

export default function Success({
    renewal,
    payment_method,
    member_name,
    invoice_number,
    new_expiry,
    amount_formatted,
    auto_completed,
}) {
    const handlePrint = () => {
        window.print();
    };

    const handleCopyInvoice = () => {
        navigator.clipboard.writeText(invoice_number);
        toast.success('Invoice number copied!');
    };

    const handleEmail = () => {
        toast.info('Email receipt feature coming soon!');
    };

    return (
        <AppLayout>
            <Head title="Payment Successful" />
            <div className="min-h-screen bg-gradient-to-br  p-4">
                <div className="mx-auto max-w-2xl">
                    {/* Header */}
                    <div className="mb-8 pt-8 text-center">
                        <div className="mb-4 inline-flex h-20 w-20 items-center justify-center rounded-full bg-green-500">
                            <CheckCircle className="h-10 w-10 text-white" />
                        </div>
                        <h1 className="mb-2 text-3xl font-bold text-green-800">
                            Payment Successful! 🎉
                        </h1>
                        <p className="text-green-600">
                            Thank you for your payment. Membership has been
                            renewed.
                        </p>
                        {auto_completed && (
                            <div className="mt-2 inline-block rounded-full bg-green-100 px-3 py-1 text-sm text-green-800">
                                ✅ Auto-completed successfully
                            </div>
                        )}
                    </div>

                    {/* Main Card */}
                    <Card className="border-0 shadow-lg">
                        <CardContent className="p-6">
                            <div className="space-y-6">
                                {/* Invoice Header */}
                                <div className="flex items-start justify-between">
                                    <div>
                                        <h2 className="text-xl font-bold text-gray-800">
                                            Payment Receipt
                                        </h2>
                                        <p className="text-gray-600">
                                            Bandy Gym Membership Renewal
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <div className="font-mono text-lg font-bold">
                                            {invoice_number}
                                        </div>
                                        <Badge className="mt-2 bg-green-100 text-green-800">
                                            {payment_method?.toUpperCase()}
                                        </Badge>
                                    </div>
                                </div>

                                <Separator />

                                {/* Member Info */}
                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-2 text-gray-600">
                                            <User className="h-4 w-4" />
                                            <span className="font-medium">
                                                Member
                                            </span>
                                        </div>
                                        <p className="text-lg font-semibold">
                                            {member_name ||
                                                renewal?.member?.name}
                                        </p>
                                    </div>

                                    <div className="space-y-2">
                                        <div className="flex items-center gap-2 text-gray-600">
                                            <Calendar className="h-4 w-4" />
                                            <span className="font-medium">
                                                New Expiry Date
                                            </span>
                                        </div>
                                        <p className="text-lg font-semibold text-green-600">
                                            {new_expiry ||
                                                renewal?.end_date_formatted}
                                        </p>
                                    </div>
                                </div>

                                {/* Payment Details */}
                                <div className="rounded-lg  p-4">
                                    <h3 className="mb-3 font-semibold">
                                        Payment Details
                                    </h3>
                                    <div className="space-y-2">
                                        <div className="flex justify-between">
                                            <span>Payment Method</span>
                                            <span className="font-medium">
                                                {payment_method === 'online'
                                                    ? 'Credit/Debit Card'
                                                    : payment_method === 'qris'
                                                      ? 'QRIS'
                                                      : payment_method ===
                                                          'transfer'
                                                        ? 'Bank Transfer'
                                                        : 'Cash'}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span>Transaction Date</span>
                                            <span>
                                                {new Date().toLocaleDateString(
                                                    'id-ID',
                                                    {
                                                        weekday: 'long',
                                                        year: 'numeric',
                                                        month: 'long',
                                                        day: 'numeric',
                                                        hour: '2-digit',
                                                        minute: '2-digit',
                                                    },
                                                )}
                                            </span>
                                        </div>
                                        <Separator className="my-2" />
                                        <div className="flex justify-between text-xl font-bold">
                                            <span>Total Paid</span>
                                            <span className="text-green-600">
                                                {amount_formatted ||
                                                    renewal?.formatted_amount}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div className="grid grid-cols-1 gap-3 pt-4 sm:grid-cols-3">
                                    <Button
                                        variant="outline"
                                        className="gap-2"
                                        onClick={handlePrint}
                                    >
                                        <Printer className="h-4 w-4" />
                                        Print
                                    </Button>
                                    <Button
                                        variant="outline"
                                        className="gap-2"
                                        onClick={handleCopyInvoice}
                                    >
                                        <Copy className="h-4 w-4" />
                                        Copy Invoice
                                    </Button>
                                    <Button
                                        variant="outline"
                                        className="gap-2"
                                        onClick={handleEmail}
                                    >
                                        <Mail className="h-4 w-4" />
                                        Email Receipt
                                    </Button>
                                </div>

                                {/* Navigation */}
                                <div className="grid grid-cols-1 gap-3 border-t pt-6 sm:grid-cols-2">
                                    <Button
                                        asChild
                                        variant="outline"
                                        className="gap-2"
                                    >
                                        <Link
                                            href={route('kasir.index', {
                                                tab: 'renew',
                                            })}
                                        >
                                            <ArrowRight className="h-4 w-4 rotate-180" />
                                            Renew Another Member
                                        </Link>
                                    </Button>
                                    <Button
                                        asChild
                                        className="gap-2 bg-green-600 hover:bg-green-700"
                                    >
                                        <Link href={route('kasir.index')}>
                                            Back to Kasir Dashboard
                                            <ArrowRight className="h-4 w-4" />
                                        </Link>
                                    </Button>
                                </div>

                                {/* Summary */}
                                <div className="pt-4 text-center text-sm text-gray-500">
                                    <p>
                                        This receipt has been recorded in our
                                        system.
                                    </p>
                                    <p>
                                        Please keep this information for your
                                        records.
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Quick Stats */}
                    <div className="mt-6 grid grid-cols-3 gap-4">
                        <Card className="text-center">
                            <CardContent className="p-4">
                                <div className="text-2xl font-bold text-green-600">
                                    1
                                </div>
                                <div className="text-sm text-gray-600">
                                    Membership Renewed
                                </div>
                            </CardContent>
                        </Card>
                        <Card className="text-center">
                            <CardContent className="p-4">
                                <div className="text-2xl font-bold text-blue-600">
                                    {amount_formatted || 'Rp 0'}
                                </div>
                                <div className="text-sm text-gray-600">
                                    Payment Amount
                                </div>
                            </CardContent>
                        </Card>
                        <Card className="text-center">
                            <CardContent className="p-4">
                                <div className="text-2xl font-bold text-purple-600">
                                    30
                                </div>
                                <div className="text-sm text-gray-600">
                                    Days Added
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
