// resources/js/Pages/Payment/Error.tsx
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, usePage } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { ArrowLeft, Home, RefreshCw, XCircle } from 'lucide-react';

interface ErrorProps {
    order_id?: string;
    message?: string;
    error?: string;
    transaction?: {
        id?: number;
        type?: string;
        transaction_code?: string;
        total_amount?: number;
    };
}

export default function Error({
    order_id,
    message,
    error,
    transaction,
}: ErrorProps) {
    const { auth } = usePage<any>().props;
    const displayMessage = message || error || 'Terjadi kesalahan saat memproses pembayaran.';
    const displayCode = transaction?.transaction_code || order_id;

    const isStaff = auth?.user?.roles?.some((role: string) =>
        ['super-admin', 'admin', 'kasir'].includes(role),
    );

    const getRedirectLink = () => {
        if (!isStaff) return '/dashboard';

        const type = transaction?.type;
        if (type === 'member_registration') return '/kasir?tab=register';
        if (type === 'daily_visitor') return '/kasir?tab=daily';
        if (type === 'member_renewal') return '/kasir?tab=renew';
        return '/kasir';
    };

    const getRetryLink = () => {
        if (transaction?.id) {
            return `/payments/${transaction.id}/retry`;
        }
        return getRedirectLink();
    };

    return (
        <AppLayout>
            <Head title="Pembayaran Gagal" />

            <div className="flex min-h-[calc(100vh-64px)] items-center justify-center bg-gray-50/50 p-4 dark:bg-gray-950">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="w-full max-w-md"
                >
                    <Card className="border-none shadow-2xl dark:bg-gray-900">
                        <CardContent className="p-8">
                            {/* Error Icon */}
                            <div className="mb-6 flex justify-center">
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ type: 'spring', damping: 12 }}
                                    className="flex h-20 w-20 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400"
                                >
                                    <XCircle className="h-10 w-10" />
                                </motion.div>
                            </div>

                            <div className="mb-8 text-center">
                                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                                    Pembayaran Gagal
                                </h1>
                                {displayCode && (
                                    <p className="mt-2 text-gray-500 dark:text-gray-400">
                                        {displayCode}
                                    </p>
                                )}
                            </div>

                            {/* Error Message */}
                            <div className="mb-8 space-y-3 rounded-2xl bg-red-50 p-6 dark:bg-red-900/10">
                                <p className="text-center text-sm leading-relaxed text-red-800 dark:text-red-300">
                                    {displayMessage}
                                </p>
                            </div>

                            {/* Transaction Info */}
                            {transaction?.total_amount && (
                                <div className="mb-8 space-y-3 px-2">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-500 dark:text-gray-400">Total Tagihan</span>
                                        <span className="font-bold text-gray-900 dark:text-white">
                                            Rp {transaction.total_amount.toLocaleString('id-ID')}
                                        </span>
                                    </div>
                                </div>
                            )}

                            {/* Actions */}
                            <div className="grid grid-cols-2 gap-3">
                                <Button
                                    asChild
                                    className="h-12 w-full gap-2 bg-gray-900 hover:bg-gray-800 dark:bg-white dark:text-black dark:hover:bg-gray-200"
                                >
                                    <Link href={getRedirectLink()}>
                                        <RefreshCw className="h-4 w-4" />
                                        Coba Lagi
                                    </Link>
                                </Button>
                                <Button
                                    asChild
                                    variant="outline"
                                    className="h-12 w-full gap-2"
                                >
                                    <Link href="/kasir">
                                        <Home className="h-4 w-4" />
                                        Kembali
                                    </Link>
                                </Button>
                            </div>

                            <p className="mt-6 text-center text-xs text-gray-400 dark:text-gray-500">
                                Jika masalah ini terus terjadi, silakan hubungi admin untuk bantuan.
                            </p>
                        </CardContent>
                    </Card>
                </motion.div>
            </div>
        </AppLayout>
    );
}
