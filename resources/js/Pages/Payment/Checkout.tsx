// resources/js/Pages/Payment/Checkout.tsx
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { Head, router, usePage } from '@inertiajs/react';
import axios from 'axios';
import {
    AlertCircle,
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
    type?: 'member_registration' | 'member_renewal' | 'daily_visitor';
    is_production?: boolean;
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

    // Function to suppress postMessage errors (disabled)
    const suppressPostMessageErrors = () => {};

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

            // Buat container untuk modal
            const container = document.createElement('div');
            container.id = 'midtrans-container';
            container.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: white;
                z-index: 9999;
            `;
            document.body.appendChild(container);

            // Panggil Snap
            setPopupOpen(true);
            window.snap.pay(props.snap_token, {
                onSuccess: function (result: any) {
                    console.log('✅ Payment success:', result);
                    toast.success('Pembayaran berhasil! Mengalihkan...');

                    // Cleanup
                    const container =
                        document.getElementById('midtrans-container');
                    if (container) container.remove();

                    // Redirect
                    setPopupOpen(false);
                    window.location.href = `/payment/${props.transaction_id}/success`;
                },
                onPending: function (result: any) {
                    console.log('⏳ Payment pending:', result);
                    toast.info('Pembayaran sedang diproses...');

                    // Cleanup
                    const container =
                        document.getElementById('midtrans-container');
                    if (container) container.remove();

                    // Redirect
                    setPopupOpen(false);
                    window.location.href = `/payment/${props.transaction_id}/pending`;
                },
                onError: function (result: any) {
                    console.error('❌ Payment error:', result);

                    // Cleanup
                    const container =
                        document.getElementById('midtrans-container');
                    if (container) container.remove();

                    // Parse error
                    const errorMessage =
                        result.status_message || 'Terjadi kesalahan';
                    setPopupOpen(false);
                    handlePaymentError(errorMessage, result.status_code);
                },
                onClose: function () {
                    console.log('❌ Payment popup closed by user');

                    // Cleanup
                    const container =
                        document.getElementById('midtrans-container');
                    if (container) container.remove();

                    setPaymentStatus('idle');
                    setPopupOpen(false);

                    // Tanyakan mau ke mana
                    const path = getRedirectPath(
                        props.type || 'member_renewal',
                    );

                    toast.warning('Pembayaran dibatalkan', {
                        description: 'Anda dapat mencoba lagi nanti.',
                        action: {
                            label: 'Kembali',
                            onClick: () => router.visit(path),
                        },
                    });

                    // Redirect otomatis setelah 3 detik
                    setTimeout(() => {
                        router.visit(path);
                    }, 3000);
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
                    label: 'Retry',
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

    // Function to refresh token
    const handleRefreshToken = async () => {
        try {
            toast.loading('Membuat ulang token pembayaran...');

            const response = await axios.post('/payment/refresh-token', {
                transaction_id: props.transaction_id,
            });

            if (response.data.success) {
                toast.success('Token berhasil dibuat ulang');
                // Reload page untuk dapat token baru
                window.location.reload();
            } else {
                throw new Error(
                    response.data.message || 'Gagal membuat ulang token',
                );
            }
        } catch (err: any) {
            toast.error(err.message || 'Gagal membuat ulang token');
        }
    };

    // Function to get redirect path based on type
    const getRedirectPath = (type?: PageProps['type']): string => {
        const paths: Record<NonNullable<PageProps['type']>, string> = {
            member_registration: '/kasir?tab=register',
            member_renewal: '/kasir?tab=renew',
            daily_visitor: '/kasir?tab=daily',
        };
        const t: NonNullable<PageProps['type']> = (type ??
            'member_renewal') as NonNullable<PageProps['type']>;
        return paths[t] || '/kasir';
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

        // Cleanup on unmount
        return () => {
            const container = document.getElementById('midtrans-container');
            if (container) container.remove();
        };
    }, []);

    // RENDER ERROR PAGE
    if (error && !showManual) {
        return (
            <AppLayout>
                <Head title="Payment Error" />
                <div className="flex min-h-screen items-center justify-center p-4">
                    <Card className="w-full max-w-md border-red-200">
                        <CardHeader>
                            <div className="flex items-center gap-2 text-red-600">
                                <XCircle className="h-5 w-5" />
                                <CardTitle>Error Pembayaran</CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <Alert variant="destructive">
                                <AlertCircle className="h-4 w-4" />
                                <AlertTitle>
                                    Gagal Memproses Pembayaran
                                </AlertTitle>
                                <AlertDescription>{error}</AlertDescription>
                            </Alert>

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
                                    onClick={handleRefreshToken}
                                >
                                    <RefreshCw className="mr-2 h-4 w-4" />
                                    Buat Ulang
                                </Button>
                            </div>

                            <Button
                                variant="ghost"
                                className="w-full"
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
                <Head title="Manual Payment" />
                <div className="flex min-h-screen items-center justify-center p-4">
                    <Card className="w-full max-w-md">
                        <CardHeader>
                            <CardTitle>Pembayaran Manual</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <Alert>
                                <Wallet className="h-4 w-4" />
                                <AlertTitle>Transfer Bank</AlertTitle>
                                <AlertDescription>
                                    <div className="mt-2 space-y-3">
                                        <div className="rounded-lg bg-gray-50 p-3">
                                            <p className="text-sm text-gray-600">
                                                BCA
                                            </p>
                                            <p className="font-mono font-bold">
                                                1234567890
                                            </p>
                                        </div>
                                        <div className="rounded-lg bg-gray-50 p-3">
                                            <p className="text-sm text-gray-600">
                                                Mandiri
                                            </p>
                                            <p className="font-mono font-bold">
                                                1234567890
                                            </p>
                                        </div>
                                        <div className="rounded-lg bg-gray-50 p-3">
                                            <p className="text-sm text-gray-600">
                                                a.n.
                                            </p>
                                            <p className="font-mono font-bold">
                                                Bandy Gym Indonesia
                                            </p>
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

                            <div className="mt-4 rounded-lg bg-blue-50 p-4">
                                <p className="text-sm font-medium text-blue-700">
                                    Konfirmasi Pembayaran
                                </p>
                                <p className="mt-1 text-sm text-blue-600">
                                    Setelah transfer, konfirmasi ke WhatsApp:
                                </p>
                                <p className="font-bold text-blue-800">
                                    0812-3456-7890
                                </p>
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
                                    onClick={handleRefreshToken}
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

    // RENDER LOADING PAGE
    return (
        <AppLayout>
            <Head title="Payment Checkout" />
            <div className="flex min-h-screen items-center justify-center p-4">
                <div className="w-full max-w-md text-center">
                    <Card>
                        <CardContent className="pt-6 pb-6">
                            {paymentStatus === 'processing' ? (
                                <>
                                    <div className="mx-auto mb-6 h-16 w-16 animate-spin rounded-full border-b-2 border-blue-600"></div>
                                    <h2 className="mb-2 text-xl font-semibold text-gray-800">
                                        Memproses Pembayaran...
                                    </h2>
                                    <p className="mb-4 text-gray-600">
                                        Mohon tunggu, jangan tutup halaman ini.
                                    </p>
                                </>
                            ) : (
                                <>
                                    <Loader2 className="mx-auto mb-4 h-12 w-12 animate-spin text-blue-600" />
                                    <h2 className="mb-2 text-xl font-semibold text-gray-800">
                                        Menyiapkan Payment Gateway
                                    </h2>
                                    <p className="mb-4 text-gray-600">
                                        Klik tombol di bawah untuk memulai
                                        pembayaran.
                                    </p>
                                    <div className="mt-4 flex gap-3">
                                        <Button
                                            onClick={handlePayment}
                                            disabled={!snapLoaded || popupOpen}
                                            className="flex-1"
                                        >
                                            <CreditCard className="mr-2 h-4 w-4" />
                                            Bayar Sekarang
                                        </Button>
                                        <Button
                                            variant="outline"
                                            onClick={() =>
                                                router.visit(
                                                    (props.type &&
                                                        (props.type ===
                                                        'daily_visitor'
                                                            ? '/kasir?tab=daily'
                                                            : props.type ===
                                                                'member_registration'
                                                              ? '/kasir?tab=register'
                                                              : '/kasir?tab=renew')) ||
                                                        '/kasir',
                                                )
                                            }
                                            className="flex-1"
                                        >
                                            <ArrowLeft className="mr-2 h-4 w-4" />
                                            Kembali
                                        </Button>
                                    </div>
                                </>
                            )}

                            <div className="mt-4 space-y-1 text-sm text-gray-500">
                                <p>Order ID: {props.order_id}</p>
                                <p>Transaction ID: {props.transaction_id}</p>
                                {retryCount > 0 && (
                                    <p className="text-yellow-600">
                                        Percobaan ke-{retryCount}/3
                                    </p>
                                )}
                            </div>

                            {loading && (
                                <Button
                                    onClick={() => window.location.reload()}
                                    variant="outline"
                                    className="mt-6"
                                >
                                    <RefreshCw className="mr-2 h-4 w-4" />
                                    Refresh Halaman
                                </Button>
                            )}

                            {paymentStatus === 'processing' && (
                                <Button
                                    onClick={() => {
                                        setShowManual(true);
                                        setPaymentStatus('idle');
                                    }}
                                    variant="ghost"
                                    className="mt-4"
                                >
                                    Gunakan Pembayaran Manual
                                </Button>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}
