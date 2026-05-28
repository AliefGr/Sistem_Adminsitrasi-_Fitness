// resources/js/Pages/Member/Dashboard.tsx
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';
import { 
    Activity,
    Calendar, 
    CalendarDays,
    CheckCircle, 
    Clock, 
    CreditCard, 
    Download,
    Dumbbell,
    QrCode, 
    RefreshCw, 
    TrendingUp,
    User,
    ArrowRight,
    Receipt
} from 'lucide-react';

// ── Stat Card (Konsisten dengan Admin) ──────────────────────────────
function StatCard({ label, value, sub, icon: Icon, accent = '#f97316', href }: {
    label: string; value: string | number; sub?: string;
    icon?: any; accent?: string; href?: string;
}) {
    const content = (
        <div className={`group relative flex flex-col gap-4 overflow-hidden rounded-2xl border bg-card p-5 shadow-sm transition-all duration-150 ${href ? 'hover:shadow-md hover:border-orange-200 cursor-pointer' : ''}`}>
            <div className="absolute inset-x-0 top-0 h-0.5 rounded-t-2xl" style={{ backgroundColor: accent }} />
            <div className="flex items-start justify-between">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
                {Icon && (
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg" style={{ backgroundColor: accent + '18' }}>
                        <Icon className="h-4 w-4" style={{ color: accent }} />
                    </span>
                )}
            </div>
            <div>
                <p className="text-2xl font-bold tabular-nums leading-none tracking-tight">{value}</p>
                {sub && <p className="mt-1.5 text-xs text-muted-foreground">{sub}</p>}
            </div>
        </div>
    );
    return href ? <Link href={href}>{content}</Link> : content;
}

// ── Section Header (Konsisten dengan Admin) ─────────────────────────
function SectionHeader({ icon: Icon, title, action }: { icon: any; title: string; action?: React.ReactNode }) {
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
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    });

    const fmt = (d: string) => d ? new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

    const breadcrumbs = [
        { title: 'Dashboard', href: '/member/dashboard' },
    ];

    // Status dot color
    const statusDotColor = member.is_expired
        ? 'bg-red-500'
        : member.status === 'active'
            ? 'bg-emerald-500'
            : member.status === 'pending'
                ? 'bg-yellow-500'
                : 'bg-gray-400';

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Member Dashboard" />

            <div className="flex flex-col gap-5 p-4 md:p-6">
                {/* ── Header ── */}
                <div className="flex items-start justify-between">
                    <div>
                        <h1 className="text-xl font-bold tracking-tight">Dashboard Member</h1>
                        <p className="mt-0.5 text-sm text-muted-foreground">{today}</p>
                    </div>
                    <Button asChild size="sm" className="rounded-xl shadow-sm">
                        <Link href="/member/renew">
                            <RefreshCw className="mr-2 h-3.5 w-3.5" />
                            Perpanjang Membership
                        </Link>
                    </Button>
                </div>

                {/* ── Expired Warning Banner ── */}
                {member.is_expired && (
                    <div className="flex items-center justify-between rounded-2xl border border-red-200 bg-red-50 p-4 shadow-sm dark:border-red-900 dark:bg-red-950/30">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-100 dark:bg-red-900/50">
                                <Clock className="h-5 w-5 text-red-600 dark:text-red-400" />
                            </div>
                            <div>
                                <p className="text-sm font-bold text-red-800 dark:text-red-300">Membership Anda Sudah Expired</p>
                                <p className="text-xs text-red-600 dark:text-red-400">Perpanjang sekarang untuk melanjutkan akses gym.</p>
                            </div>
                        </div>
                        <Button asChild size="sm" className="rounded-xl bg-red-600 hover:bg-red-700 shadow-sm">
                            <Link href="/member/renew">Perpanjang Sekarang</Link>
                        </Button>
                    </div>
                )}

                {/* ── Welcome Section ── */}
                <div className="rounded-2xl border bg-gradient-to-r from-orange-500/10 to-transparent p-6 shadow-sm">
                    <div className="flex flex-col gap-2">
                        <h2 className="text-2xl font-bold">Hallo, {member.name}! 👋</h2>
                        <p className="text-sm text-muted-foreground">
                            Senang melihatmu kembali. Terus jaga konsistensi latihanmu!
                        </p>
                        <div className="mt-2 flex items-center gap-4">
                            <div className="flex items-center gap-1.5">
                                <span className={`h-2 w-2 rounded-full ${statusDotColor}`} />
                                <span className="text-xs font-medium">{member.display_status?.label || (member.is_active ? 'Aktif' : 'Pending')}</span>
                            </div>
                            <div className="text-xs text-muted-foreground">
                                Member ID: <span className="font-mono font-bold text-foreground">{member.member_code}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── Stat Cards ── */}
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                    <StatCard
                        label="Sisa Masa Aktif"
                        value={`${Math.max(0, Math.round(Number(member.days_remaining ?? member.days_until_expiry) || 0))} Hari`}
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
                        value={member.is_active ? 'Aktif' : 'Nonaktif'}
                        sub="Status Keanggotaan"
                        icon={User}
                        accent="#0ea5e9"
                    />
                </div>

                {/* ── Workout CTA Banner ── */}
                <Link href="/member/workout" className="group block">
                    <div className="relative flex items-center justify-between overflow-hidden rounded-2xl border border-violet-200 bg-gradient-to-r from-violet-600 to-purple-700 p-5 shadow-sm transition-all hover:shadow-md dark:border-violet-800">
                        <div className="flex items-center gap-4">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/20">
                                <Dumbbell className="h-6 w-6 text-white" />
                            </div>
                            <div>
                                <p className="text-sm font-bold text-white">Jadwal Latihan Fitness</p>
                                <p className="mt-0.5 text-xs text-violet-200">
                                    Program latihan personal berbasis Forward Chaining AI
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="rounded-xl bg-white/20 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm group-hover:bg-white/30 transition-colors">
                                Lihat Program
                            </span>
                            <ArrowRight className="h-4 w-4 text-white/70" />
                        </div>
                        {/* Decorative circles */}
                        <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-white/5" />
                        <div className="absolute -right-2 -bottom-6 h-16 w-16 rounded-full bg-white/5" />
                    </div>
                </Link>

                {/* ── Main Content Grid ── */}
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                    
                    {/* ── Kolom Kiri: Progress & Digital Card ── */}
                    <div className="lg:col-span-2 space-y-5">
                        
                        {/* Progress Membership */}
                        <div className="rounded-2xl border bg-card p-5 shadow-sm">
                            <SectionHeader icon={TrendingUp} title="Progress Membership" />
                            <div className="mt-6 space-y-3">
                                <div className="flex justify-between text-xs font-medium">
                                    <span className="text-muted-foreground uppercase tracking-wider">Masa Aktif</span>
                                    <span className="text-foreground">{Math.max(0, Math.round(Number(member.days_remaining ?? member.days_until_expiry) || 0))} hari tersisa</span>
                                </div>
                                <Progress
                                    value={
                                        (member.days_remaining ?? member.days_until_expiry) > 0
                                            ? Math.min(100, ((member.days_remaining ?? member.days_until_expiry) / 30) * 100)
                                            : 0
                                    }
                                    className="h-2 rounded-full bg-muted"
                                />
                                <div className="flex justify-between text-[10px] text-muted-foreground">
                                    <p>Mulai: {member.join_date}</p>
                                    <p>Berakhir: {member.membership_expiry_formatted ?? member.membership_expiry}</p>
                                </div>
                            </div>
                        </div>

                        {/* Kartu Member Digital (Minimalist Version) */}
                        <div className="rounded-2xl border bg-card p-5 shadow-sm">
                            <SectionHeader 
                                icon={QrCode} 
                                title="Kartu Member Digital" 
                                action={
                                    <Link href="/member/profile/download-card" target="_blank" className="text-xs text-orange-500 font-medium hover:underline flex items-center gap-1">
                                        <Download className="h-3 w-3" /> Unduh PDF
                                    </Link>
                                }
                            />
                            <div className="mt-4 flex flex-col items-center gap-6 sm:flex-row">
                                {/* Preview Kartu */}
                                <div className="relative w-full max-w-[320px] rounded-xl overflow-hidden shadow-xl aspect-[85.6/53.98]">
                                    <img 
                                        src="/images/member-card/front.png" 
                                        alt="Member Card" 
                                        className="absolute inset-0 w-full h-full object-cover"
                                    />
                                    <div className="relative h-full p-4 flex flex-col justify-between z-10">
                                        <div className="flex justify-between items-start">
                                            <div className="bg-black/20 backdrop-blur-sm px-2 py-1 rounded">
                                                <p className="text-white font-bold text-[10px] tracking-widest uppercase">BANDY GYM</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-white/90 font-bold text-[12px] drop-shadow-md uppercase truncate max-w-[150px]">{member.name}</p>
                                                <p className="text-white/70 text-[8px] tracking-widest uppercase font-semibold">Member</p>
                                            </div>
                                        </div>
                                        <div className="flex justify-between items-end">
                                            <div>
                                                <p className="text-white/60 text-[7px] uppercase font-bold tracking-tighter">Join Date</p>
                                                <p className="text-white font-mono text-[10px] font-bold">{member.join_date}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-white/60 text-[7px] uppercase font-bold tracking-tighter">Member ID</p>
                                                <p className="text-white font-mono text-[11px] font-bold tracking-wider">{member.member_code}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                {/* Info QR */}
                                <div className="flex flex-col items-center sm:items-start gap-3">
                                    <p className="text-xs text-muted-foreground text-center sm:text-left">
                                        Gunakan kartu ini untuk check-in di resepsionis.
                                    </p>
                                    <Button asChild variant="outline" size="sm" className="rounded-xl">
                                        <Link href="/member/profile">
                                            Lihat Profil Lengkap
                                        </Link>
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* ── Kolom Kanan: Riwayat & Info ── */}
                    <div className="space-y-5">
                        
                        {/* Check-in Terakhir */}
                        <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
                            <div className="flex items-center justify-between border-b px-5 py-3.5">
                                <SectionHeader icon={Activity} title="Check-in Terakhir" />
                                <Link href="/member/checkins" className="flex items-center gap-1 text-xs text-orange-500 hover:text-orange-600 transition-colors">
                                    Semua <ArrowRight className="h-3 w-3" />
                                </Link>
                            </div>
                            <div className="p-5">
                                {stats.last_checkin ? (
                                    <div className="flex items-center gap-4">
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-600 ring-1 ring-purple-100">
                                            <Activity className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold leading-tight">{stats.last_checkin.date}</p>
                                            <p className="mt-1 text-xs text-muted-foreground">Latihan terakhir Anda</p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center justify-center py-4 text-center">
                                        <Activity className="h-8 w-8 text-muted-foreground/20" />
                                        <p className="mt-2 text-xs text-muted-foreground">Belum ada riwayat check-in</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Transaksi Terbaru */}
                        <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
                            <div className="flex items-center justify-between border-b px-5 py-3.5">
                                <SectionHeader icon={Receipt} title="Transaksi Terbaru" />
                                <Link href="/member/transactions" className="flex items-center gap-1 text-xs text-orange-500 hover:text-orange-600 transition-colors">
                                    Semua <ArrowRight className="h-3 w-3" />
                                </Link>
                            </div>
                            <div className="divide-y divide-border/50">
                                {recent_transactions.length > 0 ? recent_transactions.map((tx) => (
                                    <div key={tx.id} className="flex items-center justify-between px-5 py-3 hover:bg-muted/30 transition-colors">
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-medium leading-tight">{tx.type_label}</p>
                                            <p className="mt-0.5 font-mono text-[10px] text-muted-foreground">{tx.date}</p>
                                        </div>
                                        <div className="ml-3 shrink-0 text-right">
                                            <p className="text-sm font-bold tabular-nums text-foreground">{tx.amount_formatted}</p>
                                            <div className="mt-0.5 flex items-center justify-end gap-1">
                                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                                <span className="text-[10px] text-muted-foreground">Selesai</span>
                                            </div>
                                        </div>
                                    </div>
                                )) : (
                                    <div className="flex flex-col items-center justify-center py-10 text-sm text-muted-foreground gap-2">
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

