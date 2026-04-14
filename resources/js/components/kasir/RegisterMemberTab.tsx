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
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { BRAND } from '@/lib/brand';
import { useForm, usePage } from '@inertiajs/react';
import { motion } from 'framer-motion';
import {
    CheckCircle,
    CreditCard,
    Loader2,
    UserPlus,
    Wallet,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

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
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [paymentData, setPaymentData] = useState<any>(null);
    const [showConfirm, setShowConfirm] = useState(false);
    // State setelah registrasi berhasil
    const [registeredMember, setRegisteredMember] = useState<{ name: string; plan: string } | null>(null);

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

    // Validasi awal — buka konfirmasi dialog
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!data.name || !data.email || !data.membership_plan_id) {
            toast.error('Harap isi nama, email, dan pilih paket membership');
            return;
        }
        setShowConfirm(true);
    };

    // Eksekusi registrasi setelah konfirmasi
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
                        setRegisteredMember({ name: submittedName, plan: submittedPlan });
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
        setPaymentData(null);
        setShowPaymentModal(false);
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

    // Hanya 2 metode yang didukung backend: cash dan midtrans
    const paymentMethods = [
        {
            value: 'midtrans',
            label: 'Bayar Online',
            description: 'Kartu Kredit/Debit, E-Wallet, VA (Midtrans)',
            icon: CreditCard,
            colorClass: 'text-purple-600',
            bgClass: 'bg-purple-50',
        },
        {
            value: 'cash',
            label: 'Cash di Tempat',
            description: 'Bayar tunai langsung di kasir',
            icon: Wallet,
            colorClass: 'text-green-600',
            bgClass: 'bg-green-50',
        },
    ];

    return (
        <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
            {/* Brand Header — konsisten dengan tab lain */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-xl p-6 shadow-lg"
                style={{
                    background: `linear-gradient(135deg, ${BRAND.primary}, ${BRAND.primaryDark})`,
                }}
            >
                <div className="flex items-center gap-4">
                    <div className="rounded-lg bg-white/20 p-3 backdrop-blur-sm">
                        <UserPlus className="h-6 w-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-white">
                            Registrasi Member Baru
                        </h1>
                        <p className="text-white/90">
                            Bandy Gym · Daftarkan member dan pilih paket
                            membership
                        </p>
                    </div>
                </div>
            </motion.div>

            {/* ✅ Success banner setelah registrasi cash berhasil */}
            {registeredMember && (
                <motion.div
                    initial={{ opacity: 0, y: -10, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    className="flex flex-col gap-3 rounded-xl border-2 p-5 sm:flex-row sm:items-center sm:justify-between"
                    style={{ borderColor: BRAND.primary, backgroundColor: `${BRAND.primary}12` }}
                >
                    <div className="flex items-center gap-3">
                        <div
                            className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full text-white"
                            style={{ backgroundColor: BRAND.primary }}
                        >
                            <CheckCircle className="h-6 w-6" />
                        </div>
                        <div>
                            <p className="font-bold" style={{ color: BRAND.primaryDark }}>
                                ✅ {registeredMember.name} berhasil didaftarkan!
                            </p>
                            <p className="text-sm text-muted-foreground">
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
                            className="gap-1"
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

            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Personal Information */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-3">
                            <div
                                className="rounded-lg p-2"
                                style={{ backgroundColor: BRAND.primary }}
                            >
                                <UserPlus className="h-5 w-5 text-white" />
                            </div>
                            <div>
                                <CardTitle>Informasi Personal</CardTitle>
                                <CardDescription>
                                    Data lengkap member baru
                                </CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div className="space-y-2">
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
                                    <p className="text-sm text-red-600">
                                        {errors.name}
                                    </p>
                                )}
                            </div>
                            <div className="space-y-2">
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
                                    <p className="text-sm text-red-600">
                                        {errors.email}
                                    </p>
                                )}
                            </div>
                            <div className="space-y-2">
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
                                    <p className="text-sm text-red-600">
                                        {errors.phone}
                                    </p>
                                )}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="gender">Jenis Kelamin *</Label>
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
                                    <p className="text-sm text-red-600">
                                        {errors.gender}
                                    </p>
                                )}
                            </div>
                            <div className="space-y-2 md:col-span-2">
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
                                    <p className="text-sm text-red-600">
                                        {errors.address}
                                    </p>
                                )}
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label>Foto Member (Opsional)</Label>
                            <div className="flex items-center gap-4">
                                <div className="flex-1">
                                    <Input
                                        type="file"
                                        accept="image/*"
                                        onChange={handlePhotoChange}
                                        className="cursor-pointer"
                                    />
                                </div>
                                {previewPhoto && (
                                    <div className="h-16 w-16 overflow-hidden rounded-lg border">
                                        <img
                                            src={previewPhoto}
                                            alt="Preview"
                                            className="h-full w-full object-cover"
                                        />
                                    </div>
                                )}
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Membership Selection */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-3">
                            <div
                                className="rounded-lg p-2"
                                style={{ backgroundColor: BRAND.primary }}
                            >
                                <CreditCard className="h-5 w-5 text-white" />
                            </div>
                            <div>
                                <CardTitle>Pilihan Membership</CardTitle>
                                <CardDescription>
                                    Pilih paket membership yang diinginkan
                                </CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label>Paket Membership *</Label>
                            {activePlans.length === 0 ? (
                                <p className="text-sm text-yellow-600">
                                    Tidak ada paket aktif. Hubungi admin.
                                </p>
                            ) : (
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                    {activePlans.map((plan) => {
                                        const isSelected = data.membership_plan_id === plan.id.toString();
                                        return (
                                            <div
                                                key={plan.id}
                                                onClick={() => handlePlanChange(plan.id.toString())}
                                                className="cursor-pointer rounded-xl border-2 p-4 transition-all hover:shadow-md"
                                                style={
                                                    isSelected
                                                        ? {
                                                              borderColor: BRAND.primary,
                                                              backgroundColor: `${BRAND.primary}15`,
                                                          }
                                                        : { borderColor: '#e5e7eb' }
                                                }
                                            >
                                                <div className="flex items-start justify-between gap-2">
                                                    <div className="flex-1">
                                                        <p className="font-semibold leading-tight">
                                                            {plan.name}
                                                        </p>
                                                        <p
                                                            className="mt-1 text-lg font-bold"
                                                            style={{ color: isSelected ? BRAND.primaryDark : '#16a34a' }}
                                                        >
                                                            Rp {plan.price.toLocaleString('id-ID')}
                                                        </p>
                                                        <p className="mt-0.5 text-xs text-muted-foreground">
                                                            {plan.duration_days} hari &middot; Aktif s/d{' '}
                                                            {new Date(
                                                                Date.now() + plan.duration_days * 86400000,
                                                            ).toLocaleDateString('id-ID', {
                                                                day: 'numeric',
                                                                month: 'short',
                                                                year: 'numeric',
                                                            })}
                                                        </p>
                                                    </div>
                                                    <div
                                                        className={`mt-0.5 h-5 w-5 flex-shrink-0 rounded-full border-2 transition-all ${
                                                            isSelected
                                                                ? 'border-transparent'
                                                                : 'border-gray-300'
                                                        }`}
                                                        style={
                                                            isSelected
                                                                ? { backgroundColor: BRAND.primary }
                                                                : {}
                                                        }
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                            {errors.membership_plan_id && (
                                <p className="text-sm text-red-600">
                                    {errors.membership_plan_id}
                                </p>
                            )}
                        </div>

                    </CardContent>
                </Card>

                {/* Payment Method */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-3">
                            <div
                                className="rounded-lg p-2"
                                style={{ backgroundColor: BRAND.primary }}
                            >
                                <Wallet className="h-5 w-5 text-white" />
                            </div>
                            <div>
                                <CardTitle>Metode Pembayaran</CardTitle>
                                <CardDescription>
                                    Pilih cara pembayaran untuk member baru
                                </CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <RadioGroup
                            value={data.payment_method}
                            onValueChange={(value) =>
                                setData('payment_method', value)
                            }
                            className="grid grid-cols-1 gap-3 md:grid-cols-2"
                        >
                            {paymentMethods.map((method) => {
                                const Icon = method.icon;
                                const isSelected =
                                    data.payment_method === method.value;
                                return (
                                    <div key={method.value}>
                                        <RadioGroupItem
                                            value={method.value}
                                            id={method.value}
                                            className="peer sr-only"
                                        />
                                        <Label
                                            htmlFor={method.value}
                                            className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 p-4 transition-all hover:bg-muted/30"
                                            style={
                                                isSelected
                                                    ? {
                                                          borderColor:
                                                              BRAND.primary,
                                                          backgroundColor: `${BRAND.primary}10`,
                                                      }
                                                    : {}
                                            }
                                        >
                                            <div
                                                className={`mb-2 rounded-full p-3 ${method.bgClass}`}
                                            >
                                                <Icon
                                                    className={`h-5 w-5 ${method.colorClass}`}
                                                />
                                            </div>
                                            <span className="font-medium">
                                                {method.label}
                                            </span>
                                            <span className="mt-1 text-center text-sm text-gray-500">
                                                {method.description}
                                            </span>
                                        </Label>
                                    </div>
                                );
                            })}
                        </RadioGroup>
                        {data.payment_method === 'midtrans' && (
                            <div className="rounded-lg border border-purple-200 bg-purple-50 p-3 text-sm text-purple-700">
                                <strong>Bayar Online:</strong> Member aktif
                                setelah pembayaran berhasil. Email welcome
                                dikirim otomatis.
                            </div>
                        )}
                        {data.payment_method === 'cash' && (
                            <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                                <strong>Cash di Tempat:</strong> Member langsung
                                aktif setelah registrasi.
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Sticky Submit — konsisten: brand color */}
                <div className="sticky bottom-4 z-10">
                    <Card
                        className="shadow-lg"
                        style={{ borderColor: BRAND.primary }}
                    >
                        <CardContent className="p-4">
                            <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
                                <div className="text-center md:text-left">
                                    <h3 className="text-lg font-bold">
                                        {selectedPlan
                                            ? selectedPlan.name
                                            : 'Pilih Paket Membership'}
                                    </h3>
                                    <p className="text-sm text-gray-600">
                                        {selectedPlan
                                            ? `Rp ${selectedPlan.price.toLocaleString('id-ID')}`
                                            : '—'}{' '}
                                        ·{' '}
                                        {
                                            paymentMethods.find(
                                                (m) =>
                                                    m.value ===
                                                    data.payment_method,
                                            )?.label
                                        }
                                    </p>
                                </div>
                                <Button
                                    type="submit"
                                    disabled={
                                        processing ||
                                        isLoading ||
                                        !data.membership_plan_id
                                    }
                                    size="lg"
                                    className="min-w-[200px]"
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
                                        <>
                                            Daftarkan Member
                                            {selectedPlan && (
                                                <span className="ml-2 text-sm font-normal">
                                                    (Rp{' '}
                                                    {selectedPlan.price.toLocaleString(
                                                        'id-ID',
                                                    )}
                                                    )
                                                </span>
                                            )}
                                        </>
                                    )}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </form>

            {/* Info Card */}
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-3">
                        <div
                            className="rounded-lg p-2"
                            style={{ backgroundColor: BRAND.primary }}
                        >
                            <UserPlus className="h-5 w-5 text-white" />
                        </div>
                        <CardTitle className="text-sm">
                            Proses Registrasi Member
                        </CardTitle>
                    </div>
                </CardHeader>
                <CardContent className="space-y-2 text-sm text-muted-foreground">
                    <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                        {[
                            {
                                n: 1,
                                text: (
                                    <>
                                        <strong>Auto generate:</strong> Member
                                        Code & Password
                                    </>
                                ),
                            },
                            {
                                n: 2,
                                text: (
                                    <>
                                        <strong>Welcome email</strong> dikirim
                                        otomatis
                                    </>
                                ),
                            },
                            {
                                n: 3,
                                text: (
                                    <>
                                        <strong>Kartu member PDF</strong>{' '}
                                        di-generate
                                    </>
                                ),
                            },
                            {
                                n: 4,
                                text: (
                                    <>
                                        <strong>Print kartu fisik</strong> untuk
                                        member
                                    </>
                                ),
                            },
                        ].map(({ n, text }) => (
                            <p key={n} className="flex items-center gap-2">
                                <span
                                    className="flex h-5 w-5 items-center justify-center rounded-full text-xs text-white"
                                    style={{ backgroundColor: BRAND.primary }}
                                >
                                    {n}
                                </span>
                                {text}
                            </p>
                        ))}
                        <p className="flex items-center gap-2 md:col-span-2">
                            <span
                                className="flex h-5 w-5 items-center justify-center rounded-full text-xs text-white"
                                style={{ backgroundColor: BRAND.primary }}
                            >
                                5
                            </span>
                            <strong>Status member:</strong>
                            <span
                                className={`ml-2 rounded-full px-2 py-1 text-xs font-medium ${data.payment_method === 'midtrans' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'}`}
                            >
                                {data.payment_method === 'midtrans'
                                    ? 'Menunggu Pembayaran'
                                    : 'Aktif'}
                            </span>
                        </p>
                    </div>
                </CardContent>
            </Card>

            {/* ========== KONFIRMASI REGISTRASI DIALOG ========== */}
            <AlertDialog open={showConfirm} onOpenChange={setShowConfirm}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle className="flex items-center gap-2">
                            <CheckCircle className="h-5 w-5 text-green-500" />
                            Konfirmasi Registrasi
                        </AlertDialogTitle>
                        <AlertDialogDescription asChild>
                            <div className="space-y-3 pt-2">
                                <div className="rounded-lg border bg-gray-50 p-4 dark:bg-gray-900">
                                    <div className="grid grid-cols-2 gap-2 text-sm">
                                        <span className="text-muted-foreground">Nama</span>
                                        <span className="font-semibold">{data.name || '-'}</span>
                                        <span className="text-muted-foreground">Email</span>
                                        <span className="font-semibold">{data.email || '-'}</span>
                                        <span className="text-muted-foreground">Paket</span>
                                        <span className="font-semibold">{selectedPlan?.name ?? '-'}</span>
                                        <span className="text-muted-foreground">Harga</span>
                                        <span className="font-bold" style={{ color: BRAND.primary }}>
                                            {selectedPlan ? `Rp ${selectedPlan.price.toLocaleString('id-ID')}` : '-'}
                                        </span>
                                        <span className="text-muted-foreground">Durasi</span>
                                        <span className="font-semibold">
                                            {selectedPlan ? `${selectedPlan.duration_days} hari` : '-'}
                                        </span>
                                        <span className="text-muted-foreground">Pembayaran</span>
                                        <span className="font-semibold capitalize">
                                            {data.payment_method === 'midtrans' ? 'Online (Midtrans)' : 'Cash'}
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
                            style={{ backgroundColor: BRAND.primary, color: 'black' }}
                        >
                            Ya, Daftarkan Sekarang
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
