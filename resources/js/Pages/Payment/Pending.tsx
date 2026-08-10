// resources/js/Pages/Payment/Pending.tsx
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { AlertCircle, Clock, Home, Loader2, RefreshCw, ShoppingCart } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { route } from 'ziggy-js';

interface PendingProps {
    transaction: any;
    member?: any;
    order_id?: string;
    message?: string;
}

export default function Pending({ transaction, member, order_id, message }: PendingProps) {
    const { auth } = usePage<any>().props;

    // ── Countdown dari expired_at (15 menit) ────────────────────────────
    const getSecondsLeft = useCallback(() => {
        if (!transaction?.expired_at) return 15 * 60;
        const expiredAt = new Date(transaction.expired_at).getTime();
        const now = Date.now();
        return Math.max(0, Math.floor((expiredAt - now) / 1000));
    }, [transaction?.expired_at]);

    const [secondsLeft, setSecondsLeft] = useState(getSecondsLeft);
    const [isExpired, setIsExpired] = useState(() => getSecondsLeft() <= 0);
    const [isCheckingStatus, setIsCheckingStatus] = useState(false);
    const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

    // Countdown tick setiap 1 detik
    useEffect(() => {
        if (isExpired) return;

        const tick = setInterval(() => {
            const s = getSecondsLeft();
            setSecondsLeft(s);
            if (s <= 0) {
                setIsExpired(true);
                clearInterval(tick);
            }
        }, 1000);

        return () => clearInterval(tick);
    }, [isExpired, getSecondsLeft]);

    // Auto-redirect ke error page setelah expired + delay 3 detik
    useEffect(() => {
        if (!isExpired) return;
        const timeout = setTimeout(() => {
            router.visit(route('payment.error', transaction.id));
        }, 3000);
        return () => clearTimeout(timeout);
    }, [isExpired]);

    // AJAX polling setiap 15 detik untuk cek apakah sudah dibayar
    const checkStatus = useCallback(async () => {
        if (isCheckingStatus) return;
        setIsCheckingStatus(true);
        try {
            const res = await fetch(route('payment.verify', transaction.id), {
                headers: { Accept: 'application/json' },
            });
            const data = await res.json();
            if (data?.transaction?.status === 'completed') {
                router.visit(route('payment.success', transaction.id));
            } else if (['expired', 'failed', 'cancelled'].includes(data?.transaction?.status)) {
                router.visit(route('payment.error', transaction.id));
            }
        } catch {
            // network error — abaikan, coba lagi nanti
        } finally {
            setIsCheckingStatus(false);
        }
    }, [transaction.id, isCheckingStatus]);

    useEffect(() => {
        if (isExpired) return;
        pollRef.current = setInterval(checkStatus, 15_000);
        return () => { if (pollRef.current) clearInterval(pollRef.current); };
    }, [isExpired, checkStatus]);

    // Format detik → HH:MM:SS atau MM:SS
    const formatTime = (s: number) => {
        if (s >= 3600) {
            const h   = Math.floor(s / 3600).toString().padStart(2, '0');
            const m   = Math.floor((s % 3600) / 60).toString().padStart(2, '0');
            const sec = (s % 60).toString().padStart(2, '0');
            return `${h}:${m}:${sec}`;
        }
        const m   = Math.floor(s / 60).toString().padStart(2, '0');
        const sec = (s % 60).toString().padStart(2, '0');
        return `${m}:${sec}`;
    };

    // Label satuan waktu untuk konteks
    const getTimeLabel = (s: number) => {
        if (s >= 3600) return 'jam : menit : detik';
        return 'menit : detik';
    };

    const isUrgent = secondsLeft <= 300 && !isExpired; // merah saat < 5 menit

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
            <Head title="Menunggu Pembayaran" />

            <div className="flex min-h-[calc(100vh-64px)] items-center justify-center bg-gray-50/50 p-4 dark:bg-gray-950">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="w-full max-w-md"
                >
                    <Card className="border-none shadow-2xl dark:bg-gray-900">
                        <CardContent className="p-8">
                            {/* Icon */}
                            <div className="mb-6 flex justify-center">
                                {isExpired ? (
                                    <motion.div
                                        initial={{ scale: 0.8 }}
                                        animate={{ scale: 1 }}
                                        className="flex h-20 w-20 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400"
                                    >
                                        <AlertCircle className="h-10 w-10" />
                                    </motion.div>
                                ) : (
                                    <motion.div
                                        animate={{ scale: [1, 1.08, 1] }}
                                        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                                        className={`flex h-20 w-20 items-center justify-center rounded-full ${
                                            isUrgent
                                                ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400'
                                                : 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400'
                                        }`}
                                    >
                                        <Clock className="h-10 w-10" />
                                    </motion.div>
                                )}
                            </div>

                            {/* Title */}
                            <div className="mb-6 text-center">
                                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {isExpired ? 'Waktu Pembayaran Habis' : 'Menunggu Pembayaran'}
                                </h1>
                                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                    {transaction?.transaction_code || order_id}
                                </p>
                            </div>

                            {/* Countdown Timer */}
                            {!isExpired ? (
                                <div className={`mb-6 rounded-2xl p-5 text-center ${
                                    isUrgent
                                        ? 'bg-red-50 dark:bg-red-900/10'
                                        : 'bg-amber-50 dark:bg-amber-900/10'
                                }`}>
                                    <p className={`mb-1 text-xs font-semibold uppercase tracking-widest ${
                                        isUrgent ? 'text-red-500' : 'text-amber-600 dark:text-amber-400'
                                    }`}>
                                        Selesaikan pembayaran dalam
                                    </p>
                                    <div className={`text-5xl font-black tabular-nums tracking-tight ${
                                        isUrgent ? 'text-red-600 dark:text-red-400' : 'text-amber-600 dark:text-amber-400'
                                    }`}>
                                        {formatTime(secondsLeft)}
                                    </div>
                                    {/* Label satuan waktu agar tidak membingungkan */}
                                    <p className={`mt-1 text-[10px] font-medium tracking-widest ${
                                        isUrgent ? 'text-red-400' : 'text-amber-400 dark:text-amber-500'
                                    }`}>
                                        {getTimeLabel(secondsLeft)}
                                    </p>
                                    <p className="mt-2 text-xs text-gray-400 dark:text-gray-500">
                                        Transaksi akan otomatis dibatalkan jika waktu habis
                                    </p>
                                </div>
                            ) : (
                                <div className="mb-6 rounded-2xl bg-red-50 p-5 text-center dark:bg-red-900/10">
                                    <p className="text-sm font-semibold text-red-600 dark:text-red-400">
                                        Transaksi ini telah kedaluwarsa (expired).
                                    </p>
                                    <p className="mt-1 text-xs text-red-400">
                                        Mengalihkan ke halaman error dalam 3 detik...
                                    </p>
                                </div>
                            )}

                            {/* Info Rows */}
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
                                        Rp {Number(transaction?.total_amount).toLocaleString('id-ID')}
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-500 dark:text-gray-400">Status</span>
                                    <span className={`font-semibold ${isExpired ? 'text-red-500' : 'text-amber-500'}`}>
                                        {isExpired ? '⏱ Expired' : '⏳ Menunggu Pembayaran'}
                                    </span>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="grid grid-cols-1 gap-3">
                                {!isExpired && (
                                    <>
                                        <Button asChild className="h-12 w-full gap-2 bg-amber-600 hover:bg-amber-700 text-white">
                                            <Link href={route('payment.checkout', transaction.id)}>
                                                <ShoppingCart className="h-4 w-4" />
                                                Lanjutkan Pembayaran
                                            </Link>
                                        </Button>
                                        <Button
                                            onClick={checkStatus}
                                            disabled={isCheckingStatus}
                                            variant="outline"
                                            className="h-12 w-full gap-2"
                                        >
                                            {isCheckingStatus
                                                ? <Loader2 className="h-4 w-4 animate-spin" />
                                                : <RefreshCw className="h-4 w-4" />
                                            }
                                            Cek Status Pembayaran
                                        </Button>
                                    </>
                                )}

                                {/* Retry untuk transaksi expired */}
                                {isExpired && transaction?.id && (
                                    <Button asChild className="h-12 w-full gap-2 bg-blue-600 hover:bg-blue-700 text-white">
                                        <Link href={route('payments.retry', transaction.id)} method="post" as="button">
                                            <RefreshCw className="h-4 w-4" />
                                            Buat Pembayaran Baru
                                        </Link>
                                    </Button>
                                )}

                                <Button asChild variant="outline" className="h-12 w-full gap-2">
                                    <Link href={getRedirectLink()}>
                                        <Home className="h-4 w-4" />
                                        {isMember ? 'Riwayat Transaksi' : isStaff ? 'Kembali ke Kasir' : 'Beranda'}
                                    </Link>
                                </Button>
                            </div>

                            {!isExpired && (
                                <p className="mt-5 text-center text-xs text-gray-400 dark:text-gray-500">
                                    Status dicek otomatis setiap 15 detik
                                </p>
                            )}
                        </CardContent>
                    </Card>
                </motion.div>
            </div>
        </AppLayout>
    );
}
