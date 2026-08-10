// resources/js/Pages/Admin/Dashboard/Index.tsx
import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    Ban,
    BarChart2,
    CheckCircle,
    Clock,
    CreditCard,
    FileText,
    RefreshCw,
    Scan,
    TrendingDown,
    TrendingUp,
    UserPlus,
    Users,
    XCircle,
} from 'lucide-react';
import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';

// ── Warna chart ──────────────────────────────────────────────────────
const CHART_COLORS = ['#f97316', '#94a3b8', '#c084fc', '#38bdf8'];

// ── Status config ────────────────────────────────────────────────────
const STATUS_CFG: Record<string, { label: string; icon: any; cls: string }> = {
    active:    { label: 'Aktif',     icon: CheckCircle, cls: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
    expired:   { label: 'Expired',   icon: Clock,       cls: 'bg-orange-50  text-orange-700  ring-orange-200'  },
    inactive:  { label: 'Nonaktif',  icon: XCircle,     cls: 'bg-gray-100   text-gray-600    ring-gray-200'    },
    suspended: { label: 'Suspended', icon: Ban,         cls: 'bg-red-50     text-red-700     ring-red-200'     },
};

function StatusPill({ status }: { status: string }) {
    const cfg = STATUS_CFG[status] ?? STATUS_CFG.inactive;
    const Icon = cfg.icon;
    return (
        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ${cfg.cls}`}>
            <Icon className="h-2.5 w-2.5" />
            {cfg.label}
        </span>
    );
}

// ── Stat Card ────────────────────────────────────────────────────────
function StatCard({ label, value, sub, icon: Icon, accent = '#f97316', trend, href }: {
    label: string; value: string | number; sub?: string;
    icon?: any; accent?: string; trend?: number; href?: string;
}) {
    const content = (
        <div className={`group relative flex flex-col gap-4 overflow-hidden rounded-2xl border bg-card p-5 shadow-sm transition-all duration-150 ${href ? 'hover:shadow-md hover:border-orange-200 cursor-pointer' : ''}`}>
            {/* Subtle top accent line */}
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

            {trend !== undefined && (
                <div className={`flex items-center gap-1 text-xs font-medium ${trend >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                    {trend >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                    {trend >= 0 ? '+' : ''}{trend}% dari bulan lalu
                </div>
            )}
        </div>
    );
    return href ? <Link href={href}>{content}</Link> : content;
}

// ── Chart tooltip ────────────────────────────────────────────────────
function ChartTooltip({ active, payload, label }: any) {
    if (!active || !payload?.length) return null;
    return (
        <div className="rounded-xl border bg-card px-3 py-2 shadow-lg text-xs">
            <p className="mb-1 font-semibold text-foreground">{label}</p>
            {payload.map((p: any, i: number) => (
                <p key={i} style={{ color: p.color }}>
                    {p.name}:{' '}
                    {typeof p.value === 'number' && p.name.toLowerCase().includes('revenue')
                        ? 'Rp ' + p.value.toLocaleString('id-ID')
                        : p.value}
                </p>
            ))}
        </div>
    );
}

// ── Section header ───────────────────────────────────────────────────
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

// ── Main Component ───────────────────────────────────────────────────
export default function Dashboard({ stats, revenueChart, memberChart, paymentMethods, recentTransactions, recentMembers }: any) {
    const fmt = (n: number | string) => 'Rp ' + Number(n ?? 0).toLocaleString('id-ID');

    const today = new Date().toLocaleDateString('id-ID', {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    });

    return (
        <AppLayout>
            <Head title="Dashboard" />

            <div className="flex flex-col gap-5 p-4 md:p-6">

                {/* ── Header ── */}
                <div className="flex items-start justify-between">
                    <div>
                        <h1 className="text-xl font-bold tracking-tight">Dashboard</h1>
                        <p className="mt-0.5 text-sm text-muted-foreground">{today}</p>
                    </div>
                    <a
                        href={window.location.href}
                        className="flex items-center gap-1.5 rounded-xl border bg-card px-3 py-1.5 text-xs text-muted-foreground shadow-sm transition-colors hover:bg-muted"
                    >
                        <RefreshCw className="h-3.5 w-3.5" /> Refresh
                    </a>
                </div>

                {/* ── Stat Cards ── */}
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                    <StatCard
                        label="Pendapatan Bulan Ini"
                        value={fmt(stats?.revenue?.month ?? 0)}
                        sub={`Hari ini: ${fmt(stats?.revenue?.today ?? 0)}`}
                        icon={CreditCard}
                        accent="#f97316"
                        trend={stats?.revenue?.growth}
                        href="/reports/revenue"
                    />
                    <StatCard
                        label="Total Member"
                        value={stats?.members?.total ?? 0}
                        sub={`${stats?.members?.active ?? 0} aktif · ${stats?.members?.expired ?? 0} expired`}
                        icon={Users}
                        accent="#3b82f6"
                        href="/members"
                    />
                    <StatCard
                        label="Perpanjangan"
                        value={stats?.renewals?.today ?? 0}
                        sub={`Minggu: ${stats?.renewals?.week ?? 0} · Bulan: ${stats?.renewals?.month ?? 0}`}
                        icon={RefreshCw}
                        accent="#8b5cf6"
                    />
                    <StatCard
                        label="Pengunjung Hari Ini"
                        value={stats?.visitors?.today ?? 0}
                        sub={`Minggu: ${stats?.visitors?.week ?? 0} · Rata-rata ${stats?.visitors?.avg_per_day ?? 0}/hari`}
                        icon={UserPlus}
                        accent="#0ea5e9"
                    />
                </div>

                {/* ── Quick Actions ── */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {[
                        { label: 'Kasir',          sub: 'Scan & transaksi',     icon: Scan,      href: '/kasir',             accent: '#f97316' },
                        { label: 'Data Member',    sub: 'Kelola keanggotaan',   icon: Users,     href: '/members',           accent: '#3b82f6' },
                        { label: 'Laporan',        sub: 'Revenue & statistik',  icon: BarChart2, href: '/reports/revenue',   accent: '#8b5cf6' },
                        { label: 'Paket',          sub: 'Paket membership',     icon: FileText,  href: '/membership-plans',  accent: '#f59e0b' },
                    ].map((a) => (
                        <Link key={a.label} href={a.href}>
                            <div className="group flex items-center gap-3 rounded-2xl border bg-card px-4 py-3.5 shadow-sm transition-all hover:shadow-md hover:border-opacity-100 cursor-pointer" style={{ borderLeftWidth: 3, borderLeftColor: a.accent }}>
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg" style={{ backgroundColor: a.accent + '18' }}>
                                    <a.icon className="h-4 w-4" style={{ color: a.accent }} />
                                </span>
                                <div className="min-w-0">
                                    <p className="text-sm font-semibold leading-tight">{a.label}</p>
                                    <p className="truncate text-xs text-muted-foreground">{a.sub}</p>
                                </div>
                                <ArrowRight className="ml-auto h-3.5 w-3.5 shrink-0 text-muted-foreground/40 transition-transform group-hover:translate-x-0.5" />
                            </div>
                        </Link>
                    ))}
                </div>

                {/* ── Charts Row ── */}
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">

                    {/* Revenue bar chart */}
                    <div className="lg:col-span-2 rounded-2xl border bg-card p-5 shadow-sm">
                        <SectionHeader icon={BarChart2} title="Tren Pendapatan (6 Bulan)" />
                        <div className="mt-4 h-56">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={revenueChart ?? []} margin={{ top: 2, right: 4, left: 0, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                                    <XAxis dataKey="month" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                                    <YAxis
                                        tick={{ fontSize: 10 }}
                                        tickLine={false}
                                        axisLine={false}
                                        width={48}
                                        tickFormatter={v => v >= 1_000_000 ? `${(v / 1_000_000).toFixed(0)}jt` : `${(v / 1_000).toFixed(0)}rb`}
                                    />
                                    <Tooltip content={<ChartTooltip />} cursor={{ fill: 'hsl(var(--muted))' }} />
                                    <Bar dataKey="revenue" fill="#f97316" radius={[4, 4, 0, 0]} name="Revenue" maxBarSize={36} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Pie chart payment methods */}
                    <div className="rounded-2xl border bg-card p-5 shadow-sm">
                        <SectionHeader icon={CreditCard} title="Metode Pembayaran" />
                        {paymentMethods?.length > 0 ? (
                            <>
                                <div className="mt-4 h-44">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={paymentMethods}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={45}
                                                outerRadius={70}
                                                paddingAngle={3}
                                                dataKey="count"
                                                nameKey="method"
                                            >
                                                {paymentMethods.map((_: any, i: number) => (
                                                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                                                ))}
                                            </Pie>
                                            <Tooltip formatter={(v: any, _: any, p: any) => [`${v} transaksi`, p.payload.method]} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                                {/* Legend manual */}
                                <div className="mt-2 space-y-1.5">
                                    {paymentMethods.map((pm: any, i: number) => (
                                        <div key={pm.method} className="flex items-center justify-between text-xs">
                                            <div className="flex items-center gap-1.5">
                                                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }} />
                                                <span className="capitalize text-muted-foreground">{pm.method}</span>
                                            </div>
                                            <span className="font-semibold tabular-nums">{pm.percentage}%</span>
                                        </div>
                                    ))}
                                </div>
                            </>
                        ) : (
                            <div className="flex h-56 flex-col items-center justify-center gap-2 text-muted-foreground">
                                <CreditCard className="h-8 w-8 opacity-20" />
                                <p className="text-xs">Belum ada data</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* ── Member baru chart ── */}
                <div className="rounded-2xl border bg-card p-5 shadow-sm">
                    <SectionHeader icon={Users} title="Pertumbuhan Member Baru (6 Bulan)" />
                    <div className="mt-4 h-44">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={memberChart ?? []} margin={{ top: 2, right: 4, left: 0, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                                <XAxis dataKey="month" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                                <YAxis tick={{ fontSize: 10 }} tickLine={false} axisLine={false} width={24} allowDecimals={false} />
                                <Tooltip content={<ChartTooltip />} cursor={{ fill: 'hsl(var(--muted))' }} />
                                <Bar dataKey="new_members" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Member Baru" maxBarSize={36} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* ── Bottom: Transaksi + Member Terbaru ── */}
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">

                    {/* Transaksi terbaru */}
                    <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
                        <div className="flex items-center justify-between border-b px-5 py-3.5">
                            <SectionHeader icon={CreditCard} title="Transaksi Terbaru" />
                            <Link href="/admin/payments" className="flex items-center gap-1 text-xs text-orange-500 hover:text-orange-600 transition-colors">
                                Lihat semua <ArrowRight className="h-3 w-3" />
                            </Link>
                        </div>
                        <div className="divide-y divide-border/50">
                            {recentTransactions?.length > 0 ? recentTransactions.map((tx: any) => (
                                <div key={tx.id} className="flex items-center justify-between px-5 py-3 hover:bg-muted/30 transition-colors">
                                    <div className="flex items-center gap-3 min-w-0">
                                        {/* Avatar initial */}
                                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-orange-100 text-xs font-bold text-orange-700">
                                            {(tx.member_name ?? 'U').charAt(0).toUpperCase()}
                                        </div>
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-medium leading-tight">{tx.member_name}</p>
                                            <p className="font-mono text-[10px] text-muted-foreground">{tx.code}</p>
                                        </div>
                                    </div>
                                    <div className="ml-3 shrink-0 text-right">
                                        <p className="text-sm font-bold tabular-nums text-foreground">{tx.amount_formatted}</p>
                                        <p className="text-[10px] text-muted-foreground">{tx.date}</p>
                                    </div>
                                </div>
                            )) : (
                                <div className="flex flex-col items-center justify-center py-10 text-sm text-muted-foreground gap-2">
                                    <CreditCard className="h-7 w-7 opacity-20" />
                                    Belum ada transaksi
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Member terbaru */}
                    <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
                        <div className="flex items-center justify-between border-b px-5 py-3.5">
                            <SectionHeader icon={Users} title="Member Terbaru" />
                            <Link href="/members" className="flex items-center gap-1 text-xs text-orange-500 hover:text-orange-600 transition-colors">
                                Lihat semua <ArrowRight className="h-3 w-3" />
                            </Link>
                        </div>
                        <div className="divide-y divide-border/50">
                            {recentMembers?.length > 0 ? recentMembers.map((m: any) => (
                                <div key={m.id} className="flex items-center gap-3 px-5 py-3 hover:bg-muted/30 transition-colors">
                                    {/* Avatar initial */}
                                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-blue-600 ring-1 ring-blue-100">
                                        {(m.name ?? 'U').charAt(0).toUpperCase()}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-medium leading-tight">{m.name}</p>
                                        <div className="mt-0.5 flex items-center gap-1.5">
                                            <span className="font-mono text-[10px] text-muted-foreground">{m.code}</span>
                                            {m.plan && (
                                                <>
                                                    <span className="text-muted-foreground/30">·</span>
                                                    <span className="text-[10px] text-muted-foreground truncate">{m.plan}</span>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                    <div className="shrink-0 text-right">
                                        <StatusPill status={m.status} />
                                        {m.expiry && (
                                            <p className="mt-0.5 text-[10px] text-muted-foreground">Exp: {m.expiry}</p>
                                        )}
                                    </div>
                                </div>
                            )) : (
                                <div className="flex flex-col items-center justify-center py-10 text-sm text-muted-foreground gap-2">
                                    <Users className="h-7 w-7 opacity-20" />
                                    Belum ada member
                                </div>
                            )}
                        </div>
                    </div>
                </div>

            </div>
        </AppLayout>
    );
}
