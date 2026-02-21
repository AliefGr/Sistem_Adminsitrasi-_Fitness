// resources/js/Pages/Payment/Success.tsx
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';
import axios from 'axios';
import { AnimatePresence, motion } from 'framer-motion';
import {
    ArrowRight,
    Calendar,
    CheckCircle,
    Clock,
    Copy,
    CreditCard,
    Download,
    Loader2,
    Printer,
    QrCode,
    Receipt,
    Share2,
    Sparkles,
    User,
    XCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { route } from 'ziggy-js';

export default function Success({
    transaction: initialTransaction,
    member: initialMember,
    title,
}: any) {
    const [transaction, setTransaction] = useState(initialTransaction);
    const [member, setMember] = useState(initialMember);
    const [pollingCount, setPollingCount] = useState(0);
    const [error, setError] = useState(null);
    const [copied, setCopied] = useState(false);

    // Animasi variants
    const fadeIn = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 },
    };

    const stagger = {
        visible: { transition: { staggerChildren: 0.1 } },
    };

    // Polling untuk cek status
    useEffect(() => {
        // Kalau sudah completed, stop
        if (
            transaction?.status === 'completed' ||
            transaction?.payment_status === 'paid'
        ) {
            console.log('✅ Payment already completed');
            return;
        }

        console.log('🔄 Starting polling for transaction:', transaction?.id);

        const interval = setInterval(async () => {
            try {
                const response = await axios.get(
                    route('payment.status', {
                        transaction: transaction?.id,
                    }),
                    {
                        headers: {
                            'X-Requested-With': 'XMLHttpRequest',
                            Accept: 'application/json',
                        },
                    },
                );

                console.log('📡 Polling response:', response.data);

                if (response.data.success) {
                    const newStatus = response.data.transaction?.status;

                    // Update state
                    setTransaction((prev) => ({
                        ...prev,
                        status: newStatus,
                        payment_status: newStatus,
                    }));

                    // Update member jika ada
                    if (response.data.member) {
                        setMember(response.data.member);
                    }

                    // Kalau sudah completed, stop polling dan kasih notif
                    if (newStatus === 'completed' || newStatus === 'paid') {
                        console.log('✅ Payment completed! Stopping polling.');
                        clearInterval(interval);

                        toast.success('Pembayaran berhasil dikonfirmasi!', {
                            description: 'Transaksi telah selesai diproses.',
                            icon: '🎉',
                        });

                        // Trigger confetti
                        if (typeof window !== 'undefined') {
                            // Bisa tambah confetti library kalau mau
                        }
                    }

                    setPollingCount((prev) => prev + 1);
                }
            } catch (err) {
                console.error('❌ Polling error:', err);

                if (pollingCount > 10) {
                    clearInterval(interval);
                    setError('Gagal mengecek status. Silakan refresh halaman.');
                }
            }
        }, 2000);

        // Stop setelah 5 menit
        const timeout = setTimeout(() => {
            clearInterval(interval);
            setError('Waktu tunggu habis. Silakan refresh halaman.');
        }, 300000);

        return () => {
            clearInterval(interval);
            clearTimeout(timeout);
        };
    }, [transaction?.id, transaction?.status]);

    const handlePrint = () => {
        window.print();
    };

    const handleCopyInvoice = () => {
        navigator.clipboard.writeText(transaction?.transaction_code || '');
        setCopied(true);
        toast.success('Transaction code copied!', {
            description: 'Kode transaksi telah disalin ke clipboard.',
        });
        setTimeout(() => setCopied(false), 2000);
    };

    const handleDownloadReceipt = () => {
        toast.info('Fitur download receipt akan segera tersedia');
    };

    const handleShare = () => {
        if (navigator.share) {
            navigator.share({
                title: 'Bandy Gym - Payment Receipt',
                text: `Transaction ${transaction?.transaction_code} - Rp ${transaction?.total_amount?.toLocaleString('id-ID')}`,
                url: window.location.href,
            });
        } else {
            handleCopyInvoice();
        }
    };

    // Cek status
    const isPending =
        transaction?.status === 'pending' ||
        transaction?.payment_status === 'pending';
    const isCompleted =
        transaction?.status === 'completed' ||
        transaction?.payment_status === 'paid';
    const isFailed =
        transaction?.status === 'failed' || transaction?.status === 'expired';

    // Get badge color based on status
    const getStatusBadge = () => {
        if (isCompleted) return 'bg-green-500 hover:bg-green-600 text-white';
        if (isPending) return 'bg-yellow-500 hover:bg-yellow-600 text-white';
        if (isFailed) return 'bg-red-500 hover:bg-red-600 text-white';
        return 'bg-gray-500 hover:bg-gray-600 text-white';
    };

    // Get status icon
    const StatusIcon = () => {
        if (isCompleted) return <CheckCircle className="h-5 w-5" />;
        if (isPending) return <Loader2 className="h-5 w-5 animate-spin" />;
        if (isFailed) return <XCircle className="h-5 w-5" />;
        return <Clock className="h-5 w-5" />;
    };

    // Get status text
    const getStatusText = () => {
        if (isCompleted) return 'Completed';
        if (isPending) return 'Processing';
        if (isFailed) return 'Failed';
        return 'Unknown';
    };

    return (
        <AppLayout>
            <Head title={title || 'Payment Status'} />

            <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 p-4 md:p-6">
                <div className="mx-auto max-w-3xl">
                    {/* Animated Progress Bar untuk pending */}
                    <AnimatePresence>
                        {isPending && (
                            <motion.div
                                initial={{ opacity: 0, y: -20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                className="mb-6"
                            >
                                <Card className="border-2 border-yellow-200 bg-gradient-to-r from-yellow-50 to-amber-50">
                                    <CardContent className="p-4">
                                        <div className="flex items-center gap-3">
                                            <div className="rounded-full bg-yellow-500 p-2">
                                                <Loader2 className="h-5 w-5 animate-spin text-white" />
                                            </div>
                                            <div className="flex-1">
                                                <p className="font-semibold text-yellow-800">
                                                    Menunggu Konfirmasi
                                                    Pembayaran
                                                </p>
                                                <p className="text-sm text-yellow-600">
                                                    Polling ke-{pollingCount} •
                                                    Status:{' '}
                                                    {transaction?.status}
                                                </p>
                                            </div>
                                            <Progress
                                                value={pollingCount * 10}
                                                max={100}
                                                className="h-2 w-24"
                                            />
                                        </div>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Error Message */}
                    <AnimatePresence>
                        {error && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                className="mb-6"
                            >
                                <Card className="border-2 border-red-200 bg-red-50">
                                    <CardContent className="p-4">
                                        <div className="flex items-center gap-3">
                                            <XCircle className="h-5 w-5 text-red-500" />
                                            <p className="text-red-700">
                                                {error}
                                            </p>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() =>
                                                    window.location.reload()
                                                }
                                                className="ml-auto"
                                            >
                                                Refresh
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Success Header */}
                    <motion.div
                        variants={fadeIn}
                        initial="hidden"
                        animate="visible"
                        className="mb-8 pt-8 text-center"
                    >
                        <motion.div
                            className="mb-4 inline-flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-green-400 to-green-600 shadow-lg"
                            animate={{ scale: [1, 1.1, 1] }}
                            transition={{ duration: 0.5, delay: 0.2 }}
                        >
                            {isCompleted ? (
                                <CheckCircle className="h-12 w-12 text-white" />
                            ) : isPending ? (
                                <Loader2 className="h-12 w-12 animate-spin text-white" />
                            ) : (
                                <Receipt className="h-12 w-12 text-white" />
                            )}
                        </motion.div>

                        <motion.h1
                            className="mb-2 bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-4xl font-bold text-transparent"
                            variants={fadeIn}
                        >
                            {isCompleted
                                ? 'Payment Successful! 🎉'
                                : isPending
                                  ? 'Processing Payment...'
                                  : 'Payment Receipt'}
                        </motion.h1>

                        <motion.p className="text-gray-600" variants={fadeIn}>
                            {isCompleted
                                ? 'Thank you for your payment. Transaction has been completed.'
                                : isPending
                                  ? 'Your payment is being processed. This may take a few moments.'
                                  : 'Transaction details and payment information.'}
                        </motion.p>
                    </motion.div>

                    {/* Main Card */}
                    <motion.div
                        variants={stagger}
                        initial="hidden"
                        animate="visible"
                    >
                        <Card className="overflow-hidden border-0 shadow-xl">
                            {/* Card Header with Gradient */}
                            <div className="bg-gradient-to-r from-gray-900 to-gray-800 p-6 text-white">
                                <div className="flex items-start justify-between">
                                    <motion.div variants={fadeIn}>
                                        <h2 className="text-2xl font-bold">
                                            Payment Receipt
                                        </h2>
                                        <p className="text-gray-300">
                                            Bandy Gym - Transaction Details
                                        </p>
                                    </motion.div>
                                    <motion.div
                                        variants={fadeIn}
                                        className="text-right"
                                    >
                                        <div className="rounded-lg bg-white/10 px-4 py-2 font-mono text-lg">
                                            {transaction?.transaction_code}
                                        </div>
                                        <Badge
                                            className={`mt-2 ${getStatusBadge()}`}
                                        >
                                            <StatusIcon />
                                            <span className="ml-1">
                                                {getStatusText()}
                                            </span>
                                        </Badge>
                                    </motion.div>
                                </div>
                            </div>

                            <CardContent className="p-6 md:p-8">
                                <motion.div
                                    className="space-y-6"
                                    variants={stagger}
                                >
                                    {/* Member Info */}
                                    {member && (
                                        <motion.div
                                            variants={fadeIn}
                                            className="grid grid-cols-1 gap-6 md:grid-cols-2"
                                        >
                                            <div className="space-y-2">
                                                <div className="flex items-center gap-2 text-gray-600">
                                                    <User className="h-4 w-4" />
                                                    <span className="font-medium">
                                                        Member Information
                                                    </span>
                                                </div>
                                                <div className="rounded-lg border bg-gray-50 p-4">
                                                    <p className="text-lg font-semibold">
                                                        {member?.name}
                                                    </p>
                                                    <p className="text-sm text-gray-500">
                                                        {member?.member_code}
                                                    </p>
                                                    <p className="text-sm text-gray-500">
                                                        {member?.email}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                <div className="flex items-center gap-2 text-gray-600">
                                                    <Calendar className="h-4 w-4" />
                                                    <span className="font-medium">
                                                        Membership Status
                                                    </span>
                                                </div>
                                                <div className="rounded-lg border bg-gray-50 p-4">
                                                    <Badge
                                                        className={`mb-2 ${member?.status === 'active' ? 'bg-green-500' : 'bg-yellow-500'}`}
                                                    >
                                                        {member?.status?.toUpperCase()}
                                                    </Badge>
                                                    {member?.membership_expiry && (
                                                        <p className="text-sm">
                                                            Valid until:{' '}
                                                            {new Date(
                                                                member.membership_expiry,
                                                            ).toLocaleDateString(
                                                                'id-ID',
                                                                {
                                                                    weekday:
                                                                        'long',
                                                                    year: 'numeric',
                                                                    month: 'long',
                                                                    day: 'numeric',
                                                                },
                                                            )}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}

                                    {/* Payment Details */}
                                    <motion.div variants={fadeIn}>
                                        <h3 className="mb-3 flex items-center gap-2 font-semibold">
                                            <CreditCard className="h-4 w-4" />
                                            Payment Details
                                        </h3>
                                        <div className="space-y-3 rounded-lg border bg-gradient-to-br from-gray-50 to-white p-5">
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">
                                                    Payment Method
                                                </span>
                                                <span className="flex items-center gap-1 font-medium capitalize">
                                                    {transaction?.payment_method ===
                                                    'midtrans' ? (
                                                        <>
                                                            <CreditCard className="h-4 w-4" />
                                                            Online Payment
                                                        </>
                                                    ) : (
                                                        transaction?.payment_method ||
                                                        'Cash'
                                                    )}
                                                </span>
                                            </div>

                                            <div className="flex justify-between">
                                                <span className="text-gray-600">
                                                    Transaction Date
                                                </span>
                                                <span>
                                                    {transaction?.paid_at
                                                        ? new Date(
                                                              transaction.paid_at,
                                                          ).toLocaleDateString(
                                                              'id-ID',
                                                              {
                                                                  weekday:
                                                                      'long',
                                                                  year: 'numeric',
                                                                  month: 'long',
                                                                  day: 'numeric',
                                                                  hour: '2-digit',
                                                                  minute: '2-digit',
                                                              },
                                                          )
                                                        : new Date().toLocaleDateString(
                                                              'id-ID',
                                                              {
                                                                  weekday:
                                                                      'long',
                                                                  year: 'numeric',
                                                                  month: 'long',
                                                                  day: 'numeric',
                                                                  hour: '2-digit',
                                                                  minute: '2-digit',
                                                              },
                                                          )}
                                                </span>
                                            </div>

                                            <div className="flex justify-between">
                                                <span className="text-gray-600">
                                                    Transaction Type
                                                </span>
                                                <Badge
                                                    variant="outline"
                                                    className="capitalize"
                                                >
                                                    {transaction?.type?.replace(
                                                        '_',
                                                        ' ',
                                                    ) || 'Payment'}
                                                </Badge>
                                            </div>

                                            <Separator className="my-2" />

                                            <div className="flex justify-between text-2xl font-bold">
                                                <span>Total Paid</span>
                                                <span className="bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                                                    Rp{' '}
                                                    {transaction?.total_amount?.toLocaleString(
                                                        'id-ID',
                                                    )}
                                                </span>
                                            </div>
                                        </div>
                                    </motion.div>

                                    {/* Quick Actions */}
                                    <motion.div variants={fadeIn}>
                                        <h3 className="mb-3 flex items-center gap-2 font-semibold">
                                            <Sparkles className="h-4 w-4" />
                                            Quick Actions
                                        </h3>
                                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                                            <Button
                                                variant="outline"
                                                className="h-auto flex-col gap-1 py-3 hover:border-green-500 hover:text-green-600"
                                                onClick={handlePrint}
                                            >
                                                <Printer className="h-5 w-5" />
                                                <span className="text-xs">
                                                    Print
                                                </span>
                                            </Button>

                                            <Button
                                                variant="outline"
                                                className="h-auto flex-col gap-1 py-3 hover:border-blue-500 hover:text-blue-600"
                                                onClick={handleCopyInvoice}
                                            >
                                                <Copy className="h-5 w-5" />
                                                <span className="text-xs">
                                                    {copied
                                                        ? 'Copied!'
                                                        : 'Copy'}
                                                </span>
                                            </Button>

                                            <Button
                                                variant="outline"
                                                className="h-auto flex-col gap-1 py-3 hover:border-purple-500 hover:text-purple-600"
                                                onClick={handleDownloadReceipt}
                                            >
                                                <Download className="h-5 w-5" />
                                                <span className="text-xs">
                                                    Download
                                                </span>
                                            </Button>

                                            <Button
                                                variant="outline"
                                                className="h-auto flex-col gap-1 py-3 hover:border-orange-500 hover:text-orange-600"
                                                onClick={handleShare}
                                            >
                                                <Share2 className="h-5 w-5" />
                                                <span className="text-xs">
                                                    Share
                                                </span>
                                            </Button>
                                        </div>
                                    </motion.div>

                                    {/* QR Code for Daily Visitor */}
                                    {transaction?.type === 'daily_visitor' &&
                                        transaction?.qr_code && (
                                            <motion.div variants={fadeIn}>
                                                <h3 className="mb-3 flex items-center gap-2 font-semibold">
                                                    <QrCode className="h-4 w-4" />
                                                    QR Code Check-in
                                                </h3>
                                                <div className="flex justify-center rounded-lg border-2 border-dashed bg-white p-6">
                                                    <div className="text-center">
                                                        <QrCode className="mx-auto h-32 w-32 text-gray-800" />
                                                        <p className="mt-2 text-sm text-gray-600">
                                                            Show this QR code at
                                                            the gym entrance
                                                        </p>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        )}

                                    {/* Navigation */}
                                    <motion.div
                                        variants={fadeIn}
                                        className="pt-6"
                                    >
                                        <Button
                                            asChild
                                            className="h-12 w-full gap-2 bg-gradient-to-r from-green-600 to-emerald-600 text-lg hover:from-green-700 hover:to-emerald-700"
                                        >
                                            <Link href="/kasir">
                                                Back to Kasir Dashboard
                                                <ArrowRight className="h-5 w-5" />
                                            </Link>
                                        </Button>
                                    </motion.div>

                                    {/* Footer */}
                                    <motion.div
                                        variants={fadeIn}
                                        className="pt-4 text-center text-sm text-gray-500"
                                    >
                                        <p>
                                            This receipt has been recorded in
                                            our system.
                                        </p>
                                        <p>
                                            Please keep this information for
                                            your records.
                                        </p>
                                        <p className="mt-2 text-xs text-gray-400">
                                            Transaction ID: {transaction?.id} •{' '}
                                            {new Date().toLocaleString()}
                                        </p>
                                    </motion.div>
                                </motion.div>
                            </CardContent>
                        </Card>
                    </motion.div>
                </div>
            </div>

            {/* Print Styles */}
            <style>
                {`
                    @media print {
                        .no-print {
                            display: none !important;
                        }
                        body {
                            background: white;
                        }
                        .print-only {
                            display: block !important;
                        }
                    }
                `}
            </style>
        </AppLayout>
    );
}
