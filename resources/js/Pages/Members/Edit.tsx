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
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { AlertTriangle, ArrowLeft, Camera, CreditCard, User } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

interface MembershipPlan {
    id: string;
    name: string;
    type: string;
    price: number;
    duration_days: number;
}

interface Member {
    id: string;
    name: string;
    email: string;
    phone: string;
    gender: string;
    address: string;
    membership_plan_id: string;
    membership_expiry: string;
    status: string;
    photo_url?: string;
}

interface Props {
    member: Member;
    membershipPlans: MembershipPlan[];
}

// Type label mapping consistent with MembershipPlans pages
const TYPE_LABELS: Record<string, string> = {
    daily: 'Harian',
    monthly: 'Bulanan',
    quarterly: '3 Bulan',
    yearly: 'Tahunan',
};

const STATUS_OPTIONS = [
    { value: 'active', label: 'Active', pill: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200' },
    { value: 'expired', label: 'Expired', pill: 'bg-orange-50 text-orange-700 ring-1 ring-orange-200' },
];

const formatPrice = (price: number) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(price);

export default function MemberEdit({ member, membershipPlans }: Props) {
    const [photoPreview, setPhotoPreview] = useState<string | null>(member.photo_url || null);
    const [showExpiredWarning, setShowExpiredWarning] = useState(false);
    const [pendingStatus, setPendingStatus] = useState<string | null>(null);

    // Hitung sisa hari aktif
    const daysLeft = Math.ceil(
        (new Date(member.membership_expiry).getTime() - Date.now()) / 86_400_000,
    );
    const isMembershipStillActive = daysLeft > 0 && member.status !== 'expired';

    const { data, setData, post, processing, errors } = useForm({
        name: member.name,
        email: member.email,
        phone: member.phone,
        gender: member.gender,
        address: member.address,
        membership_plan_id: member.membership_plan_id,
        status: member.status,
        photo: null as File | null,
        _method: 'PUT', // Method spoofing for file uploads
    });

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Members', href: '/members' },
        { title: member.name, href: `/members/${member.id}` },
        { title: 'Edit Member', href: '#' },
    ];

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        post(`/members/${member.id}`, {
            onSuccess: () => {
                toast.success('Member berhasil diperbarui!');
            },
            onError: () => {
                toast.error('Gagal memperbarui member. Periksa kembali form.');
            },
        });
    };

    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setData('photo', file);
            const reader = new FileReader();
            reader.onload = (e) => {
                setPhotoPreview(e.target?.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    // Handler saat status berubah — tampilkan warning jika force-expired
    const handleStatusChange = (value: string) => {
        if (value === 'expired' && isMembershipStillActive) {
            // Simpan pending status, tampilkan warning dulu
            setPendingStatus(value);
            setShowExpiredWarning(true);
        } else {
            setData('status', value);
        }
    };

    // Konfirmasi force-expire
    const confirmForceExpire = () => {
        if (pendingStatus) {
            setData('status', pendingStatus);
            setPendingStatus(null);
        }
        setShowExpiredWarning(false);
    };

    // Batal force-expire
    const cancelForceExpire = () => {
        setPendingStatus(null);
        setShowExpiredWarning(false);
    };

    // Only show monthly+ plans (exclude daily/visitor plans)
    const monthlyPlans = membershipPlans.filter((p) => p.type !== 'daily');

    // Group filtered plans by name (Pelajar, Umum, Umum + PT)
    const groupedPlans = monthlyPlans.reduce<Record<string, MembershipPlan[]>>((acc, plan) => {
        const group = plan.name;
        if (!acc[group]) acc[group] = [];
        acc[group].push(plan);
        return acc;
    }, {});

    const selectedPlan = monthlyPlans.find(
        (plan) => String(plan.id) === String(data.membership_plan_id),
    );

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit Member - ${member.name}`} />

            <div className="flex h-full flex-1 flex-col gap-6 p-4">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/members">
                            <Button variant="ghost" size="icon" className="rounded-xl">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500">
                                <User className="h-5 w-5 text-white" />
                            </div>
                            <div>
                                <h1 className="text-xl font-bold tracking-tight">Edit Member</h1>
                                <p className="text-sm text-muted-foreground">
                                    Perbarui informasi untuk {member.name}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="grid gap-6 lg:grid-cols-3">
                        <div className="space-y-6 lg:col-span-2">
                            {/* Personal Information */}
                            <Card className="rounded-2xl">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <User className="h-5 w-5" />
                                        Informasi Pribadi
                                    </CardTitle>
                                    <CardDescription>
                                        Data pribadi member
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid gap-4 md:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label htmlFor="name">Nama Lengkap *</Label>
                                            <Input
                                                id="name"
                                                value={data.name}
                                                onChange={(e) => setData('name', e.target.value)}
                                                placeholder="Masukkan nama lengkap"
                                                className={errors.name ? 'border-red-500' : ''}
                                            />
                                            {errors.name && <p className="text-xs text-red-600">{errors.name}</p>}
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="email">Alamat Email *</Label>
                                            <Input
                                                id="email"
                                                type="email"
                                                value={data.email}
                                                onChange={(e) => setData('email', e.target.value)}
                                                placeholder="email@contoh.com"
                                                className={errors.email ? 'border-red-500' : ''}
                                            />
                                            {errors.email && <p className="text-xs text-red-600">{errors.email}</p>}
                                        </div>
                                    </div>

                                    <div className="grid gap-4 md:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label htmlFor="phone">Nomor Telepon *</Label>
                                            <Input
                                                id="phone"
                                                value={data.phone}
                                                onChange={(e) => setData('phone', e.target.value)}
                                                placeholder="081234567890"
                                                className={errors.phone ? 'border-red-500' : ''}
                                            />
                                            {errors.phone && <p className="text-xs text-red-600">{errors.phone}</p>}
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Jenis Kelamin *</Label>
                                            <RadioGroup
                                                value={data.gender}
                                                onValueChange={(v) => setData('gender', v)}
                                                className="flex gap-4 pt-2"
                                            >
                                                <div className="flex items-center space-x-2">
                                                    <RadioGroupItem value="laki-laki" id="laki-laki" />
                                                    <Label htmlFor="laki-laki" className="cursor-pointer">Laki-laki</Label>
                                                </div>
                                                <div className="flex items-center space-x-2">
                                                    <RadioGroupItem value="perempuan" id="perempuan" />
                                                    <Label htmlFor="perempuan" className="cursor-pointer">Perempuan</Label>
                                                </div>
                                            </RadioGroup>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="address">Alamat *</Label>
                                        <Textarea
                                            id="address"
                                            value={data.address}
                                            onChange={(e) => setData('address', e.target.value)}
                                            placeholder="Masukkan alamat lengkap"
                                            rows={3}
                                            className={errors.address ? 'border-red-500' : ''}
                                        />
                                        {errors.address && <p className="text-xs text-red-600">{errors.address}</p>}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Membership & Status */}
                            <Card className="rounded-2xl">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <CreditCard className="h-5 w-5" />
                                        Membership & Status
                                    </CardTitle>
                                    <CardDescription>
                                        Pilih paket membership dan status member
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid gap-4 md:grid-cols-2">
                                        {/* Plan Dropdown - Grouped by name */}
                                        <div className="space-y-2">
                                            <Label htmlFor="plan">Paket Membership *</Label>
                                            <Select
                                                value={String(data.membership_plan_id)}
                                                onValueChange={(v) => setData('membership_plan_id', v)}
                                            >
                                                <SelectTrigger className={errors.membership_plan_id ? 'border-red-500' : ''}>
                                                    <SelectValue placeholder="Pilih paket membership" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {Object.entries(groupedPlans).map(([groupName, plans]) => (
                                                        <SelectGroup key={groupName}>
                                                            <SelectLabel className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                                                                {groupName}
                                                            </SelectLabel>
                                                            {plans.map((plan) => (
                                                                <SelectItem key={plan.id} value={String(plan.id)}>
                                                                    <div className="flex items-center gap-2">
                                                                        <span>{plan.name}</span>
                                                                        <span className="text-muted-foreground">–</span>
                                                                        <span className="text-muted-foreground">
                                                                            {TYPE_LABELS[plan.type] || plan.type}
                                                                        </span>
                                                                        <span className="ml-auto text-xs font-medium text-orange-600">
                                                                            {formatPrice(plan.price)}
                                                                        </span>
                                                                    </div>
                                                                </SelectItem>
                                                            ))}
                                                        </SelectGroup>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            {errors.membership_plan_id && (
                                                <p className="text-xs text-red-600">{errors.membership_plan_id}</p>
                                            )}
                                        </div>

                                        {/* Status Dropdown */}
                                        <div className="space-y-2">
                                            <Label htmlFor="status">Status *</Label>
                                            <Select
                                                value={data.status}
                                                onValueChange={handleStatusChange}
                                            >
                                                <SelectTrigger className={errors.status ? 'border-red-500' : ''}>
                                                    <SelectValue placeholder="Pilih status" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {STATUS_OPTIONS.map((opt) => (
                                                        <SelectItem key={opt.value} value={opt.value}>
                                                            <div className="flex items-center gap-2">
                                                                <span
                                                                    className={`inline-block h-2 w-2 rounded-full ${
                                                                        opt.value === 'active'
                                                                            ? 'bg-emerald-500'
                                                                            : 'bg-orange-400'
                                                                    }`}
                                                                />
                                                                <span>{opt.label}</span>
                                                            </div>
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            {errors.status && (
                                                <p className="text-xs text-red-600">{errors.status}</p>
                                            )}
                                            {/* Warning: sudah di force-expired */}
                                            {data.status === 'expired' && isMembershipStillActive && (
                                                <div className="flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2.5 dark:border-amber-700 dark:bg-amber-950/30">
                                                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                                                    <p className="text-[11px] text-amber-700 dark:text-amber-400 leading-relaxed">
                                                        <span className="font-semibold">Status diubah paksa ke Expired.</span>{' '}
                                                        Membership member ini masih berlaku <span className="font-semibold">{daysLeft} hari lagi</span>. Perubahan ini akan menonaktifkan akses member lebih awal.
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Selected Plan Preview - theme-safe colors */}
                                    {selectedPlan && (
                                        <div className="rounded-xl border bg-muted/50 p-4">
                                            <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                                                Detail Paket Terpilih
                                            </h4>
                                            <div className="grid grid-cols-3 gap-3">
                                                <div className="rounded-lg bg-card border px-3 py-2.5">
                                                    <p className="text-[10px] text-muted-foreground mb-0.5">Paket</p>
                                                    <p className="text-sm font-semibold">{selectedPlan.name}</p>
                                                </div>
                                                <div className="rounded-lg bg-card border px-3 py-2.5">
                                                    <p className="text-[10px] text-muted-foreground mb-0.5">Tipe</p>
                                                    <p className="text-sm font-semibold">
                                                        {TYPE_LABELS[selectedPlan.type] || selectedPlan.type}
                                                    </p>
                                                </div>
                                                <div className="rounded-lg bg-card border px-3 py-2.5">
                                                    <p className="text-[10px] text-muted-foreground mb-0.5">Harga</p>
                                                    <p className="text-sm font-semibold text-orange-500">
                                                        {formatPrice(selectedPlan.price)}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Status info note */}
                                    <div className="rounded-lg border border-dashed bg-muted/30 px-3 py-2.5">
                                        <p className="text-[11px] text-muted-foreground leading-relaxed">
                                            <span className="font-semibold">Note:</span> Status <span className="font-medium">Active</span> means the membership is valid and not expired. Status <span className="font-medium">Expired</span> means the membership period has ended.
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Right Column - Photo & Actions */}
                        <div className="space-y-6">
                            {/* Photo Upload */}
                            <Card className="rounded-2xl">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Camera className="h-5 w-5" />
                                        Foto Member
                                    </CardTitle>
                                    <CardDescription>
                                        Upload foto untuk kartu member
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex flex-col items-center gap-4">
                                        <div className="flex h-40 w-32 items-center justify-center overflow-hidden rounded-lg border-2 border-dashed bg-gray-50">
                                            {photoPreview ? (
                                                <img src={photoPreview} className="h-full w-full object-cover" />
                                            ) : (
                                                <div className="text-center">
                                                    <Camera className="mx-auto mb-2 h-8 w-8 text-gray-400" />
                                                    <p className="text-xs text-gray-500">Belum ada foto</p>
                                                </div>
                                            )}
                                        </div>
                                        <div className="w-full space-y-2">
                                            <Input
                                                id="photo"
                                                type="file"
                                                accept="image/*"
                                                onChange={handlePhotoChange}
                                                className="hidden"
                                            />
                                            <Label
                                                htmlFor="photo"
                                                className="block w-full cursor-pointer rounded-md border border-gray-300 px-4 py-2 text-center text-sm hover:bg-gray-50"
                                            >
                                                Pilih Foto
                                            </Label>
                                            <p className="text-center text-xs text-muted-foreground">
                                                JPG, PNG, maks 2MB
                                            </p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Actions */}
                            <Card className="rounded-2xl">
                                <CardHeader>
                                    <CardTitle>Aksi</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    <Button
                                        type="submit"
                                        className="w-full bg-orange-500 text-white hover:bg-orange-600"
                                        disabled={processing}
                                    >
                                        {processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                                    </Button>
                                    <Link href="/members">
                                        <Button type="button" variant="outline" className="w-full">
                                            Batal
                                        </Button>
                                    </Link>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </form>
            </div>

            {/* ── Warning Dialog: Force Expire ─────────────────── */}
            <AlertDialog open={showExpiredWarning} onOpenChange={setShowExpiredWarning}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle className="flex items-center gap-2 text-amber-600">
                            <AlertTriangle className="h-5 w-5" />
                            Peringatan: Paksa Expired?
                        </AlertDialogTitle>
                        <AlertDialogDescription asChild>
                            <div className="space-y-3">
                                <p>
                                    Membership <span className="font-semibold">{member.name}</span> masih aktif dan baru akan habis dalam{' '}
                                    <span className="font-semibold text-amber-600">{daysLeft} hari lagi</span>.
                                </p>
                                <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 dark:border-amber-800 dark:bg-amber-950/40">
                                    <p className="text-sm text-amber-800 dark:text-amber-300">
                                        ⚠️ Jika Anda tetap mengubah status ke <strong>Expired</strong>, member ini akan kehilangan akses gym lebih awal dari seharusnya dan tidak dapat check-in.
                                    </p>
                                </div>
                                <p className="text-sm">
                                    Apakah Anda yakin ingin memaksa status member menjadi <strong>Expired</strong>?
                                </p>
                            </div>
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel onClick={cancelForceExpire}>
                            Batal — Pertahankan Active
                        </AlertDialogCancel>
                        <AlertDialogAction
                            onClick={confirmForceExpire}
                            className="bg-amber-600 hover:bg-amber-700 text-white"
                        >
                            Ya, Paksa Expired
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </AppLayout>
    );
}
