// resources/js/Pages/Admin/UserManagement/Edit.tsx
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
import { ArrowLeft, Edit, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { route } from 'ziggy-js';

export default function EditUser({ user, roles }: any) {
    const [showPass, setShowPass] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [changePassword, setChangePassword] = useState(false);

    const { data, setData, put, processing, errors } = useForm<{
        name: string; email: string; phone: string; address: string;
        role: string; is_active: boolean;
        password: string; password_confirmation: string;
    }>({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        address: user.address || '',
        role: user.role || '',
        is_active: user.is_active !== undefined ? user.is_active : true,
        password: '',
        password_confirmation: '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('users.update', user.id));
    };

    const FieldError = ({ field }: { field: keyof typeof errors }) =>
        errors[field] ? <p className="text-xs text-red-500 mt-1">{errors[field]}</p> : null;

    return (
        <AppLayout>
            <Head title={`Edit — ${user.name}`} />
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
                            <Edit className="h-6 w-6 text-primary" />
                            Edit User
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Perbarui data akun <strong>{user.name}</strong>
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
                            {/* Role */}
                            <div className="space-y-1.5">
                                <Label>Role / Jabatan <span className="text-red-500">*</span></Label>
                                <Select value={data.role} onValueChange={v => setData('role', v)}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Pilih role..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {roles.map((r: any) => (
                                            <SelectItem key={r.name} value={r.name}>
                                                {r.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FieldError field="role" />
                            </div>

                            {/* Nama */}
                            <div className="space-y-1.5">
                                <Label htmlFor="name">Nama Lengkap <span className="text-red-500">*</span></Label>
                                <Input
                                    id="name"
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
                                    value={data.email}
                                    onChange={e => setData('email', e.target.value)}
                                />
                                <FieldError field="email" />
                            </div>

                            {/* Ganti Password */}
                            <div>
                                <div className="flex items-center gap-3 mb-3">
                                    <Checkbox
                                        id="change_password"
                                        checked={changePassword}
                                        onCheckedChange={v => {
                                            setChangePassword(v as boolean);
                                            if (!v) {
                                                setData('password', '');
                                                setData('password_confirmation', '');
                                            }
                                        }}
                                    />
                                    <Label htmlFor="change_password" className="cursor-pointer">
                                        Ganti Password
                                    </Label>
                                </div>
                                {changePassword && (
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="space-y-1.5">
                                            <Label>Password Baru</Label>
                                            <div className="relative">
                                                <Input
                                                    type={showPass ? 'text' : 'password'}
                                                    placeholder="Min. 8 karakter"
                                                    value={data.password}
                                                    onChange={e => setData('password', e.target.value)}
                                                />
                                                <button type="button"
                                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                                                    onClick={() => setShowPass(!showPass)}
                                                >
                                                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                                </button>
                                            </div>
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label>Konfirmasi Password</Label>
                                            <div className="relative">
                                                <Input
                                                    type={showConfirm ? 'text' : 'password'}
                                                    placeholder="Ulangi password"
                                                    value={data.password_confirmation}
                                                    onChange={e => setData('password_confirmation', e.target.value)}
                                                />
                                                <button type="button"
                                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                                                    onClick={() => setShowConfirm(!showConfirm)}
                                                >
                                                    {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                                </button>
                                            </div>
                                        </div>
                                        {errors.password && (
                                            <p className="col-span-2 text-xs text-red-500">{errors.password}</p>
                                        )}
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Data Karyawan */}
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-base">Data Karyawan <span className="text-muted-foreground font-normal text-sm">(opsional)</span></CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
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

                    {/* Status */}
                    <Card>
                        <CardContent className="p-4">
                            <div className="flex items-center gap-3">
                                <Checkbox
                                    id="is_active"
                                    checked={data.is_active}
                                    onCheckedChange={v => setData('is_active', v as boolean)}
                                />
                                <div>
                                    <Label htmlFor="is_active" className="cursor-pointer">Akun Aktif</Label>
                                    <p className="text-xs text-muted-foreground">Nonaktifkan agar user tidak bisa login</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Action */}
                    <div className="flex justify-end gap-3 pb-6">
                        <Button variant="outline" asChild>
                            <Link href={route('users.index')}>Batal</Link>
                        </Button>
                        <Button type="submit" disabled={processing}>
                            {processing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Simpan Perubahan
                        </Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
