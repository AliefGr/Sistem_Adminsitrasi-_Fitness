// resources/js/Pages/MembershipPlans/Create.tsx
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Package } from 'lucide-react';
import { toast } from 'sonner';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: dashboard() },
    { title: 'Paket Membership', href: '/membership-plans' },
    { title: 'Buat Paket', href: '#' },
];

const PLAN_TYPES = [
    { value: 'daily',     label: 'Harian (Daily Pass)' },
    { value: 'monthly',   label: 'Bulanan (Monthly)' },
    { value: 'quarterly', label: '3 Bulan (Quarterly)' },
    { value: 'yearly',    label: 'Tahunan (Yearly)' },
];

const formatPreview = (val: string | number) => {
    const n = typeof val === 'string' ? parseFloat(val) : val;
    if (!n || isNaN(n)) return null;
    return new Intl.NumberFormat('id-ID', {
        style: 'currency', currency: 'IDR', minimumFractionDigits: 0,
    }).format(n);
};

export default function MembershipPlanCreate() {
    const { data, setData, post, processing, errors } = useForm({
        name:          '',
        type:          'monthly',
        price:         '' as string | number,
        duration_days: '' as string | number,
        features:      '',
        is_active:     true,
    });

    const handleNumber = (field: 'price' | 'duration_days', value: string) => {
        if (value === '') { setData(field, ''); return; }
        const n = parseFloat(value);
        if (!isNaN(n) && n >= 0) setData(field, n);
    };

    const toStr = (v: string | number) => (v === '' ? '' : v.toString());

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/membership-plans', {
            data: {
                ...data,
                price:         data.price         === '' ? 0 : Number(data.price),
                duration_days: data.duration_days  === '' ? 1 : Number(data.duration_days),
            },
            onSuccess: () => toast.success('Paket berhasil dibuat!'),
            onError:   () => toast.error('Gagal membuat paket'),
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Buat Paket Membership" />

            <div className="flex h-full flex-1 flex-col gap-6 p-4">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <Link href="/membership-plans">
                        <Button variant="ghost" size="icon" className="rounded-xl">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500">
                            <Package className="h-5 w-5 text-white" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight">Buat Paket Baru</h1>
                            <p className="text-sm text-muted-foreground">Tambahkan paket membership baru ke gym Anda</p>
                        </div>
                    </div>
                </div>

                <form onSubmit={submit}>
                    <div className="grid gap-6 lg:grid-cols-3">
                        {/* Main form */}
                        <div className="lg:col-span-2">
                            <Card className="rounded-2xl">
                                <CardHeader>
                                    <CardTitle>Informasi Paket</CardTitle>
                                    <CardDescription>Isi detail paket membership</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-5">
                                    {/* Nama */}
                                    <div className="space-y-2">
                                        <Label htmlFor="name">Nama Paket *</Label>
                                        <Input
                                            id="name"
                                            value={data.name}
                                            onChange={(e) => setData('name', e.target.value)}
                                            placeholder="Contoh: Paket Bulanan Premium"
                                            className={errors.name ? 'border-red-500' : ''}
                                            autoFocus
                                        />
                                        {errors.name && <p className="text-sm text-red-600">{errors.name}</p>}
                                    </div>

                                    {/* Tipe & Durasi */}
                                    <div className="grid gap-4 md:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label htmlFor="type">Tipe Paket *</Label>
                                            <Select value={data.type} onValueChange={(v) => setData('type', v)}>
                                                <SelectTrigger>
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {PLAN_TYPES.map((t) => (
                                                        <SelectItem key={t.value} value={t.value}>
                                                            {t.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            {errors.type && <p className="text-sm text-red-600">{errors.type}</p>}
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="duration">Durasi (Hari) *</Label>
                                            <Input
                                                id="duration"
                                                type="number"
                                                value={toStr(data.duration_days)}
                                                onChange={(e) => handleNumber('duration_days', e.target.value)}
                                                min="1"
                                                placeholder="30"
                                                className={errors.duration_days ? 'border-red-500' : ''}
                                            />
                                            {errors.duration_days && <p className="text-sm text-red-600">{errors.duration_days}</p>}
                                        </div>
                                    </div>

                                    {/* Harga */}
                                    <div className="space-y-2">
                                        <Label htmlFor="price">Harga (IDR) *</Label>
                                        <Input
                                            id="price"
                                            type="number"
                                            value={toStr(data.price)}
                                            onChange={(e) => handleNumber('price', e.target.value)}
                                            placeholder="200000"
                                            min="0"
                                            step="1000"
                                            className={errors.price ? 'border-red-500' : ''}
                                        />
                                        {/* Preview harga */}
                                        {formatPreview(data.price) && (
                                            <p className="text-sm font-medium text-orange-600">
                                                = {formatPreview(data.price)}
                                            </p>
                                        )}
                                        {errors.price && <p className="text-sm text-red-600">{errors.price}</p>}
                                    </div>

                                    {/* Fitur */}
                                    <div className="space-y-2">
                                        <Label htmlFor="features">Fitur & Keuntungan</Label>
                                        <Textarea
                                            id="features"
                                            value={data.features}
                                            onChange={(e) => setData('features', e.target.value)}
                                            placeholder="Contoh: Akses gym penuh, loker gratis, kelas yoga 2x seminggu..."
                                            rows={4}
                                            className={errors.features ? 'border-red-500' : ''}
                                        />
                                        {errors.features && <p className="text-sm text-red-600">{errors.features}</p>}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Sidebar */}
                        <div className="space-y-5">
                            {/* Status */}
                            <Card className="rounded-2xl">
                                <CardHeader>
                                    <CardTitle>Status Paket</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <Label htmlFor="is_active" className="cursor-pointer font-medium">
                                                Paket Aktif
                                            </Label>
                                            <p className="text-xs text-muted-foreground">
                                                Paket aktif tersedia untuk member baru
                                            </p>
                                        </div>
                                        <Switch
                                            id="is_active"
                                            checked={data.is_active}
                                            onCheckedChange={(c) => setData('is_active', c)}
                                            className="data-[state=checked]:bg-orange-500"
                                        />
                                    </div>
                                    <div className={`rounded-lg px-3 py-2 text-sm ${data.is_active ? 'bg-orange-50 text-orange-700' : 'bg-gray-50 text-gray-500'}`}>
                                        {data.is_active ? '✅ Akan langsung aktif setelah disimpan' : '⏸️ Paket disimpan sebagai nonaktif'}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Preview */}
                            {(data.name || data.price) && (
                                <Card className="overflow-hidden rounded-2xl">
                                    <div className="bg-gradient-to-r from-orange-500 to-orange-400 px-4 py-3">
                                        <p className="text-sm font-semibold text-white">Preview Kartu</p>
                                    </div>
                                    <CardContent className="pt-4">
                                        <p className="font-bold">{data.name || '(nama paket)'}</p>
                                        {formatPreview(data.price) && (
                                            <p className="text-lg font-bold text-orange-600">{formatPreview(data.price)}</p>
                                        )}
                                        {data.duration_days && (
                                            <p className="text-sm text-muted-foreground">{data.duration_days} hari akses</p>
                                        )}
                                    </CardContent>
                                </Card>
                            )}

                            {/* Actions */}
                            <Card className="rounded-2xl">
                                <CardContent className="space-y-3 pt-5">
                                    <Button
                                        type="submit"
                                        className="w-full bg-orange-500 text-white hover:bg-orange-600"
                                        disabled={processing}
                                    >
                                        {processing ? 'Menyimpan...' : 'Simpan Paket'}
                                    </Button>
                                    <Link href="/membership-plans">
                                        <Button variant="outline" className="w-full">
                                            Batal
                                        </Button>
                                    </Link>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
