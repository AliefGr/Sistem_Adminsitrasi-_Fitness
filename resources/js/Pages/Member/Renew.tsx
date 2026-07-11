// resources/js/Pages/Member/Renew.tsx
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AppLayout from '@/layouts/app-layout';
import { Head, router } from '@inertiajs/react';
import axios from 'axios';
import {
    AlertCircle,
    Calendar,
    CheckCircle,
    Clock,
    CreditCard,
    GraduationCap,
    Info,
    Loader2,
    Sparkles,
    Users,
    Zap,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';

interface Plan {
    id: number;
    name: string;
    description?: string;
    price: number;
    price_formatted: string;
    duration_days: number;
    duration_formatted: string;
    features?: string[];
    category: 'pelajar' | 'umum';
}

interface Member {
    id: number;
    name: string;
    member_code: string;
    member_type: 'umum' | 'pelajar';
    current_plan?: { id: number; name: string } | null;
    current_expiry?: string;
    days_remaining?: number;
}

interface Props {
    member: Member;
    plans: Plan[];
}

export default function MemberRenew({ member, plans }: Props) {
    const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
    const [calculation, setCalculation] = useState<any>(null);
    const [isCalculating, setIsCalculating] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState('midtrans');

    // Tentukan tab aktif berdasarkan member_type
    const memberCategory = member.member_type === 'pelajar' ? 'pelajar' : 'umum';
    const [activeTab, setActiveTab] = useState<string>(memberCategory);

    // Group plans by category
    const groupedPlans = useMemo(() => {
        const pelajarPlans = plans.filter((p) => p.category === 'pelajar');
        const umumPlans = plans.filter((p) => p.category === 'umum');
        return { pelajar: pelajarPlans, umum: umumPlans };
    }, [plans]);

    // Untuk member Umum: hanya paket umum yang boleh dipilih
    // Untuk member Pelajar: bisa pilih keduanya (pelajar direkomendasikan)
    const isPelajar = memberCategory === 'pelajar';

    // Cek apakah member pelajar memilih paket yang tidak sesuai tipenya
    const isMismatchedCategory = isPelajar && selectedPlan
        ? selectedPlan.category !== memberCategory
        : false;

    const handleSelectPlan = (planId: number) => {
        const plan = plans.find((p) => p.id === planId);
        if (!plan) return;
        setSelectedPlan(plan);
        calculateRenewal(planId);
    };

    const calculateRenewal = async (planId: number) => {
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
                        onSuccess: (result: any) => {
                            window.location.href = `/member/renew/finish?order_id=${response.data.order_id}`;
                        },
                        onPending: (result: any) => {
                            toast.info('Pembayaran sedang diproses');
                        },
                        onClose: () => {
                            toast.warning('Pembayaran ditutup. Transaksi Anda disimpan sebagai pending. Anda dapat melanjutkannya atau membatalkannya di Riwayat Transaksi.');
                            router.visit('/member/transactions');
                        },
                        onError: (result: any) => {
                            toast.error('Pembayaran gagal');
                        },
                    });
                } else {
                    window.location.href = `/payment/checkout/${response.data.transaction_id}`;
                }
            }
        } catch (error: any) {
            toast.error(
                error.response?.data?.message || 'Gagal memproses perpanjangan',
            );
        } finally {
            setIsProcessing(false);
        }
    };

    const daysLeft = Math.max(0, Math.round(Number(member.days_remaining) || 0));

    const CATEGORY_CONFIG = {
        pelajar: {
            label: 'Paket Pelajar',
            icon: GraduationCap,
            color: 'text-blue-600',
            bg: 'bg-blue-50',
            ring: 'ring-blue-500',
            accent: '#3b82f6',
            description: 'Paket khusus pelajar/mahasiswa dengan harga spesial',
        },
        umum: {
            label: 'Paket Umum',
            icon: Users,
            color: 'text-orange-600',
            bg: 'bg-orange-50',
            ring: 'ring-orange-500',
            accent: '#f97316',
            description: 'Paket untuk semua member tanpa syarat khusus',
        },
    };

    const renderPlanCards = (categoryPlans: Plan[]) => {
        if (categoryPlans.length === 0) {
            return (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed p-12 text-muted-foreground">
                    <Zap className="h-8 w-8 opacity-20 mb-3" />
                    <p className="text-sm font-medium">Belum ada paket untuk kategori ini</p>
                </div>
            );
        }

        return (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {categoryPlans.map((plan) => {
                    const isSelected = selectedPlan?.id === plan.id;
                    const isRecommended = plan.category === memberCategory;

                    return (
                        <div
                            key={plan.id}
                            className={`group relative cursor-pointer overflow-hidden rounded-2xl border bg-card p-6 shadow-sm transition-all hover:shadow-md ${
                                isSelected
                                    ? 'ring-2 ring-orange-500 border-transparent'
                                    : 'hover:border-orange-200'
                            }`}
                            onClick={() => handleSelectPlan(plan.id)}
                        >
                            {/* Selected checkmark */}
                            {isSelected && (
                                <div className="absolute top-0 right-0 rounded-bl-xl bg-orange-500 p-1.5 text-white">
                                    <CheckCircle className="h-4 w-4" />
                                </div>
                            )}

                            {/* Recommended badge */}
                            {isRecommended && (
                                <div className="mb-3">
                                    <Badge className="gap-1 bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-emerald-200">
                                        <Sparkles className="h-3 w-3" />
                                        Direkomendasikan
                                    </Badge>
                                </div>
                            )}

                            <h3 className="text-lg font-bold group-hover:text-orange-600 transition-colors">
                                {plan.name}
                            </h3>
                            <div className="mt-4 flex items-baseline gap-1">
                                <span className="text-2xl font-bold text-foreground">
                                    {plan.price_formatted}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                    / {plan.duration_formatted}
                                </span>
                            </div>
                            {plan.description && (
                                <p className="mt-4 text-sm leading-relaxed text-muted-foreground line-clamp-2">
                                    {plan.description}
                                </p>
                            )}

                            <div
                                className={`mt-6 rounded-xl py-2 text-center text-xs font-semibold transition-colors ${
                                    isSelected
                                        ? 'bg-orange-500 text-white'
                                        : 'bg-muted group-hover:bg-orange-50 group-hover:text-orange-600'
                                }`}
                            >
                                {isSelected ? '✓ Paket Dipilih' : 'Pilih Paket'}
                            </div>
                        </div>
                    );
                })}
            </div>
        );
    };

    return (
        <AppLayout
            title="Perpanjangan Membership"
            member={member}
            breadcrumbs={[
                { title: 'Dashboard', href: '/member/dashboard' },
                { title: 'Perpanjang Membership', href: '/member/renew' },
            ]}
        >
            <Head title="Perpanjangan Membership" />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                {/* ── Header ── */}
                <div>
                    <h1 className="text-xl font-bold tracking-tight">
                        Perpanjangan Membership 👋
                    </h1>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                        Pilih paket terbaik untuk melanjutkan perjalanan Anda bersama kami.
                    </p>
                </div>

                {/* ── Membership Stats ── */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                    {[
                        {
                            label: 'Tipe Member',
                            value: memberCategory === 'pelajar' ? 'Pelajar' : 'Umum',
                            icon: memberCategory === 'pelajar' ? GraduationCap : Users,
                            iconColor: memberCategory === 'pelajar' ? 'text-blue-500' : 'text-emerald-500',
                            iconBg: memberCategory === 'pelajar' ? 'bg-blue-50' : 'bg-emerald-50',
                            accent: memberCategory === 'pelajar' ? '#3b82f6' : '#10b981',
                        },
                        {
                            label: 'Paket Aktif',
                            value: member.current_plan?.name || 'Tidak ada',
                            icon: Zap,
                            iconColor: 'text-violet-500',
                            iconBg: 'bg-violet-50',
                            accent: '#8b5cf6',
                        },
                        {
                            label: 'Masa Berlaku',
                            value: member.current_expiry || '-',
                            icon: Calendar,
                            iconColor: 'text-sky-500',
                            iconBg: 'bg-sky-50',
                            accent: '#0ea5e9',
                        },
                        {
                            label: 'Sisa Hari',
                            value: `${daysLeft} Hari`,
                            sub: daysLeft <= 7 ? 'Segera Berakhir' : 'Status Aktif',
                            icon: Clock,
                            iconColor: daysLeft <= 7 ? 'text-orange-500' : 'text-emerald-500',
                            iconBg: daysLeft <= 7 ? 'bg-orange-50' : 'bg-emerald-50',
                            accent: daysLeft <= 7 ? '#f97316' : '#10b981',
                        },
                    ].map((card) => (
                        <div
                            key={card.label}
                            className="relative flex flex-col gap-3 overflow-hidden rounded-2xl border bg-card p-5 shadow-sm"
                        >
                            <div
                                className="absolute inset-x-0 top-0 h-0.5 rounded-t-2xl"
                                style={{ backgroundColor: card.accent }}
                            />
                            <div className="flex items-start justify-between">
                                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                                    {card.label}
                                </p>
                                <span
                                    className={`flex h-8 w-8 items-center justify-center rounded-lg ${card.iconBg}`}
                                >
                                    <card.icon className={`h-4 w-4 ${card.iconColor}`} />
                                </span>
                            </div>
                            <div>
                                <p className="text-xl font-bold tabular-nums leading-none">
                                    {card.value}
                                </p>
                                {card.sub && (
                                    <p className="mt-1.5 text-xs text-muted-foreground">
                                        {card.sub}
                                    </p>
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                {/* ── Member type info badge ── */}
                {memberCategory === 'pelajar' && (
                    <div className="flex items-center gap-3 rounded-2xl border border-blue-100 bg-blue-50/50 px-5 py-3">
                        <GraduationCap className="h-5 w-5 text-blue-600 shrink-0" />
                        <div>
                            <p className="text-sm font-semibold text-blue-800">
                                Anda terdaftar sebagai Pelajar
                            </p>
                            <p className="text-xs text-blue-600">
                                Paket pelajar otomatis mendapat diskon 10%. Anda juga bisa
                                memilih paket Umum jika diinginkan.
                            </p>
                        </div>
                    </div>
                )}

                {/* ── Pilih Paket dengan Tab ── */}
                <div className="space-y-4">
                    <div className="flex items-center gap-2">
                        <div className="h-4 w-1 rounded-full bg-orange-500" />
                        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                            Pilih Paket Perpanjangan
                        </h2>
                    </div>

                    {isPelajar ? (
                        // ── PELAJAR: Tampilkan 2 tab (Pelajar + Umum)
                        <Tabs
                            defaultValue={memberCategory}
                            value={activeTab}
                            onValueChange={(v) => setActiveTab(v)}
                            className="w-full"
                        >
                            <TabsList className="grid w-full max-w-md grid-cols-2">
                                <TabsTrigger value="pelajar" className="gap-2">
                                    <GraduationCap className="h-4 w-4" />
                                    Paket Pelajar
                                    <Badge
                                        variant="secondary"
                                        className="ml-1 h-5 bg-blue-100 text-blue-700 text-[10px] px-1.5"
                                    >
                                        Anda
                                    </Badge>
                                </TabsTrigger>
                                <TabsTrigger value="umum" className="gap-2">
                                    <Users className="h-4 w-4" />
                                    Paket Umum
                                </TabsTrigger>
                            </TabsList>

                            {/* Warning jika pelajar memilih tab Umum */}
                            {activeTab === 'umum' && (
                                <div className="mt-4 flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
                                    <AlertCircle className="h-5 w-5 text-amber-600 shrink-0" />
                                    <p className="text-xs text-amber-700 leading-relaxed">
                                        Anda terdaftar sebagai <strong>Pelajar</strong>.
                                        Jika memilih paket Umum, diskon pelajar 10%{' '}
                                        <strong>tidak berlaku</strong>.
                                    </p>
                                </div>
                            )}

                            <TabsContent value="pelajar" className="mt-4">
                                <div className="mb-4 flex items-center gap-2 rounded-xl border border-blue-100 bg-blue-50/30 px-4 py-2.5">
                                    <Info className="h-4 w-4 text-blue-500" />
                                    <p className="text-xs text-blue-700">
                                        {CATEGORY_CONFIG.pelajar.description}
                                    </p>
                                </div>
                                {renderPlanCards(groupedPlans.pelajar)}
                            </TabsContent>

                            <TabsContent value="umum" className="mt-4">
                                <div className="mb-4 flex items-center gap-2 rounded-xl border border-orange-100 bg-orange-50/30 px-4 py-2.5">
                                    <Info className="h-4 w-4 text-orange-500" />
                                    <p className="text-xs text-orange-700">
                                        {CATEGORY_CONFIG.umum.description}
                                    </p>
                                </div>
                                {renderPlanCards(groupedPlans.umum)}
                            </TabsContent>
                        </Tabs>
                    ) : (
                        // ── UMUM: Tampilkan langsung paket umum tanpa tab
                        <div>
                            <div className="mb-4 flex items-center gap-2 rounded-xl border border-orange-100 bg-orange-50/30 px-4 py-2.5">
                                <Info className="h-4 w-4 text-orange-500" />
                                <p className="text-xs text-orange-700">
                                    {CATEGORY_CONFIG.umum.description}
                                </p>
                            </div>
                            {renderPlanCards(groupedPlans.umum)}
                        </div>
                    )}
                </div>

                {/* ── Mismatch warning ── */}
                {isMismatchedCategory && selectedPlan && (
                    <div className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-3">
                        <AlertCircle className="h-5 w-5 text-amber-600 shrink-0" />
                        <div>
                            <p className="text-sm font-semibold text-amber-800">
                                Paket berbeda dari tipe member Anda
                            </p>
                            <p className="text-xs text-amber-700">
                                Anda terdaftar sebagai{' '}
                                <strong>{memberCategory === 'pelajar' ? 'Pelajar' : 'Umum'}</strong>{' '}
                                tetapi memilih paket{' '}
                                <strong>{selectedPlan.category === 'pelajar' ? 'Pelajar' : 'Umum'}</strong>.
                                {memberCategory === 'pelajar' ? (
                                    ' Diskon pelajar tidak akan berlaku.'
                                ) : (
                                    ' Diskon pelajar tidak berlaku untuk member Umum. Hubungi admin untuk mengubah status ke Pelajar.'
                                )}
                            </p>
                        </div>
                    </div>
                )}

                {/* ── Hasil Kalkulasi & Pembayaran ── */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
                    <div className="lg:col-span-3 space-y-6">
                        {isCalculating ? (
                            <div className="flex flex-col items-center justify-center rounded-2xl border bg-card p-12 shadow-sm">
                                <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
                                <p className="mt-4 text-sm text-muted-foreground font-medium text-center">
                                    Menghitung detail perpanjangan Anda...
                                </p>
                            </div>
                        ) : calculation ? (
                            <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
                                <div className="border-b bg-muted/30 px-6 py-4">
                                    <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                                        Ringkasan Transaksi
                                    </h3>
                                </div>
                                <div className="p-6 space-y-6">
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <div className="rounded-xl border bg-muted/20 p-4">
                                            <p className="text-xs font-medium text-muted-foreground">
                                                Masa Berlaku Saat Ini
                                            </p>
                                            <p className="mt-1 font-semibold">
                                                {calculation.current_expiry}
                                            </p>
                                        </div>
                                        <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-4">
                                            <p className="text-xs font-medium text-emerald-600">
                                                Masa Berlaku Baru
                                            </p>
                                            <p className="mt-1 font-bold text-emerald-700">
                                                {calculation.new_expiry}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="space-y-3">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-muted-foreground">
                                                Harga Paket
                                            </span>
                                            <span className="font-medium">
                                                {calculation.plan.price_formatted}
                                            </span>
                                        </div>
                                        {calculation.discount > 0 && (
                                            <div className="flex justify-between text-sm text-emerald-600">
                                                <span className="flex items-center gap-1.5">
                                                    <GraduationCap className="h-3.5 w-3.5" />
                                                    {calculation.discount_reason}
                                                </span>
                                                <span className="font-medium">
                                                    -{calculation.discount_formatted}
                                                </span>
                                            </div>
                                        )}
                                        <Separator className="my-2" />
                                        <div className="flex justify-between items-center">
                                            <span className="text-base font-bold">
                                                Total Pembayaran
                                            </span>
                                            <span className="text-2xl font-black text-orange-600">
                                                {calculation.total_formatted}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="rounded-2xl border border-blue-100 bg-blue-50/50 p-4 flex gap-3">
                                        <AlertCircle className="h-5 w-5 text-blue-500 shrink-0" />
                                        <p className="text-xs text-blue-700 leading-relaxed">
                                            Setelah pembayaran berhasil, membership Anda akan
                                            otomatis diperpanjang sesuai dengan paket yang
                                            dipilih.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed p-12 text-muted-foreground">
                                <div className="rounded-full bg-muted p-4 mb-4">
                                    <Zap className="h-8 w-8 opacity-20" />
                                </div>
                                <p className="text-sm font-medium">
                                    Silakan pilih paket untuk melihat ringkasan
                                </p>
                            </div>
                        )}
                    </div>

                    <div className="lg:col-span-2">
                        {calculation && !isCalculating && (
                            <div className="rounded-2xl border bg-card shadow-sm sticky top-6">
                                <div className="border-b bg-muted/30 px-6 py-4">
                                    <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                                        Metode Pembayaran
                                    </h3>
                                </div>
                                <div className="p-6 space-y-6">
                                    <RadioGroup
                                        value={paymentMethod}
                                        onValueChange={setPaymentMethod}
                                        className="gap-3"
                                    >
                                        <Label
                                            htmlFor="midtrans"
                                            className={`flex cursor-pointer items-center justify-between rounded-xl border p-4 transition-all hover:bg-muted/50 ${
                                                paymentMethod === 'midtrans'
                                                    ? 'border-orange-500 bg-orange-50/30'
                                                    : ''
                                            }`}
                                        >
                                            <div className="flex items-center gap-3">
                                                <div
                                                    className={`rounded-lg p-2 ${
                                                        paymentMethod === 'midtrans'
                                                            ? 'bg-orange-100 text-orange-600'
                                                            : 'bg-muted text-muted-foreground'
                                                    }`}
                                                >
                                                    <CreditCard className="h-4 w-4" />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-bold">
                                                        Pembayaran Online
                                                    </p>
                                                    <p className="text-[10px] text-muted-foreground uppercase tracking-tight font-medium">
                                                        Midtrans • VA, QRIS, Kartu
                                                    </p>
                                                </div>
                                            </div>
                                            <RadioGroupItem
                                                value="midtrans"
                                                id="midtrans"
                                                className="sr-only"
                                            />
                                            {paymentMethod === 'midtrans' && (
                                                <div className="h-4 w-4 rounded-full bg-orange-500 p-1 text-white">
                                                    <div className="h-full w-full rounded-full bg-white" />
                                                </div>
                                            )}
                                        </Label>
                                    </RadioGroup>

                                    <Button
                                        onClick={handleRenew}
                                        disabled={isProcessing}
                                        className="w-full bg-orange-600 hover:bg-orange-700 h-12 rounded-xl text-base font-bold shadow-lg shadow-orange-200"
                                    >
                                        {isProcessing ? (
                                            <>
                                                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                                Memproses...
                                            </>
                                        ) : (
                                            'Bayar Sekarang'
                                        )}
                                    </Button>

                                    <div className="flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground font-medium uppercase tracking-widest">
                                        <CheckCircle className="h-3 w-3" />
                                        Secure Payment System
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
