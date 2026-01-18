// resources/js/Pages/Payment/Status.tsx
import AppLayout from '@/layouts/app-layout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Head, Link } from '@inertiajs/react';
import { CheckCircle, Clock, Home, Loader2, XCircle } from 'lucide-react';

interface StatusProps {
    renewal: any;
    payment_status: string;
}

export default function Status({ renewal, payment_status }: StatusProps) {
    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'completed':
                return <CheckCircle className="h-8 w-8 text-green-600" />;
            case 'pending':
                return <Clock className="h-8 w-8 text-yellow-600" />;
            case 'failed':
                return <XCircle className="h-8 w-8 text-red-600" />;
            default:
                return (
                    <Loader2 className="h-8 w-8 animate-spin text-gray-600" />
                );
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'completed':
                return 'bg-green-100 text-green-800';
            case 'pending':
                return 'bg-yellow-100 text-yellow-800';
            case 'failed':
                return 'bg-red-100 text-red-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <AppLayout>
            <Head title="Payment Status" />
            <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
                <Card className="w-full max-w-md">
                    <CardContent className="p-6">
                        <div className="text-center">
                            <div className="mb-4">
                                {getStatusIcon(payment_status)}
                            </div>

                            <h1 className="mb-2 text-2xl font-bold text-gray-800">
                                Payment Status
                            </h1>

                            <Badge
                                className={`mb-4 px-4 py-1 text-lg ${getStatusColor(payment_status)}`}
                            >
                                {payment_status?.toUpperCase()}
                            </Badge>

                            {renewal && (
                                <div className="mb-6 space-y-3 text-left">
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">
                                            Invoice
                                        </span>
                                        <span className="font-medium">
                                            {renewal.invoice_number}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">
                                            Member
                                        </span>
                                        <span className="font-medium">
                                            {renewal.member?.name}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">
                                            Amount
                                        </span>
                                        <span className="font-medium">
                                            {renewal.formatted_amount}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">
                                            Method
                                        </span>
                                        <span className="font-medium">
                                            {renewal.payment_method?.toUpperCase()}
                                        </span>
                                    </div>
                                </div>
                            )}

                            <Button asChild className="w-full gap-2">
                                <Link href="/kasir">
                                    <Home className="h-4 w-4" />
                                    Back to Kasir
                                </Link>
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
