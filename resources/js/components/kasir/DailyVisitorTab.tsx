// resources/js/components/kasir/DailyVisitorTab.tsx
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
import { useForm } from '@inertiajs/react';
import { Calendar, Crown, DollarSign, School, User, Users } from 'lucide-react';
import { useEffect } from 'react'; // ✅ HAPUS useState untuk axios
import { toast } from 'sonner';
import { route } from 'ziggy-js';

interface KasirIndexProps {
    activeTab: string;
    todayVisitors: any[];
    summary: any;
    flash: any;
    dailyPlans: any[]; // ✅ TAMBAH INI
}

// ICON MAPPING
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

// COLOR MAPPING
const getColor = (name: string) => {
    switch (name.toLowerCase()) {
        case 'pelajar':
        case 'student':
            return 'bg-blue-100 text-blue-800 border-blue-300';
        case 'premium':
        case 'executive':
            return 'bg-purple-100 text-purple-800 border-purple-300';
        default:
            return 'bg-green-100 text-green-800 border-green-300';
    }
};

// Interface untuk plan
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
    dailyPlans?: DailyPlan[]; // ✅ TAMBAH INI
}

export default function DailyVisitorTab({
    todayVisitors = [],
    summary = {},
    flash = {},
    dailyPlans = [], // ✅ DAPAT DARI INERTIA PROPS
}: DailyVisitorTabProps) {
    // Inertia form - PERHATIAN: visitor_type_id bukan visitor_type!
    const { data, setData, post, processing, errors, reset } = useForm({
        visitor_name: '',
        visitor_type_id: '', // ✅ PAKAI visitor_type_id (ID)
        payment_method: 'cash',
        payment_reference: '',
    });

    // Auto-select first plan saat komponen mount
    useEffect(() => {
        if (dailyPlans.length > 0 && !data.visitor_type_id) {
            setData('visitor_type_id', dailyPlans[0].id.toString());
        }
    }, [dailyPlans]);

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

        post(route('daily-visitors.checkin'), {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                toast.success('Daily visitor check-in berhasil!');
                // Reset hanya field tertentu
                reset('visitor_name');
                reset('payment_reference');
                // Reset visitor_type_id ke default
                if (dailyPlans.length > 0) {
                    setData('visitor_type_id', dailyPlans[0].id.toString());
                }
            },
            onError: (errors) => {
                console.log('Form errors:', errors);
                toast.error(
                    'Check-in gagal: ' +
                        (errors.visitor_name?.[0] ||
                            errors.visitor_type_id?.[0] ||
                            'Terjadi kesalahan'),
                );
            },
        });
    };

    // Get selected plan untuk display
    const selectedPlan =
        dailyPlans.find(
            (plan) => plan.id.toString() === data.visitor_type_id,
        ) || (dailyPlans.length > 0 ? dailyPlans[0] : null);

    return (
        <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
            {/* Success/Error Messages from Flash */}
            {flash.success && (
                <div className="rounded border border-green-400 bg-green-100 px-4 py-3 text-green-700">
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
                <div className="rounded border border-red-400 bg-red-100 px-4 py-3 text-red-700">
                    {flash.error}
                </div>
            )}

            {/* Visitor Information */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Users className="h-5 w-5" />
                        Informasi Pengunjung
                    </CardTitle>
                    <CardDescription>
                        Input data pengunjung harian
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {/* Nama Pengunjung */}
                    <div className="space-y-2">
                        <Label htmlFor="visitorName" className="required">
                            Nama Pengunjung
                        </Label>
                        <Input
                            id="visitorName"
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
                            <p className="text-sm text-red-500">
                                {errors.visitor_name}
                            </p>
                        )}
                    </div>

                    {/* Tipe Pengunjung dari DB */}
                    <div className="space-y-3">
                        <Label className="required">Tipe Pengunjung</Label>
                        {dailyPlans.length === 0 ? (
                            <p className="text-sm text-yellow-600">
                                Data harga belum tersedia. Silakan hubungi
                                admin.
                            </p>
                        ) : (
                            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                                {dailyPlans.map((plan) => {
                                    const Icon = getIcon(plan.name);
                                    const colorClass = getColor(plan.name);
                                    const isSelected =
                                        data.visitor_type_id ===
                                        plan.id.toString();

                                    return (
                                        <div
                                            key={plan.id}
                                            className={`cursor-pointer rounded-lg border p-4 transition-all ${
                                                isSelected
                                                    ? `${colorClass} border-2`
                                                    : 'border-gray-200 hover:border-gray-300'
                                            }`}
                                            onClick={() =>
                                                setData(
                                                    'visitor_type_id',
                                                    plan.id.toString(),
                                                )
                                            }
                                        >
                                            <div className="mb-2 flex items-center gap-2">
                                                <Icon className="h-4 w-4" />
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
                                            <p className="text-sm text-gray-600">
                                                {plan.features ||
                                                    'Daily pass 1 hari'}
                                            </p>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                        {errors.visitor_type_id && (
                            <p className="text-sm text-red-500">
                                {errors.visitor_type_id}
                            </p>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* Payment Information */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <DollarSign className="h-5 w-5" />
                        Detail Pembayaran
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {/* Selected Plan Display */}
                    {selectedPlan && (
                        <div
                            className={`rounded-lg border p-4 ${getColor(selectedPlan.name)}`}
                        >
                            <div className="text-center">
                                <p className="text-2xl font-bold">
                                    Rp{' '}
                                    {selectedPlan.price.toLocaleString('id-ID')}
                                </p>
                                <p className="font-semibold">
                                    {selectedPlan.name} Pass
                                </p>
                                <p className="mt-1 text-sm">
                                    {selectedPlan.features ||
                                        'Daily pass 1 hari'}
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Payment Method */}
                    <div className="space-y-3">
                        <Label className="required">Metode Pembayaran</Label>
                        <RadioGroup
                            value={data.payment_method}
                            onValueChange={(value) =>
                                setData('payment_method', value)
                            }
                            className="flex gap-4"
                        >
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem value="cash" id="cash" />
                                <Label
                                    htmlFor="cash"
                                    className="cursor-pointer"
                                >
                                    Cash
                                </Label>
                            </div>
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem value="qris" id="qris" />
                                <Label
                                    htmlFor="qris"
                                    className="cursor-pointer"
                                >
                                    QRIS
                                </Label>
                            </div>
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem value="debit" id="debit" />
                                <Label
                                    htmlFor="debit"
                                    className="cursor-pointer"
                                >
                                    Debit Card
                                </Label>
                            </div>
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem value="credit" id="credit" />
                                <Label
                                    htmlFor="credit"
                                    className="cursor-pointer"
                                >
                                    Credit Card
                                </Label>
                            </div>
                        </RadioGroup>
                    </div>

                    {/* Payment Reference for Non-Cash */}
                    {data.payment_method !== 'cash' && (
                        <div className="space-y-2">
                            <Label htmlFor="paymentReference">
                                No. Referensi Pembayaran
                            </Label>
                            <Input
                                id="paymentReference"
                                value={data.payment_reference}
                                onChange={(e) =>
                                    setData('payment_reference', e.target.value)
                                }
                                placeholder="No. transaksi QRIS/Debit..."
                            />
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Action Button */}
            <form onSubmit={handleSubmit}>
                <Button
                    type="submit"
                    disabled={
                        processing ||
                        !data.visitor_name.trim() ||
                        !data.visitor_type_id
                    }
                    className="w-full"
                    size="lg"
                >
                    {processing ? (
                        <>⏳ Processing...</>
                    ) : selectedPlan ? (
                        <>
                            🎫 Process {selectedPlan.name} Pass - Rp{' '}
                            {selectedPlan.price.toLocaleString('id-ID')}
                        </>
                    ) : (
                        'Pilih Tipe Pengunjung'
                    )}
                </Button>
            </form>

            {/* Today's Summary */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Calendar className="h-5 w-5" />
                        Ringkasan Hari Ini
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-3 gap-4">
                        <div className="text-center">
                            <p className="text-2xl font-bold">
                                {summary.total ?? summary.total_visitors ?? 0}
                            </p>
                            <p className="text-sm text-gray-600">
                                Total Pengunjung
                            </p>
                        </div>
                        <div className="text-center">
                            <p className="text-2xl font-bold">
                                Rp{' '}
                                {summary.revenue_formatted ??
                                    (typeof summary.revenue === 'number'
                                        ? summary.revenue.toLocaleString('id-ID')
                                        : '0')}
                            </p>
                            <p className="text-sm text-gray-600">
                                Total Revenue
                            </p>
                        </div>
                        <div className="text-center text-sm">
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

            {/* Today's Visitors List */}
            {todayVisitors.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm">
                            Pengunjung Hari Ini ({todayVisitors.length})
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="max-h-60 space-y-2 overflow-y-auto">
                            {todayVisitors.map((visitor) => (
                                <div
                                    key={visitor.id}
                                    className="flex items-center justify-between border-b pb-2"
                                >
                                    <div>
                                        <p className="font-medium">
                                            {visitor.visitor_name}
                                        </p>
                                        <p className="text-sm text-gray-600">
                                            <span
                                                className={`rounded px-2 py-1 text-xs ${getColor(
                                                    visitor.visitor_type,
                                                )}`}
                                            >
                                                {visitor.visitor_type}
                                            </span>
                                            {' • '}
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
                                        <p className="font-mono text-xs text-gray-500">
                                            {visitor.receipt_number}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Information */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-sm">
                        ℹ️ Informasi Daily Pass
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm text-muted-foreground">
                    <p>
                        • <strong>Daily Pass</strong> berlaku untuk 1 hari (jam
                        operasional)
                    </p>
                    <p>
                        • <strong>Pelajar</strong> wajib menunjukkan kartu
                        pelajar/mahasiswa
                    </p>
                    <p>
                        • <strong>Executive/Premium</strong> include personal
                        locker & towel
                    </p>
                    <p>• Receipt number berlaku sebagai bukti pembayaran</p>
                    <p>• Data pengunjung tersimpan untuk laporan statistik</p>
                </CardContent>
            </Card>
        </div>
    );
}
