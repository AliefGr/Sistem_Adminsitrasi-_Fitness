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
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { BRAND } from '@/lib/brand';
import { useForm } from '@inertiajs/react';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, CheckCircle, Crown, DollarSign, Printer, School, User, Users } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { route } from 'ziggy-js';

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
                            ? `Rp ${submittedPlan.price.toLocaleString('id-ID')}`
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

    return (
        <form onSubmit={handleSubmit} className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
            {/* Brand Header — konsisten dengan tab lain */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-xl border bg-card px-5 py-4"
                
            >
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-50 ring-1 ring-orange-100">
                            <Users className="h-5 w-5 text-orange-500" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold">
                                Pengunjung Harian
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                Bandy Gym · Registrasi daily visitor &
                                pembayaran
                            </p>
                        </div>
                    </div>
                    <div className="text-center">
                        <div className="text-xl font-bold">
                            {summary.total ?? summary.total_visitors ?? 0}
                        </div>
                        <div className="text-sm text-muted-foreground">Hari Ini</div>
                    </div>
                </div>
            </motion.div>

            {/* Flash messages */}
            {flash.success && (
                <div className="rounded-lg border border-orange-400 bg-orange-50 px-4 py-3 text-orange-800">
                    <strong>✓ {flash.success}</strong>
                    {flash.receipt_number && (
                        <p className="mt-1">
                            Receipt: <strong>{flash.receipt_number}</strong>
                        </p>
                    )}
                    {flash.amount && (
                        <p>Harga: Rp {flash.amount.toLocaleString('id-ID')}</p>
                    )}
                </div>
            )}
            {flash.error && (
                <div className="rounded-lg border border-red-400 bg-red-50 px-4 py-3 text-red-700">
                    {flash.error}
                </div>
            )}

            {/* ✅ Success banner — muncul 5 detik setelah registrasi berhasil */}
            <AnimatePresence>
                {lastSuccess && (
                    <motion.div
                        initial={{ opacity: 0, y: -10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -10, scale: 0.95 }}
                        transition={{ duration: 0.3 }}
                        className="flex items-center gap-4 rounded-lg border-2 px-5 py-4"
                        style={{
                            borderColor: BRAND.primary,
                            backgroundColor: `${BRAND.primary}15`,
                        }}
                    >
                        <div
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100"
                        >
                            <CheckCircle className="h-6 w-6 text-emerald-600" />
                        </div>
                        <div className="flex-1">
                            <p className="font-semibold">
                                ✅ {lastSuccess.name} berhasil bayar!
                            </p>
                            <p className="text-sm text-gray-600">
                                {lastSuccess.type} Pass · {lastSuccess.price}
                            </p>
                            <p className="mt-1 font-mono text-xs text-gray-500">
                                🧭 {lastSuccess.receiptNumber}
                            </p>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => handlePrintStruk(lastSuccess)}
                                className="flex items-center gap-1 rounded-lg border px-3 py-1.5 text-sm font-medium hover:bg-white/50"
                                title="Cetak struk"
                            >
                                <Printer className="h-4 w-4" />
                                Cetak
                            </button>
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

            {/* Visitor Information */}
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-3">
                        <div
                            className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50 ring-1 ring-orange-200"
                        >
                            <Users className="h-4.5 w-4.5 text-orange-500" />
                        </div>
                        <div>
                            <CardTitle>Informasi Pengunjung</CardTitle>
                            <CardDescription>
                                Input data pengunjung harian
                            </CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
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
                            className={
                                errors.visitor_name ? 'border-red-500' : ''
                            }
                        />
                        {errors.visitor_name && (
                            <p className="text-sm text-red-600">
                                {errors.visitor_name}
                            </p>
                        )}
                    </div>

                    <div className="space-y-3">
                        <Label>Tipe Pengunjung *</Label>
                        {dailyPlans.length === 0 ? (
                            <p className="text-sm text-yellow-600">
                                Data harga belum tersedia. Silakan hubungi
                                admin.
                            </p>
                        ) : (
                            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                                {dailyPlans.map((plan) => {
                                    const Icon = getIcon(plan.name);
                                    const isSelected =
                                        data.visitor_type_id ===
                                        plan.id.toString();
                                    return (
                                        <div
                                            key={plan.id}
                                            className="cursor-pointer rounded-lg border-2 p-4 transition-all hover:border-gray-300"
                                            style={
                                                isSelected
                                                    ? {
                                                          borderColor:
                                                              BRAND.primary,
                                                          backgroundColor: `${BRAND.primary}12`,
                                                      }
                                                    : {
                                                          borderColor:
                                                              'transparent',
                                                      }
                                            }
                                            onClick={() =>
                                                setData(
                                                    'visitor_type_id',
                                                    plan.id.toString(),
                                                )
                                            }
                                        >
                                            <div className="mb-2 flex items-center gap-2">
                                                <div
                                                    className="rounded-md p-1.5"
                                                    style={
                                                        isSelected
                                                            ? {
                                                                  backgroundColor:
                                                                      BRAND.primary,
                                                              }
                                                            : {
                                                                  backgroundColor:
                                                                      '#f3f4f6',
                                                              }
                                                    }
                                                >
                                                    <Icon
                                                        className="h-4 w-4"
                                                        style={
                                                            isSelected
                                                                ? {
                                                                      color: 'white',
                                                                  }
                                                                : {
                                                                      color: '#6b7280',
                                                                  }
                                                        }
                                                    />
                                                </div>
                                                <span className="font-semibold">
                                                    {plan.name}
                                                </span>
                                            </div>
                                            <p className="mb-1 text-2xl font-bold">
                                                Rp{' '}
                                                {plan.price.toLocaleString(
                                                    'id-ID',
                                                )}
                                            </p>
                                            <p className="text-sm text-gray-500">
                                                {plan.features ||
                                                    'Daily pass 1 hari'}
                                            </p>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                        {errors.visitor_type_id && (
                            <p className="text-sm text-red-600">
                                {errors.visitor_type_id}
                            </p>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* Payment */}
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-3">
                        <div
                            className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50 ring-1 ring-orange-200"
                        >
                            <DollarSign className="h-4.5 w-4.5 text-orange-500" />
                        </div>
                        <div>
                            <CardTitle>Detail Pembayaran</CardTitle>
                            {selectedPlan && (
                                <CardDescription>
                                    Total: Rp{' '}
                                    {selectedPlan.price.toLocaleString('id-ID')}
                                </CardDescription>
                            )}
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                    {selectedPlan && (
                        <div
                            className="rounded-lg border p-4 text-center"
                            style={{
                                borderColor: BRAND.primary,
                                backgroundColor: `${BRAND.primary}12`,
                            }}
                        >
                            <p className="text-2xl font-bold">
                                Rp {selectedPlan.price.toLocaleString('id-ID')}
                            </p>
                            <p
                                className="font-semibold"
                            >
                                {selectedPlan.name} Pass
                            </p>
                            <p className="mt-1 text-sm text-gray-500">
                                {selectedPlan.features || 'Daily pass 1 hari'}
                            </p>
                        </div>
                    )}
                    {/* === Metode Pembayaran — hanya Cash & Midtrans, konsisten dengan backend === */}
                    <div className="space-y-3">
                        <Label>Metode Pembayaran *</Label>
                        <div className="grid grid-cols-2 gap-3">
                            {[
                                { value: 'cash',     label: 'Cash',           desc: 'Bayar tunai di tempat',         icon: '💵' },
                                { value: 'midtrans', label: 'Online (Midtrans)', desc: 'Kartu/E-Wallet/VA',          icon: '💳' },
                            ].map((m) => {
                                const isSelected = data.payment_method === m.value;
                                return (
                                    <button
                                        key={m.value}
                                        type="button"
                                        onClick={() => setData('payment_method', m.value)}
                                        className="rounded-lg border-2 p-3 text-left transition-all"
                                        style={isSelected
                                            ? { borderColor: BRAND.primary, backgroundColor: `${BRAND.primary}12` }
                                            : { borderColor: '#e5e7eb' }
                                        }
                                    >
                                        <div className="mb-1 text-lg">{m.icon}</div>
                                        <p className="font-semibold text-sm">{m.label}</p>
                                        <p className="text-xs text-gray-500">{m.desc}</p>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Submit — satu tombol, dalam satu form */}
            <Button
                type="submit"
                disabled={
                    processing ||
                    !data.visitor_name.trim() ||
                    !data.visitor_type_id
                }
                className="w-full"
                size="lg"
                style={{ backgroundColor: BRAND.primary, color: 'white', fontWeight: 600 }}
            >
                {processing
                    ? '⏳ Memproses...'
                    : selectedPlan
                      ? `Bayar Sekarang · ${selectedPlan.name} Pass · Rp ${selectedPlan.price.toLocaleString('id-ID')}`
                      : 'Pilih Tipe Pengunjung'}
            </Button>

            {/* Summary */}
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-3">
                        <div
                            className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50 ring-1 ring-orange-200"
                        >
                            <Calendar className="h-4.5 w-4.5 text-orange-500" />
                        </div>
                        <CardTitle>Ringkasan Hari Ini</CardTitle>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-3 gap-4">
                        <div className="text-center">
                            <p
                                className="text-2xl font-bold"
                                style={{ color: BRAND.primary }}
                            >
                                {summary.total ?? summary.total_visitors ?? 0}
                            </p>
                            <p className="text-sm text-gray-600">
                                Total Pengunjung
                            </p>
                        </div>
                        <div className="text-center">
                            <p className="text-2xl font-bold text-orange-600">
                                Rp{' '}
                                {summary.revenue_formatted ??
                                    (typeof summary.revenue === 'number'
                                        ? summary.revenue.toLocaleString(
                                              'id-ID',
                                          )
                                        : '0')}
                            </p>
                            <p className="text-sm text-gray-600">
                                Total Revenue
                            </p>
                        </div>
                        <div className="space-y-1 text-center text-sm">
                            <p>
                                Pelajar:{' '}
                                {summary.by_type?.pelajar?.count ??
                                    summary.by_type?.pelajar ??
                                    0}
                            </p>
                            <p>
                                Umum:{' '}
                                {summary.by_type?.umum?.count ??
                                    summary.by_type?.umum ??
                                    0}
                            </p>
                            <p>
                                Executive:{' '}
                                {summary.by_type?.executive?.count ??
                                    summary.by_type?.executive ??
                                    0}
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="text-sm">
                        Pengunjung Hari Ini ({todayVisitors.length})
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {todayVisitors.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-8 text-center">
                            <div
                                className="mb-3 flex h-14 w-14 items-center justify-center rounded-full"
                                style={{ backgroundColor: `${BRAND.primary}20` }}
                            >
                                <Users className="h-7 w-7" style={{ color: BRAND.primary }} />
                            </div>
                            <p className="font-semibold text-muted-foreground">
                                Belum ada pengunjung hari ini
                            </p>
                            {/* <p className="mt-1 text-sm text-muted-foreground">
                                Daftarkan pengunjung pertama menggunakan form di atas
                            </p> */}
                        </div>
                    ) : (
                        <div className="max-h-60 space-y-2 overflow-y-auto">
                            {todayVisitors.map((visitor) => (
                                <div
                                    key={visitor.id}
                                    className="flex items-center justify-between border-b pb-2 last:border-0"
                                >
                                    <div>
                                        <p className="font-medium">
                                            {visitor.visitor_name}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            <span
                                                className={`rounded px-2 py-1 text-xs ${getPlanBadgeClass(visitor.visitor_type)}`}
                                            >
                                                {visitor.visitor_type}
                                            </span>
                                            {' · '}
                                            {new Date(
                                                visitor.check_in_time,
                                            ).toLocaleTimeString([], {
                                                hour: '2-digit',
                                                minute: '2-digit',
                                            })}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold">
                                            Rp{' '}
                                            {visitor.price?.toLocaleString(
                                                'id-ID',
                                            )}
                                        </p>
                                        <p className="font-mono text-xs text-muted-foreground">
                                            {visitor.receipt_number}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>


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
                                            Rp {selectedPlan?.price?.toLocaleString('id-ID') ?? '0'}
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
        </form>
    );
}
