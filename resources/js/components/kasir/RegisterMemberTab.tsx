// resources/js/components/kasir/RegisterMemberTab.tsx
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
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { BRAND } from '@/lib/brand';
import { useForm, usePage } from '@inertiajs/react';
import { motion } from 'framer-motion';
import {
    Camera,
    CheckCircle,
    CreditCard,
    Loader2,
    User,
    UserPlus,
    Wallet,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

const fmt = (n: number | string) => 'Rp ' + Number(n ?? 0).toLocaleString('id-ID');

interface MembershipPlan {
    id: string;
    name: string;
    price: number;
    duration_days: number;
    is_active: boolean;
}

declare global {
    interface Window {
        snap: any;
    }
}

export default function RegisterMemberTab() {
    const [previewPhoto, setPreviewPhoto] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [selectedPlan, setSelectedPlan] = useState<MembershipPlan | null>(
        null,
    );
    const [showConfirm, setShowConfirm] = useState(false);
    const [registeredMember, setRegisteredMember] = useState<{
        name: string;
        plan: string;
    } | null>(null);

    const { membership_plans } = usePage<{
        membership_plans: MembershipPlan[];
    }>().props;

    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        phone: '',
        gender: '',
        address: '',
        photo: null as File | null,
        membership_plan_id: '',
        payment_method: 'midtrans',
    });

    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setData('photo', file);
            setPreviewPhoto(URL.createObjectURL(file));
        }
    };

    const handlePlanChange = (planId: string) => {
        const plan = membership_plans.find((p) => p.id.toString() === planId);
        setSelectedPlan(plan || null);
        setData('membership_plan_id', planId);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!data.name || !data.email || !data.membership_plan_id) {
            toast.error('Harap isi nama, email, dan pilih paket membership');
            return;
        }
        setShowConfirm(true);
    };

    const handleConfirmSubmit = async () => {
        setShowConfirm(false);
        setIsLoading(true);
        const submittedName = data.name;
        const submittedPlan = selectedPlan?.name ?? '';
        try {
            await post('/members/register', {
                preserveScroll: true,
                onSuccess: () => {
                    if (data.payment_method !== 'midtrans') {
                        setRegisteredMember({
                            name: submittedName,
                            plan: submittedPlan,
                        });
                        resetForm();
                    }
                },
                onError: () =>
                    toast.error('Gagal mendaftarkan member. Cek data kembali.'),
            });
        } catch {
            toast.error('Terjadi kesalahan sistem');
        } finally {
            setIsLoading(false);
        }
    };

    const resetForm = () => {
        reset();
        setPreviewPhoto(null);
        setSelectedPlan(null);
        setData({
            name: '',
            email: '',
            phone: '',
            gender: '',
            address: '',
            photo: null,
            membership_plan_id: '',
            payment_method: 'midtrans',
        });
    };

    const activePlans = membership_plans?.filter((p) => p.is_active) || [];

    const paymentMethods = [
        {
            value: 'midtrans',
            label: 'Bayar Online',
            description: 'Kartu / E-Wallet / VA',
            icon: CreditCard,
        },
        {
            value: 'cash',
            label: 'Cash di Tempat',
            description: 'Tunai langsung',
            icon: Wallet,
        },
    ];

    return (
        <div className="mx-auto flex h-full max-w-6xl flex-1 flex-col gap-4 p-4">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-3 rounded-xl border bg-card px-5 py-3.5"
            >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-50 ring-1 ring-orange-100">
                    <UserPlus className="h-5 w-5 text-orange-500" />
                </div>
                <div>
                    <h1 className="text-lg font-bold leading-tight">
                        Registrasi Member Baru
                    </h1>
                    <p className="text-xs text-muted-foreground">
                        Bandy Gym · Daftarkan member dan pilih paket
                        membership
                    </p>
                </div>
            </motion.div>

            {/* Success banner */}
            {registeredMember && (
                <motion.div
                    initial={{ opacity: 0, y: -10, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    className="flex flex-col gap-3 rounded-xl border-2 p-4 sm:flex-row sm:items-center sm:justify-between"
                    style={{
                        borderColor: BRAND.primary,
                        backgroundColor: `${BRAND.primary}12`,
                    }}
                >
                    <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-100">
                            <CheckCircle className="h-5 w-5 text-emerald-600" />
                        </div>
                        <div>
                            <p className="text-sm font-bold">
                                {registeredMember.name} berhasil didaftarkan
                            </p>
                            <p className="text-xs text-muted-foreground">
                                Paket: {registeredMember.plan}
                            </p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => setRegisteredMember(null)}
                        >
                            + Daftarkan Lagi
                        </Button>
                        <button
                            type="button"
                            onClick={() => setRegisteredMember(null)}
                            className="text-gray-400 hover:text-gray-600"
                        >
                            ✕
                        </button>
                    </div>
                </motion.div>
            )}

            <form
                onSubmit={handleSubmit}
                className="grid flex-1 grid-cols-1 gap-4 lg:grid-cols-3"
            >
                {/* ================= LEFT: form fields ================= */}
                <div className="space-y-4 lg:col-span-2">
                    {/* Personal info */}
                    <Card>
                        <CardContent className="space-y-4 p-5">
                            <div className="flex items-center gap-4">
                                {/* Avatar uploader */}
                                <label
                                    htmlFor="photo"
                                    className="group relative h-16 w-16 shrink-0 cursor-pointer overflow-hidden rounded-full border-2 border-dashed border-gray-300 bg-gray-50 transition-colors hover:border-orange-400"
                                >
                                    {previewPhoto ? (
                                        <img
                                            src={previewPhoto}
                                            alt="Preview"
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <div className="flex h-full w-full items-center justify-center">
                                            <User className="h-6 w-6 text-gray-300" />
                                        </div>
                                    )}
                                    <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors group-hover:bg-black/40">
                                        <Camera className="h-4 w-4 text-white opacity-0 transition-opacity group-hover:opacity-100" />
                                    </div>
                                    <input
                                        id="photo"
                                        type="file"
                                        accept="image/*"
                                        onChange={handlePhotoChange}
                                        className="hidden"
                                    />
                                </label>
                                <div>
                                    <p className="text-sm font-semibold">
                                        Informasi Personal
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        Foto opsional · klik lingkaran untuk
                                        unggah
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                <div className="space-y-1.5">
                                    <Label htmlFor="name">Nama Lengkap *</Label>
                                    <Input
                                        id="name"
                                        value={data.name}
                                        onChange={(e) =>
                                            setData('name', e.target.value)
                                        }
                                        placeholder="Nama lengkap..."
                                        required
                                    />
                                    {errors.name && (
                                        <p className="text-xs text-red-600">
                                            {errors.name}
                                        </p>
                                    )}
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="email">Email *</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        value={data.email}
                                        onChange={(e) =>
                                            setData('email', e.target.value)
                                        }
                                        placeholder="email@example.com"
                                        required
                                    />
                                    {errors.email && (
                                        <p className="text-xs text-red-600">
                                            {errors.email}
                                        </p>
                                    )}
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="phone">Nomor HP *</Label>
                                    <Input
                                        id="phone"
                                        value={data.phone}
                                        onChange={(e) =>
                                            setData('phone', e.target.value)
                                        }
                                        placeholder="081234567890"
                                        required
                                    />
                                    {errors.phone && (
                                        <p className="text-xs text-red-600">
                                            {errors.phone}
                                        </p>
                                    )}
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="gender">
                                        Jenis Kelamin *
                                    </Label>
                                    <Select
                                        value={data.gender}
                                        onValueChange={(value) =>
                                            setData('gender', value)
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Pilih jenis kelamin" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="laki-laki">
                                                Laki-laki
                                            </SelectItem>
                                            <SelectItem value="perempuan">
                                                Perempuan
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                    {errors.gender && (
                                        <p className="text-xs text-red-600">
                                            {errors.gender}
                                        </p>
                                    )}
                                </div>
                                <div className="space-y-1.5 md:col-span-2">
                                    <Label htmlFor="address">Alamat *</Label>
                                    <Input
                                        id="address"
                                        value={data.address}
                                        onChange={(e) =>
                                            setData('address', e.target.value)
                                        }
                                        placeholder="Alamat lengkap..."
                                        required
                                    />
                                    {errors.address && (
                                        <p className="text-xs text-red-600">
                                            {errors.address}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Plan selection */}
                    <Card>
                        <CardContent className="space-y-3 p-5">
                            <p className="text-sm font-semibold">
                                Paket Membership *
                            </p>
                            {activePlans.length === 0 ? (
                                <p className="text-sm text-yellow-600">
                                    Tidak ada paket aktif. Hubungi admin.
                                </p>
                            ) : (
                                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                                    {activePlans.map((plan) => {
                                        const isSelected =
                                            data.membership_plan_id ===
                                            plan.id.toString();
                                        return (
                                            <button
                                                type="button"
                                                key={plan.id}
                                                onClick={() =>
                                                    handlePlanChange(
                                                        plan.id.toString(),
                                                    )
                                                }
                                                className="flex items-center justify-between gap-2 rounded-lg border-2 px-3 py-2.5 text-left transition-all hover:shadow-sm"
                                                style={
                                                    isSelected
                                                        ? {
                                                            borderColor:
                                                                BRAND.primary,
                                                            backgroundColor: `${BRAND.primary}12`,
                                                        }
                                                        : {
                                                            borderColor:
                                                                '#e5e7eb',
                                                        }
                                                }
                                            >
                                                <div className="min-w-0">
                                                    <p className="truncate text-sm font-semibold leading-tight">
                                                        {plan.name}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {plan.duration_days}{' '}
                                                        hari
                                                    </p>
                                                    <p
                                                        className="mt-0.5 text-sm font-bold"
                                                        style={{
                                                            color: isSelected
                                                                ? BRAND.primaryDark
                                                                : '#16a34a',
                                                        }}
                                                    >
                                                        Rp{' '}
                                                        {Number(plan.price).toLocaleString(
                                                            'id-ID',
                                                        )}
                                                    </p>
                                                </div>
                                                <div
                                                    className={`h-4 w-4 shrink-0 rounded-full border-2 ${isSelected
                                                            ? 'border-transparent'
                                                            : 'border-gray-300'
                                                        }`}
                                                    style={
                                                        isSelected
                                                            ? {
                                                                backgroundColor:
                                                                    BRAND.primary,
                                                            }
                                                            : {}
                                                    }
                                                />
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                            {errors.membership_plan_id && (
                                <p className="text-xs text-red-600">
                                    {errors.membership_plan_id}
                                </p>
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
                                            data.payment_method ===
                                            method.value;
                                        return (
                                            <button
                                                type="button"
                                                key={method.value}
                                                onClick={() =>
                                                    setData(
                                                        'payment_method',
                                                        method.value,
                                                    )
                                                }
                                                className="flex flex-col items-center gap-1 rounded-lg border-2 px-2 py-3 text-center transition-all"
                                                style={
                                                    isSelected
                                                        ? {
                                                            borderColor:
                                                                BRAND.primary,
                                                            backgroundColor: `${BRAND.primary}10`,
                                                        }
                                                        : {
                                                            borderColor:
                                                                '#e5e7eb',
                                                        }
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
                                                <span className="text-xs font-medium leading-tight">
                                                    {method.label}
                                                </span>
                                                <span className="text-[10px] text-muted-foreground">
                                                    {method.description}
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
                                <p className="text-sm font-semibold">
                                    Ringkasan
                                </p>
                                <div className="space-y-1.5 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">
                                            Paket
                                        </span>
                                        <span className="font-medium">
                                            {selectedPlan
                                                ? selectedPlan.name
                                                : '—'}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">
                                            Durasi
                                        </span>
                                        <span className="font-medium">
                                            {selectedPlan
                                                ? `${selectedPlan.duration_days} hari`
                                                : '—'}
                                        </span>
                                    </div>
                                    <div className="flex justify-between border-t pt-1.5">
                                        <span className="text-muted-foreground">
                                            Total
                                        </span>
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
                                        isLoading ||
                                        !data.membership_plan_id
                                    }
                                    size="lg"
                                    className="w-full"
                                    style={{
                                        backgroundColor: BRAND.primary,
                                        color: 'white',
                                    }}
                                >
                                    {isLoading ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            Memproses...
                                        </>
                                    ) : (
                                        'Daftarkan Member'
                                    )}
                                </Button>

                                <p className="text-center text-[11px] leading-snug text-muted-foreground">
                                    Kode member & password dibuat otomatis.{' '}
                                    {data.payment_method === 'midtrans'
                                        ? 'Member aktif setelah pembayaran berhasil, welcome email terkirim otomatis.'
                                        : 'Member langsung aktif setelah registrasi.'}
                                </p>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </form>

            {/* ========== KONFIRMASI REGISTRASI DIALOG ========== */}
            <AlertDialog open={showConfirm} onOpenChange={setShowConfirm}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle className="flex items-center gap-2">
                            <CheckCircle className="h-5 w-5 text-orange-500" />
                            Konfirmasi Registrasi
                        </AlertDialogTitle>
                        <AlertDialogDescription asChild>
                            <div className="space-y-3 pt-2">
                                <div className="rounded-lg border bg-gray-50 p-4 dark:bg-gray-900">
                                    <div className="grid grid-cols-2 gap-2 text-sm">
                                        <span className="text-muted-foreground">
                                            Nama
                                        </span>
                                        <span className="font-semibold">
                                            {data.name || '-'}
                                        </span>
                                        <span className="text-muted-foreground">
                                            Email
                                        </span>
                                        <span className="font-semibold">
                                            {data.email || '-'}
                                        </span>
                                        <span className="text-muted-foreground">
                                            Paket
                                        </span>
                                        <span className="font-semibold">
                                            {selectedPlan?.name ?? '-'}
                                        </span>
                                        <span className="text-muted-foreground">
                                            Harga
                                        </span>
                                        <span
                                            className="font-bold"
                                            style={{ color: BRAND.primary }}
                                        >
                                            {selectedPlan
                                                ? fmt(selectedPlan.price)
                                                : '-'}
                                        </span>
                                        <span className="text-muted-foreground">
                                            Durasi
                                        </span>
                                        <span className="font-semibold">
                                            {selectedPlan
                                                ? `${selectedPlan.duration_days} hari`
                                                : '-'}
                                        </span>
                                        <span className="text-muted-foreground">
                                            Pembayaran
                                        </span>
                                        <span className="font-semibold capitalize">
                                            {data.payment_method ===
                                                'midtrans'
                                                ? 'Online (Midtrans)'
                                                : 'Cash'}
                                        </span>
                                    </div>
                                </div>
                                <p className="text-sm text-muted-foreground">
                                    {data.payment_method === 'midtrans'
                                        ? 'Member akan diarahkan ke halaman Midtrans untuk pembayaran.'
                                        : 'Pastikan pembayaran tunai sudah diterima sebelum konfirmasi.'}
                                </p>
                            </div>
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Batal</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleConfirmSubmit}
                            style={{
                                backgroundColor: BRAND.primary,
                                color: 'white',
                            }}
                        >
                            Ya, Daftarkan Sekarang
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}