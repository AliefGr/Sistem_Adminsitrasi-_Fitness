// resources/js/Pages/Member/Profile.tsx
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { Head, router, useForm } from '@inertiajs/react';
import axios from 'axios';
import { AlertCircle, Camera, Loader2, Lock, Save } from 'lucide-react';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import MemberCard from './MemberCard'; // Import komponen MemberCard
import { Badge } from '@/components/ui/badge';

export default function MemberProfile({ member, user }: any) {
    const [activeTab, setActiveTab] = useState('profile');
    const [uploading, setUploading] = useState(false);
    const [updating, setUpdating] = useState(false);
    const [changingPassword, setChangingPassword] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/member/dashboard' },
        { title: 'Profil Saya', href: '/member/profile' },
    ];

    // Form untuk profile
    const { data, setData, post, processing, errors, reset } = useForm({
        name: member.name || '',
        email: member.email || '',
        phone: member.phone || '',
        gender: member.gender || '',
        address: member.address || '',
    });

    // Form untuk password
    const passwordForm = useForm({
        current_password: '',
        new_password: '',
        new_password_confirmation: '',
    });

    // Handle submit profile
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setUpdating(true);

        post('/member/profile', {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Profil berhasil diperbarui');
                setUpdating(false);
            },
            onError: () => {
                toast.error('Gagal memperbarui profil');
                setUpdating(false);
            },
        });
    };

    // Handle upload photo
    const handlePhotoUpload = async (
        e: React.ChangeEvent<HTMLInputElement>,
    ) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validasi file
        if (!file.type.startsWith('image/')) {
            toast.error('Pilih file gambar (JPG/PNG)');
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            toast.error('Ukuran file maksimal 2MB');
            return;
        }

        const formData = new FormData();
        formData.append('photo', file);

        setUploading(true);

        try {
            const response = await axios.post(
                '/member/profile/upload-photo',
                formData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                },
            );

            if (response.data.success) {
                // Reload page to show new photo
                router.reload();
                toast.success('Foto berhasil diunggah');
            }
        } catch (error) {
            toast.error('Gagal mengunggah foto');
        } finally {
            setUploading(false);
        }
    };

    // Handle delete photo
    const handleDeletePhoto = async () => {
        if (!confirm('Yakin ingin menghapus foto profil?')) return;

        try {
            const response = await axios.delete('/member/profile/delete-photo');

            if (response.data.success) {
                router.reload();
                toast.success('Foto berhasil dihapus');
            }
        } catch (error) {
            toast.error('Gagal menghapus foto');
        }
    };

    // Handle change password
    const handleChangePassword = (e: React.FormEvent) => {
        e.preventDefault();
        setChangingPassword(true);

        passwordForm.post('/member/profile/update-password', {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Password berhasil diperbarui');
                passwordForm.reset();
                setChangingPassword(false);
            },
            onError: () => {
                toast.error('Gagal memperbarui password');
                setChangingPassword(false);
            },
        });
    };

    // Handle download card
    const handleDownloadCard = () => {
        window.open('/member/profile/download-card', '_blank');
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Profil Saya" />

            <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-4 md:p-6">
                {/* Header */}
                <div className="flex flex-col gap-1">
                    <h1 className="text-2xl font-bold tracking-tight text-foreground">
                        Pengaturan Profil
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Kelola informasi pribadi dan keamanan akun Anda
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    {/* Kolom Kiri: Avatar & Ringkasan */}
                    <div className="space-y-6">
                        <Card className="overflow-hidden border-none bg-card shadow-md">
                            <div className="h-24 bg-gradient-to-br from-orange-500 to-orange-600" />
                            <CardContent className="relative px-6 pt-0 pb-6">
                                <div className="-mt-12 flex flex-col items-center">
                                    <div className="group relative">
                                        <Avatar className="h-24 w-24 border-4 border-background shadow-xl">
                                            <AvatarImage
                                                src={member.photo_url}
                                                className="object-cover"
                                            />
                                            <AvatarFallback className="bg-muted text-2xl text-muted-foreground">
                                                {member.name.charAt(0)}
                                            </AvatarFallback>
                                        </Avatar>
                                        <button
                                            onClick={() =>
                                                fileInputRef.current?.click()
                                            }
                                            disabled={uploading}
                                            className="absolute right-0 bottom-0 rounded-full border-2 border-background bg-orange-500 p-1.5 text-white shadow-lg transition-colors hover:bg-orange-600"
                                        >
                                            {uploading ? (
                                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                            ) : (
                                                <Camera className="h-3.5 w-3.5" />
                                            )}
                                        </button>
                                        <input
                                            type="file"
                                            ref={fileInputRef}
                                            onChange={handlePhotoUpload}
                                            accept="image/jpeg,image/png,image/jpg"
                                            className="hidden"
                                        />
                                    </div>
                                    {member.has_photo && (
                                        <button
                                            onClick={handleDeletePhoto}
                                            className="mt-1 text-[10px] text-red-500 hover:text-red-600 hover:underline transition-colors"
                                        >
                                            Hapus Foto
                                        </button>
                                    )}

                                    <div className="mt-4 text-center">
                                        <h2 className="text-xl leading-tight font-bold text-foreground">
                                            {member.name}
                                        </h2>
                                        <p className="mt-1 text-sm text-muted-foreground">
                                            {member.member_code}
                                        </p>
                                        <div className="mt-3 flex items-center justify-center gap-2">
                                            <Badge
                                                variant={
                                                    member.status === 'active'
                                                        ? 'default'
                                                        : 'secondary'
                                                }
                                                className={
                                                    member.status === 'active'
                                                        ? 'bg-emerald-500 hover:bg-emerald-600'
                                                        : ''
                                                }
                                            >
                                                {member.status.toUpperCase()}
                                            </Badge>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-6 space-y-4 border-t pt-6">
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-muted-foreground">
                                            Bergabung Sejak
                                        </span>
                                        <span className="font-medium">
                                            {member.join_date}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-muted-foreground">
                                            Masa Berlaku
                                        </span>
                                        <span className="font-medium text-orange-600">
                                            {member.membership_expiry}
                                        </span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Quick Info Card */}
                        <Card className="border-none bg-muted/30 shadow-sm">
                            <CardContent className="space-y-3 p-4">
                                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                                    <AlertCircle className="h-4 w-4 text-orange-500" />
                                    <p>
                                        Pastikan nomor HP aktif untuk menerima
                                        notifikasi.
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Kolom Kanan: Tabs & Forms */}
                    <div className="lg:col-span-2">
                        <Tabs
                            value={activeTab}
                            onValueChange={setActiveTab}
                            className="space-y-6"
                        >
                            <TabsList className="inline-flex h-10 w-full items-center justify-center rounded-xl bg-muted p-1 text-muted-foreground sm:w-auto">
                                <TabsTrigger
                                    value="profile"
                                    className="rounded-lg px-6 text-sm font-medium transition-all data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm"
                                >
                                    Profil
                                </TabsTrigger>
                                <TabsTrigger
                                    value="security"
                                    className="rounded-lg px-6 text-sm font-medium transition-all data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm"
                                >
                                    Keamanan
                                </TabsTrigger>
                                <TabsTrigger
                                    value="card"
                                    className="rounded-lg px-6 text-sm font-medium transition-all data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm"
                                >
                                    Kartu Member
                                </TabsTrigger>
                            </TabsList>

                            {/* TAB: PROFIL */}
                            <TabsContent
                                value="profile"
                                className="animate-in duration-300 fade-in-50"
                            >
                                <Card className="border-none shadow-md">
                                    <CardHeader className="pb-4">
                                        <CardTitle className="text-lg font-bold">
                                            Informasi Pribadi
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <form
                                            onSubmit={handleSubmit}
                                            className="space-y-5"
                                        >
                                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                                <div className="space-y-2">
                                                    <Label
                                                        htmlFor="name"
                                                        className="text-xs font-bold tracking-wider text-muted-foreground uppercase"
                                                    >
                                                        Nama Lengkap
                                                    </Label>
                                                    <Input
                                                        id="name"
                                                        value={data.name}
                                                        onChange={(e) =>
                                                            setData(
                                                                'name',
                                                                e.target.value,
                                                            )
                                                        }
                                                        disabled={processing}
                                                        className="rounded-xl border-muted bg-muted/20 transition-all focus:bg-background"
                                                    />
                                                    {errors.name && (
                                                        <p className="mt-1 text-xs text-red-500">
                                                            {errors.name}
                                                        </p>
                                                    )}
                                                </div>

                                                <div className="space-y-2">
                                                    <Label
                                                        htmlFor="email"
                                                        className="text-xs font-bold tracking-wider text-muted-foreground uppercase"
                                                    >
                                                        Email
                                                    </Label>
                                                    <Input
                                                        id="email"
                                                        type="email"
                                                        value={data.email}
                                                        onChange={(e) =>
                                                            setData(
                                                                'email',
                                                                e.target.value,
                                                            )
                                                        }
                                                        disabled={processing}
                                                        className="rounded-xl border-muted bg-muted/20 transition-all focus:bg-background"
                                                    />
                                                    {errors.email && (
                                                        <p className="mt-1 text-xs text-red-500">
                                                            {errors.email}
                                                        </p>
                                                    )}
                                                </div>

                                                <div className="space-y-2">
                                                    <Label
                                                        htmlFor="phone"
                                                        className="text-xs font-bold tracking-wider text-muted-foreground uppercase"
                                                    >
                                                        Nomor HP
                                                    </Label>
                                                    <Input
                                                        id="phone"
                                                        value={data.phone}
                                                        onChange={(e) =>
                                                            setData(
                                                                'phone',
                                                                e.target.value,
                                                            )
                                                        }
                                                        disabled={processing}
                                                        className="rounded-xl border-muted bg-muted/20 transition-all focus:bg-background"
                                                    />
                                                    {errors.phone && (
                                                        <p className="mt-1 text-xs text-red-500">
                                                            {errors.phone}
                                                        </p>
                                                    )}
                                                </div>

                                                <div className="space-y-2">
                                                    <Label className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
                                                        Jenis Kelamin
                                                    </Label>
                                                    <Select
                                                        value={data.gender}
                                                        onValueChange={(v) =>
                                                            setData('gender', v)
                                                        }
                                                        disabled={processing}
                                                    >
                                                        <SelectTrigger className="rounded-xl border-muted bg-muted/20 transition-all focus:bg-background">
                                                            <SelectValue placeholder="Pilih" />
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
                                            </div>

                                            <div className="space-y-2">
                                                <Label
                                                    htmlFor="address"
                                                    className="text-xs font-bold tracking-wider text-muted-foreground uppercase"
                                                >
                                                    Alamat Lengkap
                                                </Label>
                                                <Textarea
                                                    id="address"
                                                    value={data.address}
                                                    onChange={(e) =>
                                                        setData(
                                                            'address',
                                                            e.target.value,
                                                        )
                                                    }
                                                    disabled={processing}
                                                    rows={3}
                                                    className="resize-none rounded-xl border-muted bg-muted/20 transition-all focus:bg-background"
                                                />
                                                {errors.address && (
                                                    <p className="mt-1 text-xs text-red-500">
                                                        {errors.address}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="flex justify-end pt-2">
                                                <Button
                                                    type="submit"
                                                    disabled={
                                                        processing || updating
                                                    }
                                                    className="rounded-xl bg-orange-500 px-8 shadow-sm transition-all hover:bg-orange-600"
                                                >
                                                    {updating ? (
                                                        <>
                                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />{' '}
                                                            Menyimpan...
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Save className="mr-2 h-4 w-4" />{' '}
                                                            Simpan Perubahan
                                                        </>
                                                    )}
                                                </Button>
                                            </div>
                                        </form>
                                    </CardContent>
                                </Card>
                            </TabsContent>

                            {/* TAB: KEAMANAN */}
                            <TabsContent
                                value="security"
                                className="animate-in duration-300 fade-in-50"
                            >
                                <Card className="border-none shadow-md">
                                    <CardHeader className="pb-4">
                                        <CardTitle className="text-lg font-bold">
                                            Ganti Password
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <form
                                            onSubmit={handleChangePassword}
                                            className="space-y-5"
                                        >
                                            <div className="space-y-2">
                                                <Label htmlFor="current_password" className="text-xs font-bold uppercase text-muted-foreground tracking-wider">
                                                    Password Saat Ini
                                                </Label>
                                                <Input
                                                    id="current_password"
                                                    type="password"
                                                    value={
                                                        passwordForm.data
                                                            .current_password
                                                    }
                                                    onChange={(e) =>
                                                        passwordForm.setData(
                                                            'current_password',
                                                            e.target.value,
                                                        )
                                                    }
                                                    disabled={changingPassword}
                                                    className="rounded-xl border-muted bg-muted/20 transition-all focus:bg-background"
                                                />
                                                {passwordForm.errors
                                                    .current_password && (
                                                    <p className="mt-1 text-xs text-red-500">
                                                        {
                                                            passwordForm.errors
                                                                .current_password
                                                        }
                                                    </p>
                                                )}
                                            </div>

                                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                                <div className="space-y-2">
                                                    <Label htmlFor="new_password" className="text-xs font-bold uppercase text-muted-foreground tracking-wider">
                                                        Password Baru
                                                    </Label>
                                                    <Input
                                                        id="new_password"
                                                        type="password"
                                                        value={
                                                            passwordForm.data
                                                                .new_password
                                                        }
                                                        onChange={(e) =>
                                                            passwordForm.setData(
                                                                'new_password',
                                                                e.target.value,
                                                            )
                                                        }
                                                        disabled={
                                                            changingPassword
                                                        }
                                                        className="rounded-xl border-muted bg-muted/20 transition-all focus:bg-background"
                                                    />
                                                    {passwordForm.errors
                                                        .new_password && (
                                                        <p className="mt-1 text-xs text-red-500">
                                                            {
                                                                passwordForm
                                                                    .errors
                                                                    .new_password
                                                            }
                                                        </p>
                                                    )}
                                                </div>

                                                <div className="space-y-2">
                                                    <Label htmlFor="new_password_confirmation" className="text-xs font-bold uppercase text-muted-foreground tracking-wider">
                                                        Konfirmasi Password Baru
                                                    </Label>
                                                    <Input
                                                        id="new_password_confirmation"
                                                        type="password"
                                                        value={
                                                            passwordForm.data
                                                                .new_password_confirmation
                                                        }
                                                        onChange={(e) =>
                                                            passwordForm.setData(
                                                                'new_password_confirmation',
                                                                e.target.value,
                                                            )
                                                        }
                                                        disabled={
                                                            changingPassword
                                                        }
                                                        className="rounded-xl border-muted bg-muted/20 transition-all focus:bg-background"
                                                    />
                                                </div>
                                            </div>

                                            <Alert className="rounded-xl border-blue-100 bg-blue-50 text-blue-800">
                                                <AlertCircle className="h-4 w-4 text-blue-600" />
                                                <AlertDescription className="text-xs">
                                                    Gunakan minimal 8 karakter
                                                    dengan kombinasi huruf dan
                                                    angka untuk keamanan
                                                    maksimal.
                                                </AlertDescription>
                                            </Alert>

                                            <div className="flex justify-end pt-2">
                                                <Button
                                                    type="submit"
                                                    disabled={changingPassword}
                                                    className="rounded-xl bg-orange-500 px-8 shadow-sm transition-all hover:bg-orange-600"
                                                >
                                                    {changingPassword ? (
                                                        <>
                                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />{' '}
                                                            Memperbarui...
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Lock className="mr-2 h-4 w-4" />{' '}
                                                            Perbarui Password
                                                        </>
                                                    )}
                                                </Button>
                                            </div>
                                        </form>
                                    </CardContent>
                                </Card>
                            </TabsContent>

                            {/* TAB: KARTU MEMBER */}
                            <TabsContent
                                value="card"
                                className="animate-in duration-300 fade-in-50"
                            >
                                <Card className="border-none shadow-md">
                                    <CardHeader className="pb-4">
                                        <CardTitle className="text-lg font-bold">
                                            Kartu Member Digital
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="flex flex-col items-center py-4">
                                            <MemberCard member={member} />
                                        </div>
                                    </CardContent>
                                </Card>
                            </TabsContent>
                        </Tabs>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
