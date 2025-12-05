// resources/js/components/kasir/RegisterMemberTab.tsx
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
import { useForm, usePage } from '@inertiajs/react';
import { Loader2 } from 'lucide-react';
import { useState } from 'react';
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

export default function RegisterMemberTab() {
    const [previewPhoto, setPreviewPhoto] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const { membership_plans } = usePage<{
        membership_plans: MembershipPlan[];
    }>().props;

    const { data, setData, post, processing, errors } = useForm({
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
        payment_method: 'cash',
    });

    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setData('photo', file);
            setPreviewPhoto(URL.createObjectURL(file));
        }
    };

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
                onSuccess: () => {
                    toast.success(
                        'Member berhasil didaftarkan! Kartu dan email telah dikirim.',
                    );
                    // Reset form
                    setData({
                        name: '',
                        email: '',
                        phone: '',
                        gender: '',
                        address: '',
                        photo: null,
                        membership_plan_id: '',
                        payment_method: 'cash',
                    });
                    setPreviewPhoto(null);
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

    // Filter hanya membership plan yang aktif
    const activeMembershipPlans =
        membership_plans?.filter((plan) => plan.is_active) || [];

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
                                <Label htmlFor="phone">Nomor HP</Label>
                                <Input
                                    id="phone"
                                    value={data.phone}
                                    onChange={(e) =>
                                        setData('phone', e.target.value)
                                    }
                                    placeholder="081234567890"
                                />
                            </div>

                            {/* Gender */}
                            <div className="space-y-2">
                                <Label htmlFor="gender">Jenis Kelamin</Label>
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
                            </div>

                            {/* Address */}
                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="address">Alamat</Label>
                                <Input
                                    id="address"
                                    value={data.address}
                                    onChange={(e) =>
                                        setData('address', e.target.value)
                                    }
                                    placeholder="Alamat lengkap..."
                                />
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
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="membership_plan">
                                Paket Membership *
                            </Label>
                            <Select
                                value={data.membership_plan_id}
                                onValueChange={(value) =>
                                    setData('membership_plan_id', value)
                                }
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
                                                {plan.name} - Rp{' '}
                                                {plan.price.toLocaleString(
                                                    'id-ID',
                                                )}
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
                    </CardContent>
                </Card>

                {/* Payment Card */}
                <Card>
                    <CardHeader>
                        <CardTitle>Pembayaran</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label>Metode Pembayaran</Label>
                            <div className="flex gap-4">
                                {['cash', 'transfer', 'e_money'].map(
                                    (method) => (
                                        <label
                                            key={method}
                                            className="flex cursor-pointer items-center space-x-2"
                                        >
                                            <input
                                                type="radio"
                                                name="payment_method"
                                                value={method}
                                                checked={
                                                    data.payment_method ===
                                                    method
                                                }
                                                onChange={(e) =>
                                                    setData(
                                                        'payment_method',
                                                        e.target.value,
                                                    )
                                                }
                                                className="text-blue-600"
                                            />
                                            <span className="capitalize">
                                                {method === 'e_money'
                                                    ? 'E-Money'
                                                    : method}
                                            </span>
                                        </label>
                                    ),
                                )}
                            </div>
                        </div>

                        {/* Summary & Submit */}
                        {data.membership_plan_id && (
                            <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-semibold">
                                            {
                                                activeMembershipPlans.find(
                                                    (p) =>
                                                        p.id.toString() ===
                                                        data.membership_plan_id,
                                                )?.name
                                            }
                                        </p>
                                        <p className="text-sm text-blue-700">
                                            Akan dibuat: Member Code + Kartu +
                                            Akun Login + Welcome Email
                                        </p>
                                    </div>
                                    <Button
                                        type="submit"
                                        disabled={processing || isLoading}
                                        className="bg-blue-600 hover:bg-blue-700"
                                        size="lg"
                                    >
                                        {isLoading ? (
                                            <>
                                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                Memproses...
                                            </>
                                        ) : (
                                            <>🎯 Daftarkan Member</>
                                        )}
                                    </Button>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </form>

            {/* Information Card */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-sm">
                        Proses Registrasi Member
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm text-muted-foreground">
                    <p>
                        • System akan <strong>auto generate</strong>: Member
                        Code & Password
                    </p>
                    <p>
                        • <strong>Welcome email</strong> dikirim berisi login
                        credentials
                    </p>
                    <p>
                        • <strong>Kartu member PDF</strong> di-generate otomatis
                    </p>
                    <p>
                        • <strong>Print kartu fisik</strong> untuk member
                    </p>
                    <p>
                        • <strong>User account</strong> dibuat dengan role
                        'member'
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}
