// resources/js/Pages/Admin/UserManagement/Create.tsx
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Eye, EyeOff, Loader2, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { route } from 'ziggy-js';

export default function CreateUser({ roles }: any) {
    const [showPass, setShowPass] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    const { data, setData, post, processing, errors } = useForm({
        name: '',
        email: '',
        phone: '',
        address: '',
        password: '',
        password_confirmation: '',
        role: '',
        is_active: true,
        send_welcome_email: false,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('users.store'));
    };

    const FieldError = ({ field }: { field: keyof typeof errors }) =>
        errors[field] ? <p className="text-xs text-red-500 mt-1">{errors[field]}</p> : null;

    return (
        <AppLayout>
            <Head title="Tambah User" />
            <div className="space-y-6 p-6">

                {/* Header */}
                <div className="flex items-center gap-3">
                    <Button variant="ghost" size="icon" asChild>
                        <Link href={route('users.index')}>
                            <ArrowLeft className="h-4 w-4" />
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-2xl font-bold flex items-center gap-2">
                            <UserPlus className="h-6 w-6 text-primary" />
                            Tambah User Baru
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Buat akun untuk admin atau kasir
                        </p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">

                    {/* Informasi Akun */}
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-base">Informasi Akun</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {/* Role (di atas — paling penting) */}
                            <div className="space-y-1.5">
                                <Label>Role / Jabatan <span className="text-red-500">*</span></Label>
                                <Select
                                    value={data.role}
                                    onValueChange={v => setData('role', v)}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Pilih role..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="admin">Admin</SelectItem>
                                    </SelectContent>
                                </Select>
                                <FieldError field="role" />
                            </div>

                            {/* Nama Lengkap */}
                            <div className="space-y-1.5">
                                <Label htmlFor="name">Nama Lengkap <span className="text-red-500">*</span></Label>
                                <Input
                                    id="name"
                                    placeholder="Nama lengkap karyawan"
                                    value={data.name}
                                    onChange={e => setData('name', e.target.value)}
                                />
                                <FieldError field="name" />
                            </div>

                            {/* Email */}
                            <div className="space-y-1.5">
                                <Label htmlFor="email">Email <span className="text-red-500">*</span></Label>
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="email@example.com"
                                    value={data.email}
                                    onChange={e => setData('email', e.target.value)}
                                />
                                <FieldError field="email" />
                            </div>

                            {/* Password */}
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1.5">
                                    <Label htmlFor="password">Password <span className="text-red-500">*</span></Label>
                                    <div className="relative">
                                        <Input
                                            id="password"
                                            type={showPass ? 'text' : 'password'}
                                            placeholder="Min. 8 karakter"
                                            value={data.password}
                                            onChange={e => setData('password', e.target.value)}
                                        />
                                        <button
                                            type="button"
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                                            onClick={() => setShowPass(!showPass)}
                                        >
                                            {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                        </button>
                                    </div>
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="password_confirmation">Konfirmasi Password <span className="text-red-500">*</span></Label>
                                    <div className="relative">
                                        <Input
                                            id="password_confirmation"
                                            type={showConfirm ? 'text' : 'password'}
                                            placeholder="Ulangi password"
                                            value={data.password_confirmation}
                                            onChange={e => setData('password_confirmation', e.target.value)}
                                        />
                                        <button
                                            type="button"
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                                            onClick={() => setShowConfirm(!showConfirm)}
                                        >
                                            {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                        </button>
                                    </div>
                                </div>
                            </div>
                            {errors.password && <p className="text-xs text-red-500">{errors.password}</p>}
                        </CardContent>
                    </Card>

                    {/* Data Karyawan */}
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-base">Data Karyawan <span className="text-muted-foreground font-normal text-sm">(opsional)</span></CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {/* No. HP */}
                            <div className="space-y-1.5">
                                <Label htmlFor="phone">No. HP / WhatsApp</Label>
                                <Input
                                    id="phone"
                                    placeholder="08xxxxxxxxxx"
                                    value={data.phone}
                                    onChange={e => setData('phone', e.target.value)}
                                />
                                <FieldError field="phone" />
                            </div>

                            {/* Alamat */}
                            <div className="space-y-1.5">
                                <Label htmlFor="address">Alamat</Label>
                                <Textarea
                                    id="address"
                                    placeholder="Alamat lengkap karyawan..."
                                    rows={3}
                                    value={data.address}
                                    onChange={e => setData('address', e.target.value)}
                                />
                                <FieldError field="address" />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Opsi Tambahan */}
                    <Card>
                        <CardContent className="p-4 space-y-3">
                            <div className="flex items-center gap-3">
                                <Checkbox
                                    id="is_active"
                                    checked={data.is_active}
                                    onCheckedChange={v => setData('is_active', v as boolean)}
                                />
                                <div>
                                    <Label htmlFor="is_active" className="cursor-pointer">Akun Aktif</Label>
                                    <p className="text-xs text-muted-foreground">User bisa login setelah dibuat</p>
                                </div>
                            </div>
                            <Separator />
                            <div className="flex items-center gap-3">
                                <Checkbox
                                    id="send_welcome_email"
                                    checked={data.send_welcome_email}
                                    onCheckedChange={v => setData('send_welcome_email', v as boolean)}
                                />
                                <div>
                                    <Label htmlFor="send_welcome_email" className="cursor-pointer">Kirim Email Selamat Datang</Label>
                                    <p className="text-xs text-muted-foreground">
                                        Kirim email berisi info login ke alamat email user
                                        <span className="ml-1 text-amber-500 font-medium">(Fitur ini belum aktif)</span>
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Action Buttons */}
                    <div className="flex justify-end gap-3 pb-6">
                        <Button variant="outline" asChild>
                            <Link href={route('users.index')}>Batal</Link>
                        </Button>
                        <Button
                            type="submit"
                            disabled={processing}
                            className="bg-orange-500 hover:bg-orange-600 text-white"
                        >
                            {processing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Buat Akun
                        </Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
