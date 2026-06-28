// resources/js/Pages/Admin/UserManagement/Show.tsx
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    Calendar,
    CheckCircle2,
    Clock,
    Edit,
    Mail,
    MapPin,
    Phone,
    Shield,
    ShieldOff,
    UserCog,
    XCircle,
} from 'lucide-react';
import { route } from 'ziggy-js';

const ROLE_CONFIG: Record<string, { label: string; className: string }> = {
    'super-admin': {
        label: 'Super Admin',
        className: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
    },
    admin: {
        label: 'Admin',
        className: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300',
    },
    kasir: {
        label: 'Kasir',
        className: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
    },
};

function InfoRow({ icon: Icon, label, value }: { icon: any; label: string; value?: string | null }) {
    return (
        <div className="flex items-start gap-3 py-3">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-orange-50 dark:bg-orange-900/20">
                <Icon className="h-4 w-4 text-orange-500" />
            </div>
            <div className="min-w-0 flex-1">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    {label}
                </p>
                <p className="mt-0.5 text-sm font-medium text-foreground break-words">
                    {value || <span className="text-muted-foreground italic">Tidak diisi</span>}
                </p>
            </div>
        </div>
    );
}

export default function ShowUser({ user }: any) {
    const roleConf = ROLE_CONFIG[user.role] ?? {
        label: user.role_label,
        className: 'bg-gray-100 text-gray-800',
    };

    const initials = user.name
        .split(' ')
        .map((n: string) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);

    return (
        <AppLayout>
            <Head title={`Detail — ${user.name}`} />
            <div className="space-y-6 p-6">

                {/* ── Header ── */}
                <div className="flex items-center gap-3">
                    <Button variant="ghost" size="icon" asChild>
                        <Link href={route('users.index')}>
                            <ArrowLeft className="h-4 w-4" />
                        </Link>
                    </Button>
                    <div className="flex-1">
                        <h1 className="flex items-center gap-2 text-2xl font-bold">
                            <UserCog className="h-6 w-6 text-orange-500" />
                            Detail User
                        </h1>
                        <p className="mt-0.5 text-sm text-muted-foreground">
                            Informasi lengkap akun karyawan
                        </p>
                    </div>
                    <Button
                        asChild
                        className="bg-orange-500 hover:bg-orange-600 text-white"
                    >
                        <Link href={route('users.edit', user.id)}>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit User
                        </Link>
                    </Button>
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

                    {/* ── Kartu Profil ── */}
                    <Card className="lg:col-span-1">
                        <CardContent className="flex flex-col items-center gap-4 p-6 text-center">
                            {/* Avatar besar */}
                            <div className="relative">
                                <Avatar className="h-24 w-24 ring-4 ring-orange-100 dark:ring-orange-900/30">
                                    <AvatarImage src={user.avatar_url} />
                                    <AvatarFallback className="bg-orange-100 text-2xl font-bold text-orange-600 dark:bg-orange-900/30">
                                        {initials}
                                    </AvatarFallback>
                                </Avatar>
                                {/* Status dot */}
                                <span
                                    className={`absolute bottom-1 right-1 h-4 w-4 rounded-full border-2 border-white dark:border-card ${
                                        user.is_active ? 'bg-emerald-500' : 'bg-gray-400'
                                    }`}
                                />
                            </div>

                            <div>
                                <h2 className="text-lg font-bold">{user.name}</h2>
                                <p className="text-sm text-muted-foreground">{user.email}</p>
                            </div>

                            {/* Role Badge */}
                            <Badge className={`text-sm px-3 py-1 ${roleConf.className}`}>
                                <Shield className="mr-1.5 h-3.5 w-3.5" />
                                {roleConf.label}
                            </Badge>

                            {/* Status Aktif */}
                            <div
                                className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium w-full justify-center ${
                                    user.is_active
                                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400'
                                        : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                                }`}
                            >
                                {user.is_active ? (
                                    <>
                                        <CheckCircle2 className="h-4 w-4" />
                                        Akun Aktif
                                    </>
                                ) : (
                                    <>
                                        <XCircle className="h-4 w-4" />
                                        Akun Nonaktif
                                    </>
                                )}
                            </div>

                            <Separator />

                            {/* Login & Bergabung */}
                            <div className="w-full space-y-2 text-left">
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                    <Clock className="h-3.5 w-3.5 shrink-0" />
                                    <span>Login Terakhir:</span>
                                    <span className="font-medium text-foreground">
                                        {user.last_login ?? 'Belum pernah'}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                    <Calendar className="h-3.5 w-3.5 shrink-0" />
                                    <span>Bergabung:</span>
                                    <span className="font-medium text-foreground">
                                        {user.created_at}
                                    </span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* ── Info Detail ── */}
                    <div className="space-y-6 lg:col-span-2">

                        {/* Informasi Akun */}
                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle className="flex items-center gap-2 text-base">
                                    <Shield className="h-4 w-4 text-orange-500" />
                                    Informasi Akun
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="divide-y divide-border/60 px-6">
                                <InfoRow icon={Mail} label="Email" value={user.email} />
                                <InfoRow icon={Shield} label="Role / Jabatan" value={roleConf.label} />
                                <InfoRow
                                    icon={user.is_active ? CheckCircle2 : ShieldOff}
                                    label="Status Akun"
                                    value={user.is_active ? 'Aktif — dapat login ke sistem' : 'Nonaktif — tidak dapat login'}
                                />
                            </CardContent>
                        </Card>

                        {/* Data Karyawan */}
                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle className="flex items-center gap-2 text-base">
                                    <UserCog className="h-4 w-4 text-orange-500" />
                                    Data Karyawan
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="divide-y divide-border/60 px-6">
                                <InfoRow icon={Phone} label="No. HP / WhatsApp" value={user.phone} />
                                <InfoRow icon={MapPin} label="Alamat" value={user.address} />
                                <InfoRow icon={Calendar} label="Tanggal Bergabung" value={user.created_at} />
                                <InfoRow icon={Clock} label="Login Terakhir" value={user.last_login ?? 'Belum pernah login'} />
                            </CardContent>
                        </Card>

                    </div>
                </div>

                {/* ── Action Buttons ── */}
                <div className="flex justify-end gap-3 border-t pt-4">
                    <Button variant="outline" asChild>
                        <Link href={route('users.index')}>
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Kembali ke Daftar
                        </Link>
                    </Button>
                    <Button
                        asChild
                        className="bg-orange-500 hover:bg-orange-600 text-white"
                    >
                        <Link href={route('users.edit', user.id)}>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit User Ini
                        </Link>
                    </Button>
                </div>

            </div>
        </AppLayout>
    );
}
