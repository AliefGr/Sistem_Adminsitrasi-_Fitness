// resources/js/Pages/Payment/Pending.tsx
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, usePage } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { ArrowRight, Clock, Home, Loader2, RefreshCw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { route } from 'ziggy-js';

interface PendingProps {
    transaction: any;
    member?: any;
    order_id?: string;
    message?: string;
}

export default function Pending({ transaction, member, order_id, message }: PendingProps) {
    const { auth } = usePage<any>().props;
    const [seconds, setSeconds] = useState(30);

    useEffect(() => {
        const timer = setInterval(() => {
            setSeconds((prev) => (prev > 0 ? prev - 1 : 0));
        }, 1000);

        if (seconds === 0) {
            window.location.reload();
        }

        return () => clearInterval(timer);
    }, [seconds]);

    const isStaff = auth?.user?.roles?.some((role: string) =>
        ['super-admin', 'admin', 'kasir'].includes(role),
    );
    const isMember = auth?.user?.roles?.includes('member');

    const getRedirectLink = () => {
        if (isStaff) return '/kasir';
        if (isMember) return '/member/transactions';
        return '/dashboard';
    };

    return (
        <AppLayout>
            <Head title="Pembayaran Tertunda" />

            <div className="flex min-h-[calc(100vh-64px)] items-center justify-center bg-gray-50/50 p-4 dark:bg-gray-950">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="w-full max-w-md"
                >
                    <Card className="border-none shadow-2xl dark:bg-gray-900">
                        <CardContent className="p-8">
                            {/* Pending Icon */}
                            <div className="mb-6 flex justify-center">
                                <motion.div
                                    animate={{ 
                                        rotate: 360,
                                        scale: [1, 1.1, 1]
                                    }}
                                    transition={{ 
                                        rotate: { duration: 4, repeat: Infinity, ease: "linear" },
                                        scale: { duration: 2, repeat: Infinity, ease: "easeInOut" }
                                    }}
                                    className="flex h-20 w-20 items-center justify-center rounded-full bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400"
                                >
                                    <Clock className="h-10 w-10" />
                                </motion.div>
                            </div>

                            <div className="mb-8 text-center">
                                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                                    Menunggu Pembayaran
                                </h1>
                                <p className="mt-2 text-gray-500 dark:text-gray-400">
                                    {transaction?.transaction_code || order_id}
                                </p>
                            </div>

                            {/* Status Message */}
                            <div className="mb-8 space-y-4 rounded-2xl bg-amber-50 p-6 dark:bg-amber-900/10">
                                <p className="text-center text-sm leading-relaxed text-amber-800 dark:text-amber-300">
                                    {message || 'Pembayaran Anda sedang diproses. Silakan selesaikan pembayaran melalui aplikasi atau merchant yang Anda pilih.'}
                                </p>
                                
                                <div className="flex items-center justify-center gap-2 text-xs font-medium text-amber-600 dark:text-amber-400">
                                    <Loader2 className="h-3 w-3 animate-spin" />
                                    Mengecek status dalam {seconds} detik...
                                </div>
                            </div>

                            {/* Main Info */}
                            <div className="mb-8 space-y-3 px-2">
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-500 dark:text-gray-400">Nama</span>
                                    <span className="font-semibold text-gray-900 dark:text-white">
                                        {transaction?.customer_name || member?.name || 'Pelanggan'}
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-500 dark:text-gray-400">Total Tagihan</span>
                                    <span className="font-bold text-gray-900 dark:text-white">
                                        Rp {transaction?.total_amount?.toLocaleString('id-ID')}
                                    </span>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="grid grid-cols-1 gap-3">
                                <Button
                                    onClick={() => window.location.reload()}
                                    className="h-12 w-full gap-2 bg-amber-600 hover:bg-amber-700 text-white"
                                >
                                    <RefreshCw className="h-4 w-4" />
                                    Cek Status Sekarang
                                </Button>
                                <Button
                                    asChild
                                    variant="outline"
                                    className="h-12 w-full gap-2"
                                >
                                    <Link href={getRedirectLink()}>
                                        <Home className="h-4 w-4" />
                                        {isMember ? 'Kembali ke Riwayat Transaksi' : (isStaff ? 'Kembali ke Kasir' : 'Kembali ke Beranda')}
                                    </Link>
                                </Button>
                            </div>

                            <p className="mt-6 text-center text-xs text-gray-400 dark:text-gray-500">
                                Halaman ini akan diperbarui secara otomatis setelah pembayaran berhasil dikonfirmasi.
                            </p>
                        </CardContent>
                    </Card>
                </motion.div>
            </div>
        </AppLayout>
    );
}
