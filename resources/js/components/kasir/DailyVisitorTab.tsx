// resources/js/components/kasir/DailyVisitorTab.tsx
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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { BRAND } from '@/lib/brand';
import { useForm } from '@inertiajs/react';
import { AnimatePresence, motion } from 'framer-motion';
import { Banknote, CheckCircle, CreditCard, Crown, Loader2, Printer, School, User, Users } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { route } from 'ziggy-js';

const fmt = (n: number | string) => 'Rp ' + Number(n ?? 0).toLocaleString('id-ID');

interface DailyPlan {
    id: number;
    name: string;
    price: number;
    type: string;
    features?: string;
    duration_days: number;
}

interface DailyVisitorTabProps {
    todayVisitors?: any[];
    summary?: any;
    flash?: any;
    dailyPlans?: DailyPlan[];
}

const getIcon = (name: string) => {
    switch (name.toLowerCase()) {
        case 'pelajar':
        case 'student':
            return School;
        case 'premium':
        case 'executive':
            return Crown;
        default:
            return User;
    }
};

// Warna tipe card — konsisten (tidak ada random), hanya used untuk badge teks
const getPlanBadgeClass = (name: string) => {
    switch (name.toLowerCase()) {
        case 'pelajar':
        case 'student':
            return 'bg-blue-100 text-blue-800 border-blue-300';
        case 'premium':
        case 'executive':
            return 'bg-purple-100 text-purple-800 border-purple-300';
        default:
            return 'bg-orange-100 text-orange-800 border-orange-300';
    }
};

export default function DailyVisitorTab({
    todayVisitors = [],
    summary = {},
    flash = {},
    dailyPlans = [],
}: DailyVisitorTabProps) {
    const { data, setData, post, processing, errors, reset } = useForm({
        type: 'daily_visitor',
        visitor_name: '',
        visitor_type_id: '',
        payment_method: 'cash',
        payment_reference: '',
    });

    // State untuk konfirmasi dialog
    const [showConfirm, setShowConfirm] = useState(false);
    // State success sementara setelah registrasi berhasil
    const [lastSuccess, setLastSuccess] = useState<{
        name: string;
        type: string;
        price: string;
        receiptNumber: string;
    } | null>(null);
    // Ref untuk auto-focus input nama pengunjung setelah sukses
    const nameInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (dailyPlans.length > 0 && !data.visitor_type_id) {
            setData('visitor_type_id', dailyPlans[0].id.toString());
        }
    }, [dailyPlans]);

    // Validasi awal — buka dialog konfirmasi
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!data.visitor_name.trim()) {
            toast.error('Harap masukkan nama pengunjung');
            return;
        }
        if (!data.visitor_type_id) {
            toast.error('Harap pilih tipe pengunjung');
            return;
        }
        // Tampilkan dialog konfirmasi dulu
        setShowConfirm(true);
    };

    // Submit sebenarnya setelah konfirmasi
    const handleConfirmSubmit = () => {
        setShowConfirm(false);
        const submittedName = data.visitor_name;
        const submittedPlan = selectedPlan;
        // Generate receipt number frontend (format: VIS-YYYYMMDD-XXXXXX)
        const d = new Date();
        const datePart = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
        const randPart = Math.floor(100000 + Math.random() * 900000);
        const generatedReceipt = `VIS-${datePart}-${randPart}`;

        post(route('daily-visitors.store'), {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                // Hanya tampilkan "Transaksi berhasil" untuk cash
                // Untuk midtrans, onSuccess = redirect ke checkout (belum benar-benar bayar)
                if (data.payment_method === 'cash') {
                    toast.success('Transaksi berhasil!');
                    setLastSuccess({
                        name: submittedName,
                        type: submittedPlan?.name ?? 'Visitor',
                        price: submittedPlan
                            ? fmt(submittedPlan.price)
                            : '-',
                        receiptNumber: generatedReceipt,
                    });
                    // Auto-clear setelah 5 detik + auto-focus input kembali
                    setTimeout(() => {
                        setLastSuccess(null);
                        nameInputRef.current?.focus();
                    }, 5000);
                }
                // Untuk midtrans — halaman akan redirect otomatis ke checkout
            },
            onError: (errors) =>
                toast.error(
                    'Proses gagal: ' +
                    (errors.visitor_name?.[0] ||
                        errors.visitor_type_id?.[0] ||
                        'Terjadi kesalahan'),
                ),
        });
    };

    // Print struk Daily Visitor
    const handlePrintStruk = (info: { name: string; type: string; price: string; receiptNumber: string }) => {
        const w = window.open('', '_blank', 'width=400,height=600');
        if (!w) return;
        const now = new Date().toLocaleString('id-ID');
        w.document.write(`
            <!DOCTYPE html><html><head>
            <title>Struk Kunjungan Harian</title>
            <style>
                body { font-family: 'Courier New', monospace; padding: 20px; max-width: 320px; margin: 0 auto; font-size: 13px; }
                .center { text-align: center; }
                .brand { font-size: 18px; font-weight: bold; }
                .divider { border-top: 1px dashed #999; margin: 8px 0; }
                .row { display: flex; justify-content: space-between; margin: 4px 0; }
                .total { font-size: 15px; font-weight: bold; }
            </style>
            </head><body>
            <div class="center">
                <div class="brand">BANDY GYM</div>
                <div style="font-size:11px;color:#666;">Struk Pengunjung Harian</div>
            </div>
            <div class="divider"></div>
            <div class="row"><span>Nama</span><span>${info.name}</span></div>
            <div class="row"><span>Tipe</span><span>${info.type} Pass</span></div>
            <div class="row"><span>Waktu</span><span>${now}</span></div>
            <div class="row"><span>No. Struk</span><span>${info.receiptNumber}</span></div>
            <div class="divider"></div>
            <div class="row total"><span>TOTAL</span><span>${info.price}</span></div>
            <div class="divider"></div>
            <div class="center" style="font-size:11px;color:#666;margin-top:12px;">
                <p>Terima kasih telah berkunjung!</p>
                <p>Simpan sebagai bukti pembayaran.</p>
            </div>
            </body></html>
        `);
        w.document.close();
        w.print();
    };

    const selectedPlan =
        dailyPlans.find((p) => p.id.toString() === data.visitor_type_id) ||
        (dailyPlans.length > 0 ? dailyPlans[0] : null);

    const paymentMethods = [
        { value: 'cash', label: 'Cash', desc: 'Bayar tunai', icon: Banknote },
        { value: 'midtrans', label: 'Online', desc: 'Kartu/E-Wallet/VA', icon: CreditCard },
    ];

    return (
        <div className="mx-auto flex h-full max-w-6xl flex-1 flex-col gap-4 p-4">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center justify-between rounded-xl border bg-card px-5 py-3.5"
            >
                <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-50 ring-1 ring-orange-100">
                        <Users className="h-5 w-5 text-orange-500" />
                    </div>
                    <div>
                        <h1 className="text-lg font-bold leading-tight">
                            Pengunjung Harian
                        </h1>
                        <p className="text-xs text-muted-foreground">
                            Bandy Gym · Registrasi daily visitor & pembayaran
                        </p>
                    </div>
                </div>
                <div className="text-center">
                    <div className="text-lg font-bold">
                        {summary.total ?? summary.total_visitors ?? 0}
                    </div>
                    <div className="text-xs text-muted-foreground">Hari Ini</div>
                </div>
            </motion.div>

            {/* Flash messages */}
            {flash.success && (
                <div className="rounded-lg border border-orange-300 bg-orange-50 px-4 py-2.5 text-sm text-orange-800">
                    <strong>{flash.success}</strong>
                    {flash.receipt_number && (
                        <span className="ml-2 font-mono text-xs">
                            {flash.receipt_number}
                        </span>
                    )}
                    {flash.amount && (
                        <span className="ml-2">
                            · {fmt(flash.amount)}
                        </span>
                    )}
                </div>
            )}
            {flash.error && (
                <div className="rounded-lg border border-red-300 bg-red-50 px-4 py-2.5 text-sm text-red-700">
                    {flash.error}
                </div>
            )}

            {/* Success banner */}
            <AnimatePresence>
                {lastSuccess && (
                    <motion.div
                        initial={{ opacity: 0, y: -10, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -10, scale: 0.97 }}
                        transition={{ duration: 0.25 }}
                        className="flex items-center gap-3 rounded-xl border-2 px-4 py-3"
                        style={{
                            borderColor: BRAND.primary,
                            backgroundColor: `${BRAND.primary}12`,
                        }}
                    >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-100">
                            <CheckCircle className="h-5 w-5 text-emerald-600" />
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-bold">
                                {lastSuccess.name} berhasil bayar
                            </p>
                            <p className="text-xs text-muted-foreground">
                                {lastSuccess.type} Pass · {lastSuccess.price} ·{' '}
                                <span className="font-mono">{lastSuccess.receiptNumber}</span>
                            </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => handlePrintStruk(lastSuccess)}
                                className="gap-1"
                            >
                                <Printer className="h-3.5 w-3.5" />
                                Cetak
                            </Button>
                            <button
                                type="button"
                                onClick={() => setLastSuccess(null)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                ✕
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <form onSubmit={handleSubmit} className="grid flex-1 grid-cols-1 gap-4 lg:grid-cols-3">
                {/* ================= LEFT: visitor + type ================= */}
                <div className="space-y-4 lg:col-span-2">
                    <Card>
                        <CardContent className="space-y-4 p-5">
                            <div className="space-y-1.5">
                                <Label htmlFor="visitorName">Nama Pengunjung *</Label>
                                <Input
                                    id="visitorName"
                                    ref={nameInputRef}
                                    autoFocus
                                    value={data.visitor_name}
                                    onChange={(e) =>
                                        setData('visitor_name', e.target.value)
                                    }
                                    placeholder="Nama lengkap pengunjung..."
                                    className={errors.visitor_name ? 'border-red-500' : ''}
                                />
                                {errors.visitor_name && (
                                    <p className="text-xs text-red-600">
                                        {errors.visitor_name}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label>Tipe Pengunjung *</Label>
                                {dailyPlans.length === 0 ? (
                                    <p className="text-sm text-yellow-600">
                                        Data harga belum tersedia. Silakan hubungi admin.
                                    </p>
                                ) : (
                                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                                        {dailyPlans.map((plan) => {
                                            const Icon = getIcon(plan.name);
                                            const isSelected =
                                                data.visitor_type_id === plan.id.toString();
                                            return (
                                                <button
                                                    type="button"
                                                    key={plan.id}
                                                    onClick={() =>
                                                        setData('visitor_type_id', plan.id.toString())
                                                    }
                                                    className="rounded-lg border-2 p-3 text-left transition-all hover:shadow-sm"
                                                    style={
                                                        isSelected
                                                            ? {
                                                                borderColor: BRAND.primary,
                                                                backgroundColor: `${BRAND.primary}12`,
                                                            }
                                                            : { borderColor: '#e5e7eb' }
                                                    }
                                                >
                                                    <div className="mb-1.5 flex items-center gap-2">
                                                        <div
                                                            className="flex h-6 w-6 items-center justify-center rounded-md"
                                                            style={{
                                                                backgroundColor: isSelected
                                                                    ? BRAND.primary
                                                                    : '#f3f4f6',
                                                            }}
                                                        >
                                                            <Icon
                                                                className="h-3.5 w-3.5"
                                                                style={{
                                                                    color: isSelected
                                                                        ? 'white'
                                                                        : '#6b7280',
                                                                }}
                                                            />
                                                        </div>
                                                        <span className="text-sm font-semibold">
                                                            {plan.name}
                                                        </span>
                                                    </div>
                                                    <p className="text-lg font-bold">
                                                        {fmt(plan.price)}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {plan.features || 'Daily pass 1 hari'}
                                                    </p>
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}
                                {errors.visitor_type_id && (
                                    <p className="text-xs text-red-600">
                                        {errors.visitor_type_id}
                                    </p>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Pengunjung hari ini */}
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm">
                                Pengunjung Hari Ini ({todayVisitors.length})
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {todayVisitors.length === 0 ? (
                                <div className="flex flex-col items-center justify-center gap-2 py-6 text-center">
                                    <div
                                        className="flex h-11 w-11 items-center justify-center rounded-full"
                                        style={{ backgroundColor: `${BRAND.primary}15` }}
                                    >
                                        <Users className="h-5 w-5" style={{ color: BRAND.primary }} />
                                    </div>
                                    <p className="text-sm text-muted-foreground">
                                        Belum ada pengunjung hari ini
                                    </p>
                                </div>
                            ) : (
                                <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
                                    {todayVisitors.map((visitor) => (
                                        <div
                                            key={visitor.id}
                                            className="flex items-center justify-between rounded-lg border px-3 py-2"
                                        >
                                            <div>
                                                <p className="text-sm font-medium">
                                                    {visitor.visitor_name}
                                                </p>
                                                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                                                    <span
                                                        className={`rounded px-1.5 py-0.5 text-[10px] ${getPlanBadgeClass(visitor.visitor_type)}`}
                                                    >
                                                        {visitor.visitor_type}
                                                    </span>
                                                    {new Date(visitor.check_in_time).toLocaleTimeString([], {
                                                        hour: '2-digit',
                                                        minute: '2-digit',
                                                    })}
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-sm font-bold">
                                                    {fmt(visitor.price)}
                                                </p>
                                                <p className="font-mono text-[10px] text-muted-foreground">
                                                    {visitor.receipt_number}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* ================= RIGHT: payment + summary (sticky) ================= */}
                <div className="lg:col-span-1">
                    <div className="sticky top-4 space-y-4">
                        {/* Payment method */}
                        <Card>
                            <CardContent className="space-y-3 p-5">
                                <p className="text-sm font-semibold">
                                    Metode Pembayaran
                                </p>
                                <div className="grid grid-cols-2 gap-2">
                                    {paymentMethods.map((method) => {
                                        const Icon = method.icon;
                                        const isSelected =
                                            data.payment_method === method.value;
                                        return (
                                            <button
                                                type="button"
                                                key={method.value}
                                                onClick={() =>
                                                    setData('payment_method', method.value)
                                                }
                                                className="flex flex-col items-center gap-1 rounded-lg border-2 px-2 py-3 text-center transition-all"
                                                style={
                                                    isSelected
                                                        ? {
                                                            borderColor: BRAND.primary,
                                                            backgroundColor: `${BRAND.primary}10`,
                                                        }
                                                        : { borderColor: '#e5e7eb' }
                                                }
                                            >
                                                <Icon
                                                    className="h-4 w-4"
                                                    style={{
                                                        color: isSelected
                                                            ? BRAND.primaryDark
                                                            : '#9ca3af',
                                                    }}
                                                />
                                                <span className="text-xs font-medium">
                                                    {method.label}
                                                </span>
                                                <span className="text-[10px] text-muted-foreground">
                                                    {method.desc}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Summary + submit */}
                        <Card style={{ borderColor: BRAND.primary }}>
                            <CardContent className="space-y-3 p-5">
                                <p className="text-sm font-semibold">Ringkasan</p>
                                <div className="space-y-1.5 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Tipe</span>
                                        <span className="font-medium">
                                            {selectedPlan ? `${selectedPlan.name} Pass` : '—'}
                                        </span>
                                    </div>
                                    <div className="flex justify-between border-t pt-1.5">
                                        <span className="text-muted-foreground">Total</span>
                                        <span
                                            className="font-bold"
                                            style={{ color: BRAND.primary }}
                                        >
                                            {selectedPlan
                                                ? fmt(selectedPlan.price)
                                                : '—'}
                                        </span>
                                    </div>
                                </div>

                                <Button
                                    type="submit"
                                    disabled={
                                        processing ||
                                        !data.visitor_name.trim() ||
                                        !data.visitor_type_id
                                    }
                                    size="lg"
                                    className="w-full"
                                    style={{ backgroundColor: BRAND.primary, color: 'white' }}
                                >
                                    {processing ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            Memproses...
                                        </>
                                    ) : (
                                        'Bayar Sekarang'
                                    )}
                                </Button>
                            </CardContent>
                        </Card>

                        {/* Ringkasan hari ini — stats ringkas */}
                        <Card>
                            <CardContent className="space-y-3 p-5">
                                <p className="text-sm font-semibold">Statistik Hari Ini</p>
                                <div className="grid grid-cols-2 gap-3 text-sm">
                                    <div>
                                        <p
                                            className="text-lg font-bold"
                                            style={{ color: BRAND.primary }}
                                        >
                                            {summary.total ?? summary.total_visitors ?? 0}
                                        </p>
                                        <p className="text-xs text-muted-foreground">Pengunjung</p>
                                    </div>
                                    <div>
                                        <p className="text-lg font-bold text-orange-600">
                                            Rp{' '}
                                            {summary.revenue_formatted ??
                                                (typeof summary.revenue === 'number'
                                                    ? Number(summary.revenue).toLocaleString('id-ID')
                                                    : '0')}
                                        </p>
                                        <p className="text-xs text-muted-foreground">Revenue</p>
                                    </div>
                                </div>
                                <div className="flex justify-between border-t pt-2 text-xs text-muted-foreground">
                                    <span>
                                        Pelajar: {summary.by_type?.pelajar?.count ?? summary.by_type?.pelajar ?? 0}
                                    </span>
                                    <span>
                                        Umum: {summary.by_type?.umum?.count ?? summary.by_type?.umum ?? 0}
                                    </span>
                                    <span>
                                        Exec: {summary.by_type?.executive?.count ?? summary.by_type?.executive ?? 0}
                                    </span>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </form>

            {/* ========== KONFIRMASI DIALOG ========== */}
            <AlertDialog open={showConfirm} onOpenChange={setShowConfirm}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle className="flex items-center gap-2">
                            <CheckCircle className="h-5 w-5 text-orange-500" />
                            Konfirmasi Bayar Pengunjung
                        </AlertDialogTitle>
                        <AlertDialogDescription asChild>
                            <div className="space-y-3 pt-2">
                                <div className="rounded-lg border bg-gray-50 p-4 dark:bg-gray-900">
                                    <div className="grid grid-cols-2 gap-2 text-sm">
                                        <span className="text-muted-foreground">Nama</span>
                                        <span className="font-semibold">{data.visitor_name}</span>
                                        <span className="text-muted-foreground">Tipe</span>
                                        <span className="font-semibold">
                                            {selectedPlan?.name ?? '-'}
                                        </span>
                                        <span className="text-muted-foreground">Harga</span>
                                        <span className="font-bold" style={{ color: BRAND.primary }}>
                                            {fmt(selectedPlan?.price ?? 0)}
                                        </span>
                                        <span className="text-muted-foreground">Pembayaran</span>
                                        <span className="font-semibold capitalize">{data.payment_method}</span>
                                    </div>
                                </div>
                                <p className="text-sm text-muted-foreground">
                                    Pastikan data sudah benar sebelum melanjutkan.
                                </p>
                            </div>
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Batal</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleConfirmSubmit}
                            style={{ backgroundColor: BRAND.primary, color: 'white' }}
                        >
                            Ya, Bayar Sekarang
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}