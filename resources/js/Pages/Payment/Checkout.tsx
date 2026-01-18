// resources/js/Pages/Payment/Checkout.tsx
import AppLayout from '@/layouts/app-layout';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Head, usePage } from '@inertiajs/react';
import { AlertCircle, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';

declare global {
    interface Window {
        snap: any;
    }
}

export default function Checkout() {
    const { props } = usePage<{
        snap_token: string;
        client_key: string;
        order_id: string;
        renewal_id: number;
    }>();

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const initializePayment = () => {
            if (!props.snap_token || !props.client_key) {
                setError('Payment data not found');
                setLoading(false);
                return;
            }

            // Create iframe container untuk menghindari CORS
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

            // Load Midtrans dengan error handling
            const script = document.createElement('script');
            script.src = `https://app.sandbox.midtrans.com/snap/snap.js`;
            script.setAttribute('data-client-key', props.client_key);
            script.async = true;

            script.onload = () => {
                // Suppress postMessage errors
                const originalPostMessage = window.postMessage;
                window.postMessage = function (data, targetOrigin, transfer) {
                    try {
                        return originalPostMessage.call(
                            window,
                            data,
                            targetOrigin,
                            transfer,
                        );
                    } catch (e) {
                        console.warn('postMessage error suppressed:', e);
                        return null;
                    }
                };

                window.snap.pay(props.snap_token, {
                    onSuccess: function (result) {
                        window.location.href = `/payment/success?order_id=${result.order_id}&renewal_id=${props.renewal_id}`;
                    },
                    onPending: function (result) {
                        window.location.href = `/payment/pending?order_id=${result.order_id}&renewal_id=${props.renewal_id}`;
                    },
                    onError: function (result) {
                        window.location.href = `/payment/error?order_id=${result.order_id}&renewal_id=${props.renewal_id}`;
                    },
                    onClose: function () {
                        // Remove container ketika modal ditutup
                        const container =
                            document.getElementById('midtrans-container');
                        if (container) container.remove();
                        window.location.href = `/kasir?tab=renew&message=Payment cancelled`;
                    },
                });

                setLoading(false);
            };

            script.onerror = () => {
                setError('Failed to load payment gateway');
                setLoading(false);
                // Remove container jika error
                const container = document.getElementById('midtrans-container');
                if (container) container.remove();
            };

            document.head.appendChild(script);

            return () => {
                document.head.removeChild(script);
                const container = document.getElementById('midtrans-container');
                if (container) container.remove();
            };
        };

        // Delay sedikit untuk pastikan page loaded
        setTimeout(initializePayment, 500);
    }, [props]);

    return (
        <AppLayout>
            <Head title="Payment Checkout" />
            <div className="flex min-h-screen items-center justify-center  p-4">
                <div className="w-full max-w-md text-center">
                    {error ? (
                        <Alert variant="destructive" className="mb-4">
                            <AlertCircle className="h-4 w-4" />
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    ) : null}

                    <div className={`${loading ? 'block' : 'hidden'}`}>
                        <div className="mx-auto mb-6 h-16 w-16 animate-spin rounded-full border-b-2 border-blue-600"></div>
                        <h2 className="mb-2 text-xl font-semibold text-gray-800">
                            Loading payment gateway...
                        </h2>
                        <p className="mb-4 text-gray-600">
                            Please wait while we initialize the payment system.
                        </p>
                        <div className="space-y-1 text-sm text-gray-500">
                            <p>Order ID: {props.order_id}</p>
                            <p>
                                If this takes too long, try refreshing the page.
                            </p>
                        </div>
                        <Button
                            onClick={() => window.location.reload()}
                            className="mt-6"
                        >
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Refresh Page
                        </Button>
                    </div>

                    <div
                        className={`${!loading && !error ? 'block' : 'hidden'}`}
                    >
                        <h2 className="mb-2 text-xl font-semibold text-gray-800">
                            Payment window should open...
                        </h2>
                        <p className="text-gray-600">
                            If the payment window doesn't open, check your popup
                            blocker.
                        </p>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
