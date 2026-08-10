import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import { send } from '@/routes/verification';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Transition } from '@headlessui/react';
import { Form, Head, Link, router, usePage } from '@inertiajs/react';
import axios from 'axios';
import { Camera, Loader2 } from 'lucide-react';
import { useRef, useState } from 'react';
import { toast } from 'sonner';

import DeleteUser from '@/components/delete-user';
import HeadingSmall from '@/components/heading-small';
import InputError from '@/components/input-error';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { edit } from '@/routes/profile';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Pengaturan Profil',
        href: edit().url,
    },
];

export default function Profile({
    mustVerifyEmail,
    status,
    member,
}: {
    mustVerifyEmail: boolean;
    status?: string;
    member?: any;
}) {
    const { auth } = usePage<SharedData>().props;
    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handlePhotoUpload = async (
        e: React.ChangeEvent<HTMLInputElement>,
    ) => {
        const file = e.target.files?.[0];
        if (!file) return;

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
                '/settings/profile/photo',
                formData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                },
            );

            if (response.data.success) {
                router.reload();
                toast.success('Foto berhasil diunggah');
            }
        } catch (error) {
            toast.error('Gagal mengunggah foto');
        } finally {
            setUploading(false);
        }
    };

    const handleDeletePhoto = async () => {
        if (!confirm('Yakin ingin menghapus foto profil?')) return;

        try {
            const response = await axios.delete('/settings/profile/photo');

            if (response.data.success) {
                router.reload();
                toast.success('Foto berhasil dihapus');
            }
        } catch (error) {
            toast.error('Gagal menghapus foto');
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Pengaturan Profil" />

            <SettingsLayout>
                <div className="flex flex-col space-y-8">
                    <HeadingSmall
                        title="Informasi Profil"
                        description="Perbarui nama, email, dan informasi pribadi Anda"
                    />

                    {member && (
                        <div className="flex flex-col items-center space-y-4 pb-6 border-b">
                            <div className="relative">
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
                                    onClick={() => fileInputRef.current?.click()}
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
                                    className="text-xs text-red-500 transition-colors hover:text-red-600 hover:underline"
                                >
                                    Hapus Foto
                                </button>
                            )}
                            <div className="text-center">
                                <p className="font-semibold text-lg">
                                    {member.name}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    {member.member_code}
                                </p>
                            </div>
                        </div>
                    )}

                    <Form
                        {...ProfileController.update.form()}
                        options={{
                            preserveScroll: true,
                            onSuccess: () => toast.success('Profil berhasil diperbarui'),
                            onError: () => toast.error('Gagal memperbarui profil'),
                        }}
                        className="space-y-6"
                    >
                        {({ processing, recentlySuccessful, errors }) => (
                            <>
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
                                            className="w-full"
                                            defaultValue={auth.user.name}
                                            name="name"
                                            required
                                            autoComplete="name"
                                        />
                                        <InputError
                                            className="mt-2"
                                            message={errors.name}
                                        />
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
                                            className="w-full"
                                            defaultValue={auth.user.email}
                                            name="email"
                                            required
                                            autoComplete="username"
                                        />
                                        <InputError
                                            className="mt-2"
                                            message={errors.email}
                                        />
                                    </div>

                                    {member && (
                                        <>
                                            <div className="space-y-2">
                                                <Label
                                                    htmlFor="phone"
                                                    className="text-xs font-bold tracking-wider text-muted-foreground uppercase"
                                                >
                                                    Nomor HP
                                                </Label>
                                                <Input
                                                    id="phone"
                                                    className="w-full"
                                                    defaultValue={member.phone}
                                                    name="phone"
                                                    autoComplete="tel"
                                                />
                                            </div>

                                            <div className="space-y-2">
                                                <Label className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
                                                    Jenis Kelamin
                                                </Label>
                                                <Select
                                                    name="gender"
                                                    defaultValue={member.gender}
                                                >
                                                    <SelectTrigger>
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
                                        </>
                                    )}
                                </div>

                                {member && (
                                    <div className="space-y-2">
                                        <Label
                                            htmlFor="address"
                                            className="text-xs font-bold tracking-wider text-muted-foreground uppercase"
                                        >
                                            Alamat Lengkap
                                        </Label>
                                        <Textarea
                                            id="address"
                                            defaultValue={member.address}
                                            name="address"
                                            rows={3}
                                            className="resize-none"
                                        />
                                    </div>
                                )}

                                {mustVerifyEmail &&
                                    auth.user.email_verified_at === null && (
                                        <div>
                                            <p className="-mt-4 text-sm text-muted-foreground">
                                                Your email address is
                                                unverified.{' '}
                                                <Link
                                                    href={send()}
                                                    as="button"
                                                    className="text-foreground underline decoration-neutral-300 underline-offset-4 transition-colors duration-300 ease-out hover:decoration-current! dark:decoration-neutral-500"
                                                >
                                                    Click here to resend the
                                                    verification email.
                                                </Link>
                                            </p>

                                            {status ===
                                                'verification-link-sent' && (
                                                    <div className="mt-2 text-sm font-medium text-green-600">
                                                        A new verification link has
                                                        been sent to your email
                                                        address.
                                                    </div>
                                                )}
                                        </div>
                                    )}

                                <div className="flex items-center gap-4">
                                    <Button disabled={processing}>
                                        Simpan
                                    </Button>

                                    <Transition
                                        show={recentlySuccessful}
                                        enter="transition ease-in-out"
                                        enterFrom="opacity-0"
                                        leave="transition ease-in-out"
                                        leaveTo="opacity-0"
                                    >
                                        <p className="text-sm text-neutral-600">
                                            Tersimpan
                                        </p>
                                    </Transition>
                                </div>
                            </>
                        )}
                    </Form>

                    <hr />
                    <DeleteUser />
                </div>
            </SettingsLayout>
        </AppLayout>
    );
}
