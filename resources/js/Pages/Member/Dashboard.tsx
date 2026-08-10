// resources/js/Pages/Member/Dashboard.tsx
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';
import {
    Activity,
    ArrowRight,
    CheckCircle,
    Clock,
    CreditCard,
    Download,
    QrCode,
    Receipt,
    RefreshCw,
    TrendingUp,
    User,
} from 'lucide-react';

// ── Stat Card (Konsisten dengan Admin) ──────────────────────────────
function StatCard({
    label,
    value,
    sub,
    icon: Icon,
    accent = '#f97316',
    href,
}: {
    label: string;
    value: string | number;
    sub?: string;
    icon?: any;
    accent?: string;
    href?: string;
}) {
    const content = (
        <div
            className={`group relative flex flex-col gap-4 overflow-hidden rounded-2xl border bg-card p-5 shadow-sm transition-all duration-150 hover:shadow-md ${href ? 'cursor-pointer hover:border-orange-200' : ''}`}
        >
            <div
                className="absolute inset-x-0 top-0 h-0.5 rounded-t-2xl"
                style={{ backgroundColor: accent }}
            />
            <div className="flex items-start justify-between">
                <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    {label}
                </p>
                {Icon && (
                    <span
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                        style={{ backgroundColor: accent + '18' }}
                    >
                        <Icon
                            className="h-4.5 w-4.5"
                            style={{ color: accent }}
                        />
                    </span>
                )}
            </div>
            <div>
                <p className="text-2xl leading-none font-bold tracking-tight tabular-nums">
                    {value}
                </p>
                {sub && (
                    <p className="mt-1.5 text-xs text-muted-foreground">
                        {sub}
                    </p>
                )}
            </div>
        </div>
    );
    return href ? <Link href={href}>{content}</Link> : content;
}

// ── Section Header (Konsisten dengan Admin) ─────────────────────────
function SectionHeader({
    icon: Icon,
    title,
    action,
}: {
    icon: any;
    title: string;
    action?: React.ReactNode;
}) {
    return (
        <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
                <Icon className="h-4 w-4 text-muted-foreground" />
                <p className="text-sm font-semibold">{title}</p>
            </div>
            {action}
        </div>
    );
}

export default function MemberDashboard({
    member,
    stats,
    recent_transactions,
}) {
    const today = new Date().toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });

    const breadcrumbs = [{ title: 'Dashboard', href: '/member/dashboard' }];

    // Status dot color
    const statusDotColor = member.is_expired
        ? 'bg-red-500'
        : member.status === 'active'
          ? 'bg-emerald-500'
          : member.status === 'pending'
            ? 'bg-yellow-500'
            : 'bg-gray-400';

    const daysRemaining = Math.max(
        0,
        Math.round(Number(member.days_remaining) || 0),
    );

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Member Dashboard" />

            <div className="flex flex-col gap-5 p-4 md:p-6">
                {/* ── Header ── */}
                <div className="flex flex-col items-start justify-between gap-3 md:flex-row md:items-center">
                    <div>
                        <h1 className="text-xl font-bold tracking-tight">
                            Dashboard Member
                        </h1>
                        <p className="mt-0.5 text-sm text-muted-foreground">
                            {today}
                        </p>
                    </div>
                    {/* <Button
                        asChild
                        size="sm"
                        className="rounded-xl bg-orange-600 shadow-sm hover:bg-orange-700"
                    >
                        <Link href="/member/renew">
                            <RefreshCw className="mr-2 h-3.5 w-3.5" />
                            Perpanjang Membership
                        </Link>
                    </Button> */}
                </div>

                {/* ── Expired Warning Banner ── */}
                {member.is_expired && (
                    <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-red-200 bg-red-50 p-4 shadow-sm md:flex-row md:items-center dark:border-red-900 dark:bg-red-950/30">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-100 dark:bg-red-900/50">
                                <Clock className="h-5 w-5 text-red-600 dark:text-red-400" />
                            </div>
                            <div>
                                <p className="text-sm font-bold text-red-800 dark:text-red-300">
                                    Membership Anda Sudah Expired
                                </p>
                                <p className="text-xs text-red-600 dark:text-red-400">
                                    Perpanjang sekarang untuk melanjutkan akses
                                    gym.
                                </p>
                            </div>
                        </div>
                        <Button
                            asChild
                            size="sm"
                            className="w-full rounded-xl bg-red-600 shadow-sm hover:bg-red-700 md:w-auto"
                        >
                            <Link href="/member/renew">
                                Perpanjang Sekarang
                            </Link>
                        </Button>
                    </div>
                )}

                {/* ── Welcome Section ── */}
                <div className="rounded-2xl border bg-gradient-to-r from-orange-500/10 via-orange-500/5 to-transparent p-6 shadow-sm">
                    <div className="flex flex-col gap-2">
                        <h2 className="text-2xl font-bold">
                            Hallo, {member.name}! 👋
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            Senang melihatmu kembali. Terus jaga konsistensi
                            latihanmu!
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-4">
                            <div className="flex items-center gap-1.5">
                                <span
                                    className={`h-2.5 w-2.5 rounded-full ${statusDotColor}`}
                                />
                                <span className="text-xs font-medium">
                                    {member.display_status?.label ||
                                        (member.is_active
                                            ? 'Aktif'
                                            : 'Pending')}
                                </span>
                            </div>
                            <div className="text-xs text-muted-foreground">
                                Member ID:{' '}
                                <span className="font-mono font-bold text-foreground">
                                    {member.member_code}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── Stat Cards ── */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <StatCard
                        label="Sisa Masa Aktif"
                        value={`${daysRemaining} Hari`}
                        sub={`Sampai: ${member.membership_expiry_formatted ?? member.membership_expiry}`}
                        icon={Clock}
                        accent="#f97316"
                    />
                    <StatCard
                        label="Paket Saat Ini"
                        value={member.plan?.name || 'Belum Ada'}
                        sub="Membership Plan"
                        icon={CreditCard}
                        accent="#3b82f6"
                    />
                    <StatCard
                        label="Total Check-in"
                        value={stats.total_checkins}
                        sub={`${stats.checkins_this_month} bulan ini`}
                        icon={CheckCircle}
                        accent="#8b5cf6"
                        href="/member/checkins"
                    />
                    <StatCard
                        label="Status Akun"
                        value={
                            member.is_expired
                                ? 'Expired'
                                : member.status === 'active'
                                  ? 'Active'
                                  : member.status === 'pending'
                                    ? 'Pending'
                                    : 'Inactive'
                        }
                        sub={
                            member.is_expired
                                ? 'Masa berlaku habis'
                                : member.status === 'active'
                                  ? 'Keanggotaan aktif'
                                  : 'Status Keanggotaan'
                        }
                        icon={User}
                        accent={
                            member.is_expired
                                ? '#ef4444'
                                : member.status === 'active'
                                  ? '#10b981'
                                  : '#f59e0b'
                        }
                    />
                </div>

                {/* ── Main Content Grid ── */}
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                    {/* ── Kolom Kiri: Progress & Digital Card ── */}
                    <div className="space-y-5 lg:col-span-2">
                        {/* Progress Membership */}
                        <div className="rounded-2xl border bg-card p-5 shadow-sm">
                            <SectionHeader
                                icon={TrendingUp}
                                title="Progress Membership"
                            />
                            <div className="mt-6 space-y-4">
                                <div className="flex justify-between text-xs font-medium">
                                    <span className="tracking-wider text-muted-foreground uppercase">
                                        Masa Aktif
                                    </span>
                                    <span className="text-foreground">
                                        {daysRemaining} hari tersisa
                                    </span>
                                </div>
                                <Progress
                                    value={member.expiry_percentage || 0}
                                    className="h-3 rounded-full bg-muted"
                                />
                                <div className="flex justify-between text-[10px] text-muted-foreground">
                                    <p>Mulai: {member.join_date}</p>
                                    <p>
                                        Berakhir:{' '}
                                        {member.membership_expiry_formatted ??
                                            member.membership_expiry}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Kartu Member Digital (Minimalist Version) */}
                        <div className="rounded-2xl border bg-card p-5 shadow-sm">
                            <SectionHeader
                                icon={QrCode}
                                title="Kartu Member Digital"
                                action={
                                    <Link
                                        href="/settings/download-card"
                                        target="_blank"
                                        className="flex items-center gap-1 text-xs font-medium text-orange-500 hover:underline"
                                    >
                                        <Download className="h-3 w-3" /> Unduh
                                        PDF
                                    </Link>
                                }
                            />
                            <div className="mt-4 flex flex-col items-center gap-6 lg:flex-row">
                                {/* Preview Kartu */}
                                <div className="relative aspect-[85.6/53.98] w-full max-w-[320px] overflow-hidden rounded-xl shadow-xl">
                                    <img
                                        src="/images/member-card/front.png"
                                        alt="Member Card"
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
                                                    {member.join_date}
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
                                {/* QR Code & Info */}
                                <div className="flex flex-1 flex-col items-center gap-4 lg:items-start">
                                    {member.qr_code_url ? (
                                        <div className="rounded-xl border bg-white p-3 shadow-sm">
                                            <img
                                                src={member.qr_code_url}
                                                alt="QR Code Member"
                                                className="h-32 w-32 object-contain"
                                            />
                                        </div>
                                    ) : (
                                        <div className="flex h-32 w-32 items-center justify-center rounded-xl bg-muted/30">
                                            <QrCode className="h-12 w-12 text-muted-foreground/30" />
                                        </div>
                                    )}
                                    <p className="max-w-[200px] text-center text-xs text-muted-foreground lg:text-left">
                                        Gunakan kartu ini untuk check-in di
                                        resepsionis.
                                    </p>
                                    <div className="flex flex-col gap-2 sm:flex-row">
                                        <Button
                                            asChild
                                            variant="outline"
                                            size="sm"
                                            className="rounded-xl"
                                        >
                                            <Link href="/settings/profile">
                                                Lihat Profil Lengkap
                                            </Link>
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* ── Kolom Kanan: Riwayat & Info ── */}
                    <div className="space-y-5">
                        {/* Check-in Terakhir */}
                        <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
                            <div className="flex items-center justify-between border-b px-5 py-3.5">
                                <SectionHeader
                                    icon={Activity}
                                    title="Check-in Terakhir"
                                />
                                <Link
                                    href="/member/checkins"
                                    className="flex items-center gap-1 text-xs text-orange-500 transition-colors hover:text-orange-600"
                                >
                                    Semua <ArrowRight className="h-3 w-3" />
                                </Link>
                            </div>
                            <div className="p-5">
                                {stats.last_checkin ? (
                                    <div className="flex items-center gap-4">
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-600 ring-1 ring-purple-100 dark:bg-purple-900/20 dark:ring-purple-900/30">
                                            <Activity className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <p className="text-sm leading-tight font-bold">
                                                {stats.last_checkin.date}
                                            </p>
                                            <p className="mt-1 text-xs text-muted-foreground">
                                                Latihan terakhir Anda
                                            </p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center justify-center py-8 text-center">
                                        <Activity className="mb-3 h-10 w-10 text-muted-foreground/20" />
                                        <p className="text-sm font-semibold text-muted-foreground">
                                            Belum ada riwayat check-in
                                        </p>
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            Mulai latihan untuk mencatat
                                            kehadiran Anda.
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Transaksi Terbaru */}
                        <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
                            <div className="flex items-center justify-between border-b px-5 py-3.5">
                                <SectionHeader
                                    icon={Receipt}
                                    title="Transaksi Terbaru"
                                />
                                <Link
                                    href="/member/transactions"
                                    className="flex items-center gap-1 text-xs text-orange-500 transition-colors hover:text-orange-600"
                                >
                                    Semua <ArrowRight className="h-3 w-3" />
                                </Link>
                            </div>
                            <div className="divide-y divide-border/50">
                                {recent_transactions.length > 0 ? (
                                    recent_transactions.map((tx) => (
                                        <div
                                            key={tx.id}
                                            className="flex items-center justify-between px-5 py-3 transition-colors hover:bg-muted/30"
                                        >
                                            <div className="min-w-0">
                                                <p className="truncate text-sm leading-tight font-medium">
                                                    {tx.type_label}
                                                </p>
                                                <p className="mt-0.5 font-mono text-[10px] text-muted-foreground">
                                                    {tx.date}
                                                </p>
                                            </div>
                                            <div className="ml-3 shrink-0 text-right">
                                                <p className="text-sm font-bold text-foreground tabular-nums">
                                                    {tx.amount_formatted}
                                                </p>
                                                <div className="mt-0.5 flex items-center justify-end gap-1">
                                                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                                    <span className="text-[10px] text-muted-foreground">
                                                        Selesai
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="flex flex-col items-center justify-center gap-2 py-10 text-sm text-muted-foreground">
                                        <Receipt className="h-7 w-7 opacity-20" />
                                        Belum ada transaksi
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
