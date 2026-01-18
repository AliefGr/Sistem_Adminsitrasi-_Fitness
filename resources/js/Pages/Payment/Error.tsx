// resources/js/Pages/Payment/Error.tsx
import AppLayout from '@/layouts/app-layout';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Head, Link } from '@inertiajs/react';
import { Home, RefreshCw, XCircle } from 'lucide-react';

interface ErrorProps {
    order_id?: string;
    message?: string;
}

export default function Error({
    order_id,
    message = 'Payment failed',
}: ErrorProps) {
    return (
        <AppLayout>
            <Head title="Payment Error" />
            <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-red-50 to-rose-50 p-4">
                <Card className="w-full max-w-md shadow-lg">
                    <CardContent className="p-6">
                        <div className="text-center">
                            <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
                                <XCircle className="h-8 w-8 text-red-600" />
                            </div>

                            <h1 className="mb-2 text-2xl font-bold text-red-800">
                                Payment Failed
                            </h1>

                            <p className="mb-6 text-red-600">{message}</p>

                            {order_id && (
                                <div className="mb-6 rounded-lg bg-gray-100 p-3">
                                    <p className="text-sm text-gray-600">
                                        Order ID
                                    </p>
                                    <p className="font-mono font-medium">
                                        {order_id}
                                    </p>
                                </div>
                            )}

                            <Alert variant="destructive" className="mb-6">
                                <AlertDescription>
                                    Your payment was not successful. Please try
                                    again or contact support.
                                </AlertDescription>
                            </Alert>

                            <div className="space-y-3">
                                <Button asChild className="w-full gap-2">
                                    <Link href="/kasir?tab=renew">
                                        <RefreshCw className="h-4 w-4" />
                                        Try Again
                                    </Link>
                                </Button>

                                <Button
                                    asChild
                                    variant="outline"
                                    className="w-full gap-2"
                                >
                                    <Link href="/kasir">
                                        <Home className="h-4 w-4" />
                                        Back to Kasir
                                    </Link>
                                </Button>
                            </div>

                            <div className="mt-6 text-sm text-gray-500">
                                <p>
                                    If this error persists, please contact our
                                    support team.
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
