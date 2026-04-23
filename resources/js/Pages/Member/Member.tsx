// resources/js/Pages/Member/Member.tsx
import { Progress } from '@/components/ui/progress';
import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowRight,
    Calendar,
    CheckCircle,
    Clock,
    CreditCard,
    History,
    RefreshCw,
    User,
    Zap,
} from 'lucide-react';

interface DashboardProps {
    member: any;
    stats: any;
    recent_transactions: any[];
}

export default function MemberDashboard({ member, stats, recent_transactions }: DashboardProps) {

    const statusCfg = member.is_active
        ? { label: 'Aktif', cls: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200' }
        : member.days_remaining <= 0
            ? { label: 'Expired', cls: 'bg-orange-50 text-orange-700 ring-1 ring-orange-200' }
            : { label: 'Pending', cls: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200' };

    const progressPct = Math.max(0, Math.min(100, member.expiry_percentage ?? 0));
    const daysLeft    = member.days_remaining ?? 0;
    const isExpiringSoon = daysLeft > 0 && daysLeft <= 7;

    return (
        <AppLayout title="Dashboard" member={member}>
            <Head title="Dashboard Member" />

            <div className="flex flex-col gap-5 p-4 md:p-6">

                {/* ── Welcome Header ── */}
                <div className="flex items-start justify-between">
                    <div>
                        <h1 className="text-xl font-bold tracking-tight">
                            Halo, {member.name}! 👋
                        </h1>
                        <p className="mt-0.5 text-sm text-muted-foreground">
                            Member sejak {member.join_date} · {member.member_code}
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Link href="/member/renew">
                            <button className="flex items-center gap-1.5 rounded-xl border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-sm transition-colors hover:bg-muted">
                                <RefreshCw className="h-3.5 w-3.5" /> Perpanjang
                            </button>
                        </Link>
                        <Link href="/member/membership">
                            <button className="flex items-center gap-1.5 rounded-xl border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-sm transition-colors hover:bg-muted">
                                <CreditCard className="h-3.5 w-3.5" /> Kartu
                            </button>
                        </Link>
                    </div>
                </div>

                {/* ── Expiry Warning ── */}
                {isExpiringSoon && (
                    <div className="flex items-center gap-3 rounded-2xl border border-orange-200 bg-orange-50 px-4 py-3">
                        <AlertCircle className="h-4 w-4 shrink-0 text-orange-500" />
                        <p className="text-sm text-orange-700">
                            Membership Anda berakhir dalam{' '}
                            <strong>{daysLeft} hari</strong>. Segera perpanjang!
                        </p>
                        <Link href="/member/renew" className="ml-auto flex items-center gap-1 text-xs font-semibold text-orange-600 hover:text-orange-700">
                            Perpanjang <ArrowRight className="h-3 w-3" />
                        </Link>
                    </div>
                )}

                {/* ── Stat Cards ── */}
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                    {[
                        {
                            label: 'Status', accent: member.is_active ? '#10b981' : '#f97316',
                            value: <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ${statusCfg.cls}`}>{statusCfg.label}</span>,
                            sub: undefined, icon: User, iconColor: member.is_active ? 'text-emerald-500' : 'text-orange-500', iconBg: member.is_active ? 'bg-emerald-50' : 'bg-orange-50',
                        },
                        {
                            label: 'Paket', accent: '#8b5cf6',
                            value: member.plan?.name || '—',
                            sub: undefined, icon: CreditCard, iconColor: 'text-violet-500', iconBg: 'bg-violet-50',
                        },
                        {
                            label: 'Total Check-in', accent: '#0ea5e9',
                            value: stats.total_checkins ?? 0,
                            sub: `${stats.checkins_this_month ?? 0} bulan ini`,
                            icon: CheckCircle, iconColor: 'text-sky-500', iconBg: 'bg-sky-50',
                        },
                        {
                            label: 'Sisa Hari', accent: daysLeft <= 7 ? '#f97316' : '#f59e0b',
                            value: daysLeft,
                            sub: daysLeft <= 0 ? 'Sudah expired' : `Berakhir ${member.membership_expiry}`,
                            icon: Clock, iconColor: daysLeft <= 7 ? 'text-orange-500' : 'text-amber-500',
                            iconBg: daysLeft <= 7 ? 'bg-orange-50' : 'bg-amber-50',
                        },
                    ].map((card) => (
                        <div key={card.label} className="relative flex flex-col gap-3 overflow-hidden rounded-2xl border bg-card p-5 shadow-sm">
                            <div className="absolute inset-x-0 top-0 h-0.5 rounded-t-2xl" style={{ backgroundColor: card.accent }} />
                            <div className="flex items-start justify-between">
                                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{card.label}</p>
                                <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${card.iconBg}`}>
                                    <card.icon className={`h-4 w-4 ${card.iconColor}`} />
                                </span>
                            </div>
                            <div>
                                {typeof card.value === 'string' || typeof card.value === 'number'
                                    ? <p className="text-2xl font-bold tabular-nums leading-none">{card.value}</p>
                                    : <div className="pt-0.5">{card.value}</div>}
                                {card.sub && <p className="mt-1.5 text-xs text-muted-foreground">{card.sub}</p>}
                            </div>
                        </div>
                    ))}
                </div>

                {/* ── Membership Progress ── */}
                <div className="rounded-2xl border bg-card p-5 shadow-sm">
                    <div className="mb-3 flex items-center gap-2">
                        <Zap className="h-4 w-4 text-muted-foreground" />
                        <p className="text-sm font-semibold">Progres Keanggotaan</p>
                    </div>
                    <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
                        <span>Bergabung: {member.join_date}</span>
                        <span>Berakhir: {member.membership_expiry}</span>
                    </div>
                    <Progress value={progressPct} className="h-2" />
                    <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                        <span>0%</span>
                        <span className={daysLeft <= 7 ? 'font-semibold text-orange-500' : ''}>{daysLeft} hari tersisa</span>
                        <span>100%</span>
                    </div>
                </div>

                {/* ── Bottom Row ── */}
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">

                    {/* Last Check-in */}
                    <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
                        <div className="flex items-center justify-between border-b px-5 py-3.5">
                            <div className="flex items-center gap-2">
                                <Clock className="h-4 w-4 text-muted-foreground" />
                                <p className="text-sm font-semibold">Check-in Terakhir</p>
                            </div>
                            <Link href="/member/checkins" className="flex items-center gap-1 text-xs text-orange-500 hover:text-orange-600">
                                Semua <ArrowRight className="h-3 w-3" />
                            </Link>
                        </div>
                        <div className="px-5 py-4">
                            {stats.last_checkin ? (
                                <div className="space-y-1">
                                    <p className="text-base font-semibold">{stats.last_checkin.date}</p>
                                    <p className="text-xs text-muted-foreground">
                                        Durasi: {stats.last_checkin.duration} menit
                                    </p>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                                    <Calendar className="mb-2 h-8 w-8 opacity-20" />
                                    <p className="text-sm">Belum ada riwayat check-in</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Recent Transactions */}
                    <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
                        <div className="flex items-center justify-between border-b px-5 py-3.5">
                            <div className="flex items-center gap-2">
                                <History className="h-4 w-4 text-muted-foreground" />
                                <p className="text-sm font-semibold">Transaksi Terakhir</p>
                            </div>
                            <Link href="/member/transactions" className="flex items-center gap-1 text-xs text-orange-500 hover:text-orange-600">
                                Semua <ArrowRight className="h-3 w-3" />
                            </Link>
                        </div>
                        <div className="divide-y divide-border/50">
                            {recent_transactions.length > 0 ? recent_transactions.map((tx) => (
                                <div key={tx.id} className="flex items-center justify-between px-5 py-3 hover:bg-muted/30 transition-colors">
                                    <div>
                                        <p className="text-sm font-medium leading-tight">{tx.type_label}</p>
                                        <p className="text-xs text-muted-foreground">{tx.date}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm font-semibold tabular-nums">{tx.amount_formatted}</p>
                                        <p className="font-mono text-[10px] text-muted-foreground">{tx.code}</p>
                                    </div>
                                </div>
                            )) : (
                                <div className="flex flex-col items-center justify-center py-10 text-muted-foreground">
                                    <History className="mb-2 h-8 w-8 opacity-20" />
                                    <p className="text-sm">Belum ada transaksi</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

            </div>
        </AppLayout>
    );
}
