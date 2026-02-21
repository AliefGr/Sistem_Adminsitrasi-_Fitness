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
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useForm, usePage } from '@inertiajs/react';
import { Loader2, CreditCard, Wallet, Smartphone, Landmark } from 'lucide-react';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';

interface MembershipPlan {
    id: string;
    name: string;
    price: number;
    duration_days: number;
    is_active: boolean;
}

interface Props {
    membership_plans: MembershipPlan[];
}

// Declare Midtrans Snap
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

    const { membership_plans } = usePage<{
        membership_plans: MembershipPlan[];
    }>().props;

    const { data, setData, post, processing, errors, reset } = useForm({
        // Personal Info
        name: '',
        email: '',
        phone: '',
        gender: '',
        address: '',
        photo: null as File | null,

        // Membership
        membership_plan_id: '',

        // Payment
        payment_method: 'midtrans', // default ke midtrans
    });

    // Snap akan dimuat di halaman Checkout terpusat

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

    // Di RegisterMemberTab.tsx, update handleSubmit:
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Validasi required fields
        if (!data.name || !data.email || !data.membership_plan_id) {
            toast.error('Harap isi nama, email, dan pilih paket membership');
            return;
        }

        setIsLoading(true);

        try {
            await post('/members/register', {
                preserveScroll: true,
                onSuccess: (page) => {
                    // Inertia akan handle redirect ke payment page jika midtrans
                    // Atau tetap di kasir dengan success message
                    if (data.payment_method !== 'midtrans') {
                        toast.success(
                            'Member berhasil didaftarkan! Kartu dan email telah dikirim.',
                        );
                        resetForm();
                    }
                },
                onError: (errors) => {
                    console.error('Registration errors:', errors);
                    toast.error('Gagal mendaftarkan member. Cek data kembali.');
                },
            });
        } catch (error) {
            toast.error('Terjadi kesalahan sistem');
        } finally {
            setIsLoading(false);
        }
    };

    const handlePayment = () => {
        if (!paymentData?.snap_token || !window.snap) {
            toast.error('Payment gateway tidak tersedia');
            return;
        }

        setShowPaymentModal(false);

        // Open Midtrans payment popup
        window.snap.pay(paymentData.snap_token, {
            onSuccess: (result: any) => {
                toast.success('Pembayaran berhasil! Member telah diaktifkan.');
                resetForm();
                window.location.href = `/payment/success/${paymentData.transaction_id}`;
            },
            onPending: (result: any) => {
                toast.info(
                    'Pembayaran pending. Silakan selesaikan pembayaran Anda.',
                );
            },
            onError: (result: any) => {
                toast.error('Pembayaran gagal. Silakan coba lagi.');
            },
            onClose: () => {
                toast.info('Anda menutup halaman pembayaran.');
            },
        });
    };

    const handleCashPayment = () => {
        // Untuk cash payment, langsung proses
        setShowPaymentModal(false);
        toast.success(
            'Member didaftarkan dengan pembayaran cash. Silakan terima pembayaran di tempat.',
        );
        resetForm();
    };

    const resetForm = () => {
        reset();
        setPreviewPhoto(null);
        setSelectedPlan(null);
        setPaymentData(null);
        setShowPaymentModal(false);

        // Reset form values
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

    // Filter hanya membership plan yang aktif
    const activeMembershipPlans =
        membership_plans?.filter((plan) => plan.is_active) || [];

    // Payment method options dengan icon
    const paymentMethods = [
        {
            value: 'midtrans',
            label: 'Bayar Online',
            description: 'Kartu Kredit/Debit, E-Wallet, Virtual Account',
            icon: CreditCard,
            color: 'text-purple-600',
            bgColor: 'bg-purple-50',
        },
        {
            value: 'cash',
            label: 'Cash di Tempat',
            description: 'Bayar langsung di kasir',
            icon: Wallet,
            color: 'text-green-600',
            bgColor: 'bg-green-50',
        },
        {
            value: 'transfer',
            label: 'Transfer Bank',
            description: 'Transfer manual ke rekening gym',
            icon: Landmark,
            color: 'text-blue-600',
            bgColor: 'bg-blue-50',
        },
        {
            value: 'e_money',
            label: 'E-Money',
            description: 'Gopay, OVO, Dana, LinkAja',
            icon: Smartphone,
            color: 'text-orange-600',
            bgColor: 'bg-orange-50',
        },
    ];

    return (
        <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
            <form onSubmit={handleSubmit}>
                {/* Personal Information Card */}
                <Card>
                    <CardHeader>
                        <CardTitle>Informasi Personal</CardTitle>
                        <CardDescription>
                            Data lengkap member baru
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            {/* Name */}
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

                            {/* Email */}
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

                            {/* Phone */}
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

                            {/* Gender */}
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

                            {/* Address */}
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

                        {/* Photo Upload */}
                        <div className="space-y-2">
                            <Label>Foto Member (Optional)</Label>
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

                {/* Membership Selection Card */}
                <Card>
                    <CardHeader>
                        <CardTitle>Pilihan Membership</CardTitle>
                        <CardDescription>
                            Pilih paket membership yang diinginkan
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="membership_plan">
                                Paket Membership *
                            </Label>
                            <Select
                                value={data.membership_plan_id}
                                onValueChange={handlePlanChange}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Pilih paket membership" />
                                </SelectTrigger>
                                <SelectContent>
                                    {activeMembershipPlans.length > 0 ? (
                                        activeMembershipPlans.map((plan) => (
                                            <SelectItem
                                                key={plan.id}
                                                value={plan.id.toString()}
                                            >
                                                <div className="flex flex-col">
                                                    <span className="font-medium">
                                                        {plan.name}
                                                    </span>
                                                    <span className="text-sm text-gray-500">
                                                        Rp{' '}
                                                        {plan.price.toLocaleString(
                                                            'id-ID',
                                                        )}{' '}
                                                        • {plan.duration_days}{' '}
                                                        hari
                                                    </span>
                                                </div>
                                            </SelectItem>
                                        ))
                                    ) : (
                                        <SelectItem value="none" disabled>
                                            Tidak ada paket membership aktif
                                        </SelectItem>
                                    )}
                                </SelectContent>
                            </Select>
                            {errors.membership_plan_id && (
                                <p className="text-sm text-red-600">
                                    {errors.membership_plan_id}
                                </p>
                            )}
                        </div>

                        {/* Plan Details */}
                        {selectedPlan && (
                            <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
                                <h4 className="font-semibold text-blue-800">
                                    Detail Paket:
                                </h4>
                                <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
                                    <div>
                                        <span className="text-gray-600">
                                            Nama Paket:
                                        </span>
                                        <p className="font-medium">
                                            {selectedPlan.name}
                                        </p>
                                    </div>
                                    <div>
                                        <span className="text-gray-600">
                                            Harga:
                                        </span>
                                        <p className="font-medium text-green-600">
                                            Rp{' '}
                                            {selectedPlan.price.toLocaleString(
                                                'id-ID',
                                            )}
                                        </p>
                                    </div>
                                    <div>
                                        <span className="text-gray-600">
                                            Durasi:
                                        </span>
                                        <p className="font-medium">
                                            {selectedPlan.duration_days} hari
                                        </p>
                                    </div>
                                    <div>
                                        <span className="text-gray-600">
                                            Expiry Date:
                                        </span>
                                        <p className="font-medium">
                                            {new Date(
                                                Date.now() +
                                                    selectedPlan.duration_days *
                                                        24 *
                                                        60 *
                                                        60 *
                                                        1000,
                                            ).toLocaleDateString('id-ID', {
                                                day: 'numeric',
                                                month: 'long',
                                                year: 'numeric',
                                            })}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Payment Method Card */}
                <Card>
                    <CardHeader>
                        <CardTitle>Metode Pembayaran</CardTitle>
                        <CardDescription>
                            Pilih cara pembayaran untuk member baru
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <RadioGroup
                            value={data.payment_method}
                            onValueChange={(value) =>
                                setData('payment_method', value)
                            }
                            className="grid grid-cols-1 gap-4 md:grid-cols-2"
                        >
                            {paymentMethods.map((method) => {
                                const Icon = method.icon;
                                return (
                                    <div key={method.value}>
                                        <RadioGroupItem
                                            value={method.value}
                                            id={method.value}
                                            className="peer sr-only"
                                        />
                                        <Label
                                            htmlFor={method.value}
                                            className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 p-4 peer-data-[state=checked]:border-2 hover:bg-gray-50 peer-data-[state=checked]:${method.color.replace('text-', 'border-')}`}
                                        >
                                            <div
                                                className={`mb-2 rounded-full p-3 ${method.bgColor}`}
                                            >
                                                <Icon
                                                    className={`h-6 w-6 ${method.color}`}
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

                        {/* Payment Note */}
                        {data.payment_method === 'midtrans' && (
                            <div className="rounded-lg border border-purple-200 bg-purple-50 p-4">
                                <p className="text-sm text-purple-700">
                                    💡 <strong>Bayar Online:</strong> Member
                                    akan aktif setelah pembayaran berhasil.
                                    Email welcome dikirim otomatis setelah
                                    payment success.
                                </p>
                            </div>
                        )}

                        {data.payment_method === 'cash' && (
                            <div className="rounded-lg border border-green-200 bg-green-50 p-4">
                                <p className="text-sm text-green-700">
                                    💰 <strong>Cash di Tempat:</strong> Member
                                    langsung aktif setelah registrasi. Terima
                                    pembayaran dari member dan berikan
                                    struk/kuitansi.
                                </p>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Submit Button */}
                <div className="sticky bottom-4 z-10 mt-6">
                    <Card className="border-blue-200 bg-gradient-to-r from-blue-50 to-white shadow-lg">
                        <CardContent className="p-6">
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
                                        •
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
                                    className="min-w-[200px] bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                                    size="lg"
                                >
                                    {isLoading ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            Memproses...
                                        </>
                                    ) : (
                                        <>
                                            🎯 Daftarkan Member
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

            {/* Payment Modal */}
            {showPaymentModal && paymentData && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                    <div className="mx-4 w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
                        <h3 className="text-lg font-bold">
                            Lanjutkan Pembayaran
                        </h3>
                        <p className="mt-2 text-gray-600">
                            Anda akan diarahkan ke halaman pembayaran Midtrans
                        </p>

                        <div className="mt-6 space-y-4">
                            <div className="flex justify-between">
                                <span>Kode Transaksi:</span>
                                <span className="font-mono font-bold">
                                    {paymentData.transaction_code}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span>Total Pembayaran:</span>
                                <span className="text-xl font-bold text-green-600">
                                    Rp{' '}
                                    {paymentData.amount.toLocaleString('id-ID')}
                                </span>
                            </div>
                        </div>

                        <div className="mt-8 flex gap-3">
                            <Button
                                variant="outline"
                                className="flex-1"
                                onClick={() => {
                                    setShowPaymentModal(false);
                                    toast.info(
                                        'Pembayaran dibatalkan. Member dalam status pending.',
                                    );
                                }}
                            >
                                Nanti Saja
                            </Button>
                            <Button
                                className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                                onClick={handlePayment}
                            >
                                Bayar Sekarang
                            </Button>
                        </div>

                        {data.payment_method === 'cash' && (
                            <Button
                                variant="ghost"
                                className="mt-4 w-full"
                                onClick={handleCashPayment}
                            >
                                Sudah Bayar Cash di Tempat
                            </Button>
                        )}
                    </div>
                </div>
            )}

            {/* Information Card */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-sm">
                        Proses Registrasi Member
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm text-muted-foreground">
                    <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                        <p className="flex items-center gap-2">
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-100 text-xs text-blue-600">
                                1
                            </span>
                            <strong>Auto generate:</strong> Member Code &
                            Password
                        </p>
                        <p className="flex items-center gap-2">
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-100 text-xs text-blue-600">
                                2
                            </span>
                            <strong>Welcome email</strong> dikirim otomatis
                        </p>
                        <p className="flex items-center gap-2">
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-100 text-xs text-blue-600">
                                3
                            </span>
                            <strong>Kartu member PDF</strong> di-generate
                        </p>
                        <p className="flex items-center gap-2">
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-100 text-xs text-blue-600">
                                4
                            </span>
                            <strong>Print kartu fisik</strong> untuk member
                        </p>
                        <p className="flex items-center gap-2 md:col-span-2">
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-100 text-xs text-blue-600">
                                5
                            </span>
                            <strong>Status member:</strong>
                            <span
                                className={`ml-2 rounded-full px-2 py-1 text-xs font-medium ${
                                    data.payment_method === 'midtrans'
                                        ? 'bg-yellow-100 text-yellow-800'
                                        : 'bg-green-100 text-green-800'
                                }`}
                            >
                                {data.payment_method === 'midtrans'
                                    ? 'Pending Payment'
                                    : 'Active'}
                            </span>
                        </p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
