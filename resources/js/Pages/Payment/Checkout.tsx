// resources/js/Pages/Payment/Checkout.tsx
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import AppLayout from '@/layouts/app-layout';
import { Head, router, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    AlertTriangle,
    ArrowLeft,
    CreditCard,
    Loader2,
    RefreshCw,
    Wallet,
    XCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

declare global {
    interface Window {
        snap: any;
    }
}

// Tipe untuk props
interface PageProps {
    snap_token: string;
    client_key: string;
    order_id: string;
    transaction_id: number;
    transaction_code?: string;
    type?: 'member_registration' | 'member_renewal' | 'daily_visitor';
    is_production?: boolean;
    customer_name?: string;
    total_amount?: number;
    plan_name?: string;
}

export default function Checkout() {
    const { props } = usePage<any>();

    // State management
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [retryCount, setRetryCount] = useState(0);
    const [snapLoaded, setSnapLoaded] = useState(false);
    const [showManual, setShowManual] = useState(false);
    const [paymentStatus, setPaymentStatus] = useState<
        'idle' | 'processing' | 'success' | 'error'
    >('idle');
    const [popupOpen, setPopupOpen] = useState(false);
    const [showBackDialog, setShowBackDialog] = useState(false);

    // Validasi props di awal
    useEffect(() => {
        if (!props.snap_token) {
            setError(
                'Token pembayaran tidak tersedia. Silakan buat transaksi ulang.',
            );
            setLoading(false);
            return;
        }

        if (!props.client_key) {
            setError('Konfigurasi payment gateway tidak lengkap.');
            setLoading(false);
            return;
        }

        if (!props.transaction_id) {
            setError('ID transaksi tidak ditemukan.');
            setLoading(false);
            return;
        }
    }, [props]);

    // Function to load Midtrans script
    const loadMidtransScript = () => {
        return new Promise((resolve, reject) => {
            // Cek apakah sudah ada
            if (window.snap) {
                setSnapLoaded(true);
                resolve(true);
                return;
            }

            // Cek apakah script sudah ditambahkan
            const existingScript = document.querySelector(
                `script[src*="midtrans.com/snap/snap.js"]`,
            );
            if (existingScript) {
                // Tunggu sampai load
                existingScript.addEventListener('load', () => {
                    setSnapLoaded(true);
                    resolve(true);
                });
                existingScript.addEventListener('error', reject);
                return;
            }

            // Buat script baru
            const script = document.createElement('script');
            const baseUrl = props.is_production
                ? 'https://app.midtrans.com/snap/snap.js'
                : 'https://app.sandbox.midtrans.com/snap/snap.js';

            script.src = baseUrl;
            script.setAttribute('data-client-key', props.client_key);
            script.async = true;

            script.onload = () => {
                console.log('✅ Midtrans Snap.js loaded');
                setSnapLoaded(true);
                resolve(true);
            };

            script.onerror = (err) => {
                console.error('❌ Failed to load Midtrans Snap.js', err);
                reject(new Error('Gagal memuat payment gateway'));
            };

            document.head.appendChild(script);
        });
    };

    // Function to handle payment
    const handlePayment = async () => {
        if (paymentStatus === 'processing' || popupOpen) return;

        setPaymentStatus('processing');
        setError(null);

        try {
            // Validasi token
            if (!props.snap_token) {
                throw new Error('Token pembayaran tidak tersedia');
            }

            // Pastikan snap sudah ready
            if (!window.snap) {
                // Coba load ulang
                await loadMidtransScript();

                // Tunggu sebentar
                await new Promise((resolve) => setTimeout(resolve, 1000));

                if (!window.snap) {
                    throw new Error(
                        'Sistem pembayaran belum siap. Silakan refresh.',
                    );
                }
            }

            // Panggil Snap — snap.pay() sudah membuat overlay sendiri
            setPopupOpen(true);
            window.snap.pay(props.snap_token, {
                onSuccess: function (result: any) {
                    console.log('✅ Payment success:', result);
                    toast.success('Pembayaran berhasil! Mengalihkan...');
                    setPopupOpen(false);
                    window.location.href = `/payment/${props.transaction_id}/success`;
                },
                onPending: function (result: any) {
                    console.log('⏳ Payment pending:', result);
                    toast.info('Pembayaran sedang diproses...');
                    setPopupOpen(false);
                    window.location.href = `/payment/${props.transaction_id}/pending`;
                },
                onError: function (result: any) {
                    console.error('❌ Payment error:', result);
                    const errorMessage =
                        result.status_message || 'Terjadi kesalahan';
                    setPopupOpen(false);
                    handlePaymentError(errorMessage, result.status_code);
                },
                onClose: function () {
                    console.log('❌ Payment popup closed by user');
                    setPaymentStatus('idle');
                    setPopupOpen(false);

                    // Redirect ke halaman Pending
                    toast.info('Pembayaran belum selesai. Mengarahkan ke halaman pending...');
                    window.location.href = `/payment/${props.transaction_id}/pending`;
                },
            });

            setLoading(false);
        } catch (err: any) {
            console.error('❌ Payment initialization error:', err);
            handlePaymentError(err.message || 'Gagal memproses pembayaran');
        }
    };

    // Function to handle payment errors with retry
    const handlePaymentError = (message: string, code?: string) => {
        const friendlyMessage = getFriendlyErrorMessage(code, message);
        setError(friendlyMessage);
        setPaymentStatus('error');

        // Retry logic
        if (retryCount < 3) {
            const newCount = retryCount + 1;
            setRetryCount(newCount);

            toast.error(`Gagal (${newCount}/3). Coba lagi?`, {
                action: {
                    label: 'Ulangi',
                    onClick: () => {
                        setError(null);
                        handlePayment();
                    },
                },
            });
        } else {
            setShowManual(true);
            toast.error('Silakan gunakan metode pembayaran manual.');
        }
    };

    // Function to get friendly error message
    const getFriendlyErrorMessage = (
        code?: string,
        defaultMsg?: string,
    ): string => {
        const messages: Record<string, string> = {
            deny: 'Pembayaran ditolak oleh bank. Silakan gunakan kartu lain atau metode lain.',
            expire: 'Waktu pembayaran habis. Silakan buat transaksi baru.',
            cancel: 'Pembayaran dibatalkan.',
            fraud: 'Transaksi dicurigai fraud. Silakan hubungi bank Anda.',
            '401': 'Unauthorized. Token tidak valid.',
            '404': 'Transaksi tidak ditemukan. Silakan buat ulang.',
            '500': 'Kesalahan server. Silakan coba beberapa saat lagi.',
            network: 'Koneksi terputus. Periksa koneksi internet Anda.',
        };

        if (code && messages[code]) return messages[code];

        // Default message
        return defaultMsg || 'Pembayaran gagal. Silakan coba lagi.';
    };

    // Function to get redirect path based on type and user role
    const { auth } = usePage<any>().props;
    const isMember = auth?.user?.roles?.includes('member');

    const getRedirectPath = (type?: PageProps['type']): string => {
        // Member diarahkan ke riwayat transaksi, bukan kasir
        if (isMember) return '/member/transactions';

        const paths: Record<NonNullable<PageProps['type']>, string> = {
            member_registration: '/kasir?tab=register',
            member_renewal: '/kasir?tab=renew',
            daily_visitor: '/kasir?tab=daily',
        };
        const t: NonNullable<PageProps['type']> = (type ??
            'member_renewal') as NonNullable<PageProps['type']>;
        return paths[t] || '/kasir';
    };

    // Format label tipe transaksi
    const getTypeLabel = (type?: string) => {
        const labels: Record<string, string> = {
            member_registration: 'Registrasi Member',
            member_renewal: 'Perpanjangan Member',
            daily_visitor: 'Pengunjung Harian',
        };
        return labels[type || ''] || type || '-';
    };

    // Initialize payment on load
    useEffect(() => {
        const init = async () => {
            try {
                // Load Midtrans script
                await loadMidtransScript();

                // Small delay untuk stabilisasi
                await new Promise((resolve) => setTimeout(resolve, 1000));

                // Ready for manual start
                setLoading(false);
            } catch (err: any) {
                console.error('Initialization error:', err);
                setError(err.message || 'Gagal memulai payment gateway');
                setLoading(false);
            }
        };

        init();
    }, []);

    // RENDER ERROR PAGE
    if (error && !showManual) {
        return (
            <AppLayout>
                <Head title="Pembayaran Error" />
                <div className="flex min-h-[calc(100vh-64px)] items-center justify-center bg-gray-50/50 p-4 dark:bg-gray-950">
                    <Card className="w-full max-w-md border-none shadow-2xl dark:bg-gray-900">
                        <CardContent className="p-8">
                            <div className="mb-6 flex justify-center">
                                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
                                    <XCircle className="h-8 w-8 text-red-600 dark:text-red-400" />
                                </div>
                            </div>

                            <h2 className="mb-2 text-center text-xl font-bold text-gray-900 dark:text-white">
                                Gagal Memproses Pembayaran
                            </h2>

                            <div className="mb-6 rounded-2xl bg-red-50 p-4 dark:bg-red-900/10">
                                <p className="text-center text-sm text-red-700 dark:text-red-300">{error}</p>
                            </div>

                            <div className="flex gap-3">
                                <Button
                                    variant="outline"
                                    className="flex-1"
                                    onClick={() =>
                                        router.visit(
                                            getRedirectPath(
                                                props.type || 'member_renewal',
                                            ),
                                        )
                                    }
                                >
                                    <ArrowLeft className="mr-2 h-4 w-4" />
                                    Kembali
                                </Button>

                                <Button
                                    className="flex-1"
                                    onClick={() => window.location.reload()}
                                >
                                    <RefreshCw className="mr-2 h-4 w-4" />
                                    Coba Lagi
                                </Button>
                            </div>

                            <Button
                                variant="ghost"
                                className="mt-3 w-full text-muted-foreground"
                                onClick={() => setShowManual(true)}
                            >
                                Lihat Metode Pembayaran Manual
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </AppLayout>
        );
    }

    // RENDER MANUAL PAYMENT PAGE
    if (showManual) {
        return (
            <AppLayout>
                <Head title="Pembayaran Manual" />
                <div className="flex min-h-[calc(100vh-64px)] items-center justify-center bg-gray-50/50 p-4 dark:bg-gray-950">
                    <Card className="w-full max-w-md border-none shadow-2xl dark:bg-gray-900">
                        <CardContent className="p-8">
                            <div className="mb-6 flex justify-center">
                                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/30">
                                    <Wallet className="h-8 w-8 text-blue-600 dark:text-blue-400" />
                                </div>
                            </div>

                            <h2 className="mb-6 text-center text-xl font-bold text-gray-900 dark:text-white">
                                Pembayaran Manual
                            </h2>

                            <div className="space-y-4">
                                <Alert>
                                    <Wallet className="h-4 w-4" />
                                    <AlertTitle>Transfer Bank</AlertTitle>
                                    <AlertDescription>
                                        <div className="mt-2 space-y-3">
                                            <div className="rounded-lg bg-gray-50 p-3 dark:bg-gray-800">
                                                <p className="text-sm text-gray-600 dark:text-gray-400">BCA</p>
                                                <p className="font-mono font-bold">1234567890</p>
                                            </div>
                                            <div className="rounded-lg bg-gray-50 p-3 dark:bg-gray-800">
                                                <p className="text-sm text-gray-600 dark:text-gray-400">Mandiri</p>
                                                <p className="font-mono font-bold">1234567890</p>
                                            </div>
                                            <div className="rounded-lg bg-gray-50 p-3 dark:bg-gray-800">
                                                <p className="text-sm text-gray-600 dark:text-gray-400">a.n.</p>
                                                <p className="font-mono font-bold">Bandy Gym Indonesia</p>
                                            </div>
                                        </div>
                                    </AlertDescription>
                                </Alert>

                                <Alert>
                                    <CreditCard className="h-4 w-4" />
                                    <AlertTitle>Cash di Tempat</AlertTitle>
                                    <AlertDescription>
                                        Bayar langsung di kasir Bandy Gym
                                    </AlertDescription>
                                </Alert>

                                <div className="rounded-2xl bg-blue-50 p-4 dark:bg-blue-900/10">
                                    <p className="text-sm font-medium text-blue-700 dark:text-blue-300">
                                        Konfirmasi Pembayaran
                                    </p>
                                    <p className="mt-1 text-sm text-blue-600 dark:text-blue-400">
                                        Setelah transfer, konfirmasi ke WhatsApp:
                                    </p>
                                    <p className="font-bold text-blue-800 dark:text-blue-200">
                                        0812-3456-7890
                                    </p>
                                </div>
                            </div>

                            <div className="mt-6 flex gap-3">
                                <Button
                                    variant="outline"
                                    className="flex-1"
                                    onClick={() =>
                                        router.visit(
                                            getRedirectPath(
                                                props.type || 'member_renewal',
                                            ),
                                        )
                                    }
                                >
                                    Kembali ke Kasir
                                </Button>
                                <Button
                                    className="flex-1 bg-green-600 hover:bg-green-700"
                                    onClick={() => {
                                        setShowManual(false);
                                        setError(null);
                                        setRetryCount(0);
                                    }}
                                >
                                    Coba Online Lagi
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </AppLayout>
        );
    }

    // RENDER MAIN CHECKOUT PAGE
    return (
        <AppLayout>
            <Head title="Pembayaran" />
            <div className="flex min-h-[calc(100vh-64px)] items-center justify-center bg-gray-50/50 p-4 dark:bg-gray-950">
                <div className="w-full max-w-md">
                    <Card className="border-none shadow-2xl dark:bg-gray-900">
                        <CardContent className="p-8">
                            {paymentStatus === 'processing' ? (
                                <>
                                    <div className="mb-6 flex justify-center">
                                        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/30">
                                            <Loader2 className="h-8 w-8 animate-spin text-blue-600 dark:text-blue-400" />
                                        </div>
                                    </div>
                                    <h2 className="mb-2 text-center text-xl font-bold text-gray-900 dark:text-white">
                                        Memproses Pembayaran...
                                    </h2>
                                    <p className="mb-6 text-center text-gray-500 dark:text-gray-400">
                                        Mohon tunggu, jangan tutup halaman ini.
                                    </p>
                                    <Button
                                        onClick={() => {
                                            setShowManual(true);
                                            setPaymentStatus('idle');
                                        }}
                                        variant="ghost"
                                        className="w-full text-muted-foreground"
                                    >
                                        Gunakan Pembayaran Manual
                                    </Button>
                                </>
                            ) : (
                                <>
                                    {/* Icon */}
                                    <div className="mb-6 flex justify-center">
                                        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/30">
                                            <CreditCard className="h-8 w-8 text-blue-600 dark:text-blue-400" />
                                        </div>
                                    </div>

                                    <h2 className="mb-2 text-center text-xl font-bold text-gray-900 dark:text-white">
                                        Pembayaran Online
                                    </h2>
                                    <p className="mb-6 text-center text-sm text-gray-500 dark:text-gray-400">
                                        Klik tombol di bawah untuk memulai pembayaran.
                                    </p>

                                    {/* Ringkasan Transaksi */}
                                    <div className="mb-6 space-y-3 rounded-2xl bg-gray-50 p-5 dark:bg-gray-800/50">
                                        {props.customer_name && (
                                            <div className="flex justify-between text-sm">
                                                <span className="text-gray-500 dark:text-gray-400">Nama</span>
                                                <span className="font-semibold text-gray-900 dark:text-white">
                                                    {props.customer_name}
                                                </span>
                                            </div>
                                        )}
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-500 dark:text-gray-400">Layanan</span>
                                            <span className="font-semibold capitalize text-gray-900 dark:text-white">
                                                {getTypeLabel(props.type)}
                                            </span>
                                        </div>
                                        {props.total_amount && (
                                            <>
                                                <Separator className="dark:bg-gray-700" />
                                                <div className="flex justify-between text-lg font-bold">
                                                    <span className="text-gray-900 dark:text-white">Total</span>
                                                    <span className="text-blue-600 dark:text-blue-400">
                                                        Rp {props.total_amount.toLocaleString('id-ID')}
                                                    </span>
                                                </div>
                                            </>
                                        )}
                                    </div>

                                    {/* Actions */}
                                    <div className="flex gap-3">
                                        <Button
                                            onClick={handlePayment}
                                            disabled={!snapLoaded || popupOpen}
                                            className="flex-1 h-12 bg-blue-600 hover:bg-blue-700"
                                        >
                                            <CreditCard className="mr-2 h-4 w-4" />
                                            Bayar Sekarang
                                        </Button>
                                        <Button
                                            variant="outline"
                                            onClick={() => setShowBackDialog(true)}
                                            className="flex-1 h-12"
                                        >
                                            <ArrowLeft className="mr-2 h-4 w-4" />
                                            Kembali
                                        </Button>
                                    </div>
                                </>
                            )}

                            {/* Footer info */}
                            <div className="mt-6 space-y-1 text-center text-xs text-gray-400 dark:text-gray-500">
                                <p>Order: {props.order_id || props.transaction_code || '-'}</p>
                                {retryCount > 0 && (
                                    <p className="text-amber-500">
                                        Percobaan ke-{retryCount}/3
                                    </p>
                                )}
                            </div>

                            {loading && (
                                <Button
                                    onClick={() => window.location.reload()}
                                    variant="outline"
                                    className="mt-4 w-full"
                                >
                                    <RefreshCw className="mr-2 h-4 w-4" />
                                    Refresh Halaman
                                </Button>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Dialog Konfirmasi Kembali */}
                <AlertDialog open={showBackDialog} onOpenChange={setShowBackDialog}>
                    <AlertDialogContent className="max-w-sm">
                        <AlertDialogHeader>
                            <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900/30">
                                <AlertTriangle className="h-7 w-7 text-amber-600 dark:text-amber-400" />
                            </div>
                            <AlertDialogTitle className="text-center">
                                Yakin ingin kembali?
                            </AlertDialogTitle>
                            <AlertDialogDescription className="text-center text-sm leading-relaxed">
                                Transaksi Anda akan berstatus{' '}
                                <strong className="text-amber-600 dark:text-amber-400">Pending</strong>.
                                Anda dapat membayar ulang atau membatalkan transaksi ini di{' '}
                                <strong>Tab Pending</strong> pada halaman Kasir.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter className="gap-2 sm:gap-2">
                            <AlertDialogCancel className="flex-1 rounded-xl">
                                Tetap di Sini
                            </AlertDialogCancel>
                            <AlertDialogAction
                                onClick={() =>
                                    router.visit(
                                        getRedirectPath(props.type || 'member_renewal'),
                                    )
                                }
                                className="flex-1 rounded-xl bg-amber-600 text-white hover:bg-amber-700"
                            >
                                Ya, Kembali
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </div>
        </AppLayout>
    );
}
