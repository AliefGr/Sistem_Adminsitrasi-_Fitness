// resources/js/Pages/Members/Show.tsx
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import {
    Activity,
    ArrowLeft,
    Calendar,
    CreditCard,
    Download,
    Edit,
    Mail,
    MapPin,
    Phone,
    Printer,
    QrCode,
    ShieldCheck,
    User,
} from 'lucide-react';
import { toast } from 'sonner';

// ── Types ──────────────────────────────────────────────────────────
interface Transaction {
    id: string;
    transaction_code: string;
    type?: string;
    total_amount: number;
    payment_method: string;
    status: string;
    created_at: string;
    paid_at?: string;
}

interface Checkin {
    id: string;
    check_in_time: string;
}

interface Member {
    id: string;
    member_code: string;
    name: string;
    email: string;
    phone: string;
    birth_date?: string;
    gender: string;
    address: string;
    join_date: string;
    membership_expiry: string;
    status: string;
    member_type: string;
    photo_url?: string;
    card_number?: string;
    qr_code_url?: string;
    card_printed_at?: string;
    membership_plan: { id: string; name: string; type: string; price: number };
    trainer?: { id: string; name: string; email: string };
    transactions?: Transaction[];
    checkins?: Checkin[];
}

// ── Status helpers ──────────────────────────────────────────────────
const STATUS_TX: Record<string, { label: string; cls: string }> = {
    completed: {
        label: 'Berhasil',
        cls: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
    },
    pending: {
        label: 'Menunggu',
        cls: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
    },
    failed: {
        label: 'Gagal',
        cls: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
    },
    cancelled: {
        label: 'Dibatalkan',
        cls: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
    },
};
const TYPE_TX: Record<string, string> = {
    member_registration: 'Registrasi',
    renewal: 'Perpanjangan',
    daily_visit: 'Kunjungan Harian',
};

const fmt = (d: string) =>
    new Date(d).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
const fmtLong = (d: string) =>
    new Date(d).toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
const fmtCur = (n: number) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(n);
const fmtTime = (d: string) =>
    new Date(d).toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
    });

// ── Component ───────────────────────────────────────────────────────
export default function MemberShow({ member }: { member: Member }) {
    const { post, processing } = useForm();

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Data Member', href: '/members' },
        { title: member.name, href: `/members/${member.id}` },
    ];

    const isExpired = new Date(member.membership_expiry) < new Date();
    const isActive = member.status === 'active' && !isExpired;
    const daysLeft = Math.ceil(
        (new Date(member.membership_expiry).getTime() - Date.now()) /
            86_400_000,
    );

    const memberStatus = () => {
        if (member.status === 'suspended')
            return { label: 'DIBLOKIR', cls: 'bg-red-100 text-red-800' };
        if (member.status === 'inactive')
            return { label: 'TIDAK AKTIF', cls: 'bg-gray-100 text-gray-700' };
        if (member.status === 'pending')
            return {
                label: 'PENDING BAYAR',
                cls: 'bg-yellow-100 text-yellow-800',
            };
        if (isExpired)
            return { label: 'EXPIRED', cls: 'bg-orange-100 text-orange-800' };
        return { label: 'AKTIF', cls: 'bg-green-100 text-green-800' };
    };
    const ms = memberStatus();

    const handlePrint = () =>
        post(`/members/${member.id}/print-card`, {
            onSuccess: () => toast.success('Kartu berhasil dicetak!'),
            onError: () => toast.error('Gagal mencetak kartu.'),
        });
    const handleDownload = () =>
        window.open(`/members/${member.id}/print-card?download=1`, '_blank');

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Detail Member — ${member.name}`} />

            <div className="flex flex-col gap-6 p-4">
                {/* ── Header ────────────────────────────────────────── */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <Button variant="outline" size="sm" asChild>
                            <Link href="/members">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Kembali
                            </Link>
                        </Button>
                        <div>
                            <h1 className="text-2xl font-bold">
                                {member.name}
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                {member.member_code} • Bergabung{' '}
                                {fmt(member.join_date)}
                            </p>
                        </div>
                    </div>
                    <Button variant="outline" asChild>
                        <Link href={`/members/${member.id}/edit`}>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit Data
                        </Link>
                    </Button>
                </div>

                {/* ── Grid utama ────────────────────────────────────── */}
                <div className="grid gap-6 lg:grid-cols-3">
                    {/* ── Kolom kiri (2/3) ─────────────────────────── */}
                    <div className="space-y-6 lg:col-span-2">
                        {/* Informasi Pribadi */}
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="flex items-center gap-2 text-base">
                                    <User className="h-4 w-4 text-muted-foreground" />
                                    Informasi Pribadi
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="grid gap-5 sm:grid-cols-2">
                                    {[
                                        {
                                            icon: User,
                                            label: 'Nama Lengkap',
                                            val: member.name,
                                        },
                                        {
                                            icon: Mail,
                                            label: 'Email',
                                            val: member.email,
                                        },
                                        {
                                            icon: Phone,
                                            label: 'No. HP',
                                            val: member.phone || '—',
                                        },
                                        {
                                            icon: User,
                                            label: 'Jenis Kelamin',
                                            val:
                                                member.gender
                                                    ?.charAt(0)
                                                    .toUpperCase() +
                                                    member.gender?.slice(1) ||
                                                '—',
                                        },
                                        {
                                            icon: Calendar,
                                            label: 'Tanggal Lahir',
                                            val: member.birth_date
                                                ? fmt(member.birth_date)
                                                : '—',
                                        },
                                        {
                                            icon: MapPin,
                                            label: 'Alamat',
                                            val: member.address || '—',
                                        },
                                    ].map(({ icon: Icon, label, val }) => (
                                        <div
                                            key={label}
                                            className="flex items-start gap-3"
                                        >
                                            <Icon className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                                            <div>
                                                <p className="text-xs text-muted-foreground">
                                                    {label}
                                                </p>
                                                <p className="text-sm font-medium">
                                                    {val}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Detail Keanggotaan */}
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="flex items-center gap-2 text-base">
                                    <ShieldCheck className="h-4 w-4 text-muted-foreground" />
                                    Detail Keanggotaan
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="grid gap-5 sm:grid-cols-2">
                                    <div>
                                        <p className="text-xs text-muted-foreground">
                                            Paket Membership
                                        </p>
                                        <p className="font-semibold">
                                            {member.membership_plan.name}
                                        </p>
                                        <p className="mt-0.5 text-xs text-muted-foreground capitalize">
                                            {member.membership_plan.type} ·{' '}
                                            {fmtCur(
                                                member.membership_plan.price,
                                            )}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-muted-foreground">
                                            Status
                                        </p>
                                        <Badge className={`mt-1 ${ms.cls}`}>
                                            {ms.label}
                                        </Badge>
                                    </div>
                                    <div>
                                        <p className="text-xs text-muted-foreground">
                                            Tanggal Bergabung
                                        </p>
                                        <p className="text-sm font-medium">
                                            {fmtLong(member.join_date)}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-muted-foreground">
                                            Masa Aktif Hingga
                                        </p>
                                        <p
                                            className={`text-sm font-semibold ${daysLeft <= 7 ? 'text-red-600' : daysLeft <= 30 ? 'text-orange-600' : 'text-green-600'}`}
                                        >
                                            {fmtLong(member.membership_expiry)}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {daysLeft > 0
                                                ? `${daysLeft} hari lagi`
                                                : `${Math.abs(daysLeft)} hari yang lalu`}
                                        </p>
                                    </div>
                                    {member.trainer && (
                                        <div className="sm:col-span-2">
                                            <p className="text-xs text-muted-foreground">
                                                Personal Trainer
                                            </p>
                                            <p className="text-sm font-medium">
                                                {member.trainer.name}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {member.trainer.email}
                                            </p>
                                        </div>
                                    )}
                                </div>

                                {/* Stat ringkas */}
                                <Separator className="my-4" />
                                <div className="grid grid-cols-3 gap-4 text-center">
                                    <div>
                                        <p className="text-xs text-muted-foreground">
                                            Total Transaksi
                                        </p>
                                        <p className="text-xl font-bold">
                                            {member.transactions?.length ?? 0}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-muted-foreground">
                                            Total Check-in
                                        </p>
                                        <p className="text-xl font-bold">
                                            {member.checkins?.length ?? 0}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-muted-foreground">
                                            Check-in Terakhir
                                        </p>
                                        <p className="mt-1 text-sm font-medium">
                                            {member.checkins?.[0]
                                                ? fmt(
                                                      member.checkins[0]
                                                          .check_in_time,
                                                  )
                                                : '—'}
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* ── Kolom kanan (1/3) ────────────────────────── */}
                    <div className="space-y-6">
                        {/* ── Member Card Preview — tampilan depan & belakang ── */}
                        <Card className="overflow-hidden">
                            <CardHeader className="pb-2">
                                <CardTitle className="flex items-center gap-2 text-base">
                                    <QrCode className="h-4 w-4 text-muted-foreground" />
                                    Kartu Member
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="flex flex-col items-center gap-6">
                                {/* ── Card Front Design ─────────────────────── */}
                                <div className="relative aspect-[85.6/53.98] w-full max-w-[320px] overflow-hidden rounded-xl shadow-xl">
                                    <img
                                        src="/images/member-card/front.png"
                                        alt="Card Front"
                                        className="absolute inset-0 h-full w-full object-cover"
                                    />
                                    <div className="relative z-10 flex h-full flex-col justify-between p-4">
                                        <div className="flex items-start justify-between">
                                            <div className="rounded bg-black/20 px-2 py-1 backdrop-blur-sm">
                                                <p className="text-[10px] font-bold tracking-widest text-white uppercase">
                                                    BANDY GYM
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <p className="max-w-[150px] truncate text-[12px] font-bold text-white/90 uppercase drop-shadow-md">
                                                    {member.name}
                                                </p>
                                                <p className="text-[8px] font-semibold tracking-widest text-white/70 uppercase">
                                                    Member
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-end justify-between">
                                            <div>
                                                <p className="text-[7px] font-bold tracking-tighter text-white/60 uppercase">
                                                    Join Date
                                                </p>
                                                <p className="font-mono text-[10px] font-bold text-white">
                                                    {fmt(member.join_date)}
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-[7px] font-bold tracking-tighter text-white/60 uppercase">
                                                    Member ID
                                                </p>
                                                <p className="font-mono text-[11px] font-bold tracking-wider text-white">
                                                    {member.member_code}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Print actions */}
                                <div className="flex w-full gap-2">
                                    <Button
                                        onClick={handlePrint}
                                        disabled={processing}
                                        className="flex-1 gap-2"
                                        size="sm"
                                    >
                                        <Printer className="h-4 w-4" />
                                        {processing
                                            ? 'Mencetak...'
                                            : 'Cetak Kartu'}
                                    </Button>
                                    <Button
                                        onClick={handleDownload}
                                        variant="outline"
                                        size="sm"
                                    >
                                        <Download className="h-4 w-4" />
                                    </Button>
                                </div>

                                {/* Print status notice */}
                                {member.card_printed_at ? (
                                    <p className="text-center text-xs text-muted-foreground">
                                        ✅ Terakhir dicetak{' '}
                                        {fmt(member.card_printed_at)}
                                    </p>
                                ) : (
                                    <p className="text-center text-xs text-yellow-600">
                                        ⚠️ Kartu fisik belum pernah dicetak
                                    </p>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* ── Tab Riwayat ───────────────────────────────────── */}
                <Tabs defaultValue="transactions">
                    <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="transactions" className="gap-2">
                            <CreditCard className="h-4 w-4" />
                            Riwayat Pembayaran
                            {member.transactions &&
                                member.transactions.length > 0 && (
                                    <Badge
                                        variant="secondary"
                                        className="ml-1 text-xs"
                                    >
                                        {member.transactions.length}
                                    </Badge>
                                )}
                        </TabsTrigger>
                        <TabsTrigger value="checkins" className="gap-2">
                            <Activity className="h-4 w-4" />
                            Riwayat Check-in
                            {member.checkins && member.checkins.length > 0 && (
                                <Badge
                                    variant="secondary"
                                    className="ml-1 text-xs"
                                >
                                    {member.checkins.length}
                                </Badge>
                            )}
                        </TabsTrigger>
                    </TabsList>

                    {/* Tab — Pembayaran */}
                    <TabsContent value="transactions">
                        <Card>
                            <CardContent className="p-0">
                                {member.transactions &&
                                member.transactions.length > 0 ? (
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Invoice</TableHead>
                                                <TableHead>Tipe</TableHead>
                                                <TableHead>Metode</TableHead>
                                                <TableHead>Tanggal</TableHead>
                                                <TableHead className="text-right">
                                                    Jumlah
                                                </TableHead>
                                                <TableHead>Status</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {member.transactions.map((tx) => {
                                                const stx =
                                                    STATUS_TX[tx.status];
                                                return (
                                                    <TableRow key={tx.id}>
                                                        <TableCell className="font-mono text-xs text-muted-foreground">
                                                            {
                                                                tx.transaction_code
                                                            }
                                                        </TableCell>
                                                        <TableCell className="text-sm">
                                                            {TYPE_TX[
                                                                tx.type ?? ''
                                                            ] ??
                                                                tx.type ??
                                                                '—'}
                                                        </TableCell>
                                                        <TableCell className="text-sm capitalize">
                                                            {tx.payment_method ===
                                                            'midtrans'
                                                                ? 'Online'
                                                                : tx.payment_method ===
                                                                    'cash'
                                                                  ? 'Tunai'
                                                                  : tx.payment_method}
                                                        </TableCell>
                                                        <TableCell className="text-sm whitespace-nowrap">
                                                            {fmt(tx.created_at)}
                                                        </TableCell>
                                                        <TableCell className="text-right text-sm font-semibold whitespace-nowrap">
                                                            {fmtCur(
                                                                tx.total_amount,
                                                            )}
                                                        </TableCell>
                                                        <TableCell>
                                                            <Badge
                                                                className={
                                                                    stx?.cls ??
                                                                    'bg-gray-100 text-gray-700'
                                                                }
                                                            >
                                                                {stx?.label ??
                                                                    tx.status}
                                                            </Badge>
                                                        </TableCell>
                                                    </TableRow>
                                                );
                                            })}
                                        </TableBody>
                                    </Table>
                                ) : (
                                    <div className="py-12 text-center">
                                        <CreditCard className="mx-auto mb-3 h-10 w-10 text-muted-foreground/40" />
                                        <p className="text-sm text-muted-foreground">
                                            Belum ada riwayat pembayaran
                                        </p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Tab — Check-in */}
                    <TabsContent value="checkins">
                        <Card>
                            <CardContent className="p-0">
                                {member.checkins &&
                                member.checkins.length > 0 ? (
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Tanggal</TableHead>
                                                <TableHead>Jam Masuk</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {member.checkins.map((c) => (
                                                <TableRow key={c.id}>
                                                    <TableCell className="text-sm font-medium">
                                                        {fmt(c.check_in_time)}
                                                    </TableCell>
                                                    <TableCell className="text-sm text-muted-foreground">
                                                        {fmtTime(
                                                            c.check_in_time,
                                                        )}
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                ) : (
                                    <div className="py-12 text-center">
                                        <Activity className="mx-auto mb-3 h-10 w-10 text-muted-foreground/40" />
                                        <p className="text-sm text-muted-foreground">
                                            Belum ada riwayat check-in
                                        </p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </AppLayout>
    );
}
