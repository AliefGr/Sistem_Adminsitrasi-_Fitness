// resources/js/Pages/Payment/Pending.tsx
import AppLayout from '@/layouts/app-layout';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Head, Link } from '@inertiajs/react';
import { Clock, Home } from 'lucide-react';

interface PendingProps {
    order_id?: string;
}

export default function Pending({ order_id }: PendingProps) {
    return (
        <AppLayout>
            <Head title="Payment Pending" />
            <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-yellow-50 to-amber-50 p-4">
                <Card className="w-full max-w-md shadow-lg">
                    <CardContent className="p-6">
                        <div className="text-center">
                            <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-yellow-100">
                                <Clock className="h-8 w-8 text-yellow-600" />
                            </div>

                            <h1 className="mb-2 text-2xl font-bold text-yellow-800">
                                Payment Pending
                            </h1>

                            <p className="mb-6 text-yellow-600">
                                Your payment is being processed. This may take a
                                few moments.
                            </p>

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

                            <Alert className="mb-6 border-yellow-200 bg-yellow-50">
                                <AlertDescription className="text-yellow-800">
                                    Please wait while we confirm your payment.
                                    You will receive a notification once it's
                                    completed.
                                </AlertDescription>
                            </Alert>

                            <div className="space-y-3">
                                <Button
                                    asChild
                                    className="w-full gap-2"
                                    variant="outline"
                                >
                                    <Link href="/kasir">
                                        <Home className="h-4 w-4" />
                                        Back to Kasir
                                    </Link>
                                </Button>

                                <div className="text-sm text-gray-500">
                                    <p>
                                        The page will automatically refresh in
                                        30 seconds to check payment status.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
