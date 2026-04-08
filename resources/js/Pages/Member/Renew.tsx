// resources/js/Pages/Member/Renew.tsx
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import MemberLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import axios from 'axios';
import {
    AlertCircle,
    Calendar,
    CheckCircle,
    CreditCard,
    Loader2,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

export default function MemberRenew({ member, plans }) {
    const [selectedPlan, setSelectedPlan] = useState(null);
    const [calculation, setCalculation] = useState(null);
    const [isCalculating, setIsCalculating] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState('midtrans');

    const handleSelectPlan = (planId) => {
        const plan = plans.find((p) => p.id === parseInt(planId));
        setSelectedPlan(plan);
        calculateRenewal(planId);
    };

    const calculateRenewal = async (planId) => {
        setIsCalculating(true);
        try {
            const response = await axios.post('/member/renew/calculate', {
                plan_id: planId,
            });

            if (response.data.success) {
                setCalculation(response.data.calculation);
            }
        } catch (error) {
            toast.error('Gagal menghitung perpanjangan');
        } finally {
            setIsCalculating(false);
        }
    };

    const handleRenew = async () => {
        if (!selectedPlan || !calculation) {
            toast.error('Pilih paket terlebih dahulu');
            return;
        }

        setIsProcessing(true);

        try {
            const response = await axios.post('/member/renew/process', {
                plan_id: selectedPlan.id,
                amount: calculation.total,
                payment_method: paymentMethod,
            });

            if (response.data.success) {
                // Trigger Midtrans payment
                if (window.snap && response.data.snap_token) {
                    window.snap.pay(response.data.snap_token, {
                        onSuccess: (result) => {
                            window.location.href = `/member/renew/finish?order_id=${response.data.order_id}`;
                        },
                        onPending: (result) => {
                            toast.info('Pembayaran sedang diproses');
                        },
                        onError: (result) => {
                            toast.error('Pembayaran gagal');
                        },
                    });
                } else {
                    window.location.href = `/payment/checkout/${response.data.transaction_id}`;
                }
            }
        } catch (error) {
            toast.error(
                error.response?.data?.message || 'Gagal memproses perpanjangan',
            );
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <MemberLayout title="Perpanjangan Membership" member={member}>
            <Head title="Perpanjangan Membership" />

            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Header */}
                <div>
                    <h1 className="text-2xl font-bold">
                        Perpanjangan Membership
                    </h1>
                    <p className="text-gray-600">
                        Perpanjang masa aktif membership Anda
                    </p>
                </div>

                {/* Info Member Saat Ini */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Calendar className="h-5 w-5" />
                            Membership Saat Ini
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div>
                                <p className="text-sm text-gray-500">
                                    Paket Aktif
                                </p>
                                <p className="font-semibold">
                                    {member.current_plan?.name || 'Tidak ada'}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">
                                    Masa Berlaku
                                </p>
                                <p className="font-semibold">
                                    {member.current_expiry || '-'}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">
                                    Sisa Hari
                                </p>
                                <Badge
                                    className={
                                        member.days_remaining <= 7
                                            ? 'bg-orange-100 text-orange-800'
                                            : 'bg-green-100 text-green-800'
                                    }
                                >
                                    {Math.max(
                                        0,
                                        Math.round(
                                            Number(member.days_remaining) || 0,
                                        ),
                                    )}{' '}
                                    hari
                                </Badge>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Pilih Paket */}
                <Card>
                    <CardHeader>
                        <CardTitle>Pilih Paket Perpanjangan</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                            {plans.map((plan) => (
                                <Card
                                    key={plan.id}
                                    className={`cursor-pointer transition-all ${
                                        selectedPlan?.id === plan.id
                                            ? 'border-2 border-blue-500 shadow-lg'
                                            : 'hover:border-gray-300'
                                    }`}
                                    onClick={() => handleSelectPlan(plan.id)}
                                >
                                    <CardContent className="p-6">
                                        <h3 className="text-lg font-bold">
                                            {plan.name}
                                        </h3>
                                        <p className="mt-2 text-2xl font-bold text-blue-600">
                                            {plan.price_formatted}
                                        </p>
                                        <p className="text-sm text-gray-500">
                                            {plan.duration_formatted}
                                        </p>
                                        <p className="mt-4 line-clamp-3 text-sm text-gray-600">
                                            {plan.description}
                                        </p>
                                        {selectedPlan?.id === plan.id && (
                                            <CheckCircle className="absolute top-2 right-2 h-5 w-5 text-blue-600" />
                                        )}
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Hasil Kalkulasi */}
                {isCalculating && (
                    <Card>
                        <CardContent className="p-6 text-center">
                            <Loader2 className="mx-auto h-8 w-8 animate-spin text-blue-600" />
                            <p className="mt-2">Menghitung...</p>
                        </CardContent>
                    </Card>
                )}

                {calculation && !isCalculating && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Ringkasan Perpanjangan</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="rounded-lg bg-blue-50 p-4">
                                <div className="flex justify-between">
                                    <span>Expired Saat Ini</span>
                                    <span className="font-semibold">
                                        {calculation.current_expiry}
                                    </span>
                                </div>
                                <div className="mt-2 flex justify-between text-green-600">
                                    <span>Expired Baru</span>
                                    <span className="font-semibold">
                                        {calculation.new_expiry}
                                    </span>
                                </div>
                            </div>

                            <Separator />

                            <div className="space-y-2">
                                <div className="flex justify-between">
                                    <span>Harga Paket</span>
                                    <span>
                                        {calculation.plan.price_formatted}
                                    </span>
                                </div>
                                {calculation.discount > 0 && (
                                    <div className="flex justify-between text-green-600">
                                        <span>
                                            {calculation.discount_reason}
                                        </span>
                                        <span>
                                            -{calculation.discount_formatted}
                                        </span>
                                    </div>
                                )}
                                <Separator />
                                <div className="flex justify-between text-xl font-bold">
                                    <span>Total</span>
                                    <span className="text-green-600">
                                        {calculation.total_formatted}
                                    </span>
                                </div>
                            </div>

                            {/* Metode Pembayaran */}
                            <div className="mt-6">
                                <Label>Metode Pembayaran</Label>
                                <RadioGroup
                                    value={paymentMethod}
                                    onValueChange={setPaymentMethod}
                                    className="mt-2"
                                >
                                    <div className="flex items-center space-x-2">
                                        <RadioGroupItem
                                            value="midtrans"
                                            id="midtrans"
                                        />
                                        <Label
                                            htmlFor="midtrans"
                                            className="flex items-center gap-2"
                                        >
                                            <CreditCard className="h-4 w-4" />
                                            Bayar Online (Kartu Kredit,
                                            E-Wallet, VA)
                                        </Label>
                                    </div>
                                </RadioGroup>
                            </div>

                            {/* Alert */}
                            <Alert>
                                <AlertCircle className="h-4 w-4" />
                                <AlertDescription>
                                    Setelah pembayaran berhasil, membership Anda
                                    akan otomatis diperpanjang.
                                </AlertDescription>
                            </Alert>

                            {/* Tombol Proses */}
                            <Button
                                onClick={handleRenew}
                                disabled={isProcessing}
                                className="w-full"
                                size="lg"
                            >
                                {isProcessing ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Memproses...
                                    </>
                                ) : (
                                    'Lanjutkan Pembayaran'
                                )}
                            </Button>
                        </CardContent>
                    </Card>
                )}
            </div>
        </MemberLayout>
    );
}
