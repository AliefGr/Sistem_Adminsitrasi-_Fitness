// resources/js/Pages/Reports/Revenue.tsx
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { Head, router } from '@inertiajs/react';
import {
    Ban,
    BarChart2,
    CheckCircle,
    Clock,
    CreditCard,
    Download,
    FileText,
    Filter,
    Printer,
    RefreshCw,
    TrendingDown,
    TrendingUp,
    Users,
    X,
    XCircle,
} from 'lucide-react';
import { useState } from 'react';
import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Legend,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import { route } from 'ziggy-js';

// ── Konstanta ─────────────────────────────────────────────────────
const ORANGE_PALETTE = ['#f97316', '#fb923c', '#fdba74', '#fde68a', '#fed7aa'];

const STATUS_CONFIG: Record<string, { label: string; icon: any; pill: string }> = {
    completed: { label: 'Completed', icon: CheckCircle, pill: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200' },
    pending: { label: 'Pending', icon: Clock, pill: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200' },
    failed: { label: 'Failed', icon: XCircle, pill: 'bg-red-50 text-red-700 ring-1 ring-red-200' },
    cancelled: { label: 'Cancelled', icon: Ban, pill: 'bg-gray-100 text-gray-600 ring-1 ring-gray-200' },
};

const TYPE_LABELS: Record<string, string> = {
    member_registration: 'Registrasi',
    member_renewal: 'Perpanjangan',
    daily_visitor: 'Kunjungan Harian',
};

// ── Sub-komponen ──────────────────────────────────────────────────
function StatusPill({ status }: { status: string }) {
    const cfg = STATUS_CONFIG[status];
    const pill = cfg?.pill ?? 'bg-gray-100 text-gray-600 ring-1 ring-gray-200';
    const Icon = cfg?.icon ?? null;
    return (
        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${pill}`}>
            {Icon && <Icon className="h-3 w-3" />}
            {cfg?.label ?? status}
        </span>
    );
}

function StatCard({ label, value, sub, icon: Icon, iconBg = 'bg-orange-50', iconColor = 'text-orange-500', accent = '#f97316', trend }: {
    label: string; value: string | number; sub?: string;
    icon?: any; iconBg?: string; iconColor?: string; accent?: string;
    trend?: { value: number; positive?: boolean };
}) {
    return (
        <div className="relative flex flex-col gap-3 overflow-hidden rounded-2xl border bg-card p-5 shadow-sm">
            <div className="absolute inset-x-0 top-0 h-0.5 rounded-t-2xl" style={{ backgroundColor: accent }} />
            <div className="flex items-start justify-between">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
                {Icon && (
                    <span className={`flex h-8 w-8 items-center justify-center rounded-lg ring-1 ${iconBg}`} style={{ ringColor: accent + '30' }}>
                        <Icon className={`h-4 w-4 ${iconColor}`} />
                    </span>
                )}
            </div>
            <div>
                <p className="text-2xl font-bold tabular-nums leading-none">{value}</p>
                {sub && <p className="mt-1 text-xs text-muted-foreground">{sub}</p>}
            </div>
            {trend !== undefined && (
                <div className={`flex items-center gap-1 text-xs font-medium ${trend.value >= 0 ? 'text-emerald-600' : 'text-red-500'
                    }`}>
                    {trend.value >= 0
                        ? <TrendingUp className="h-3 w-3" />
                        : <TrendingDown className="h-3 w-3" />
                    }
                    {trend.value >= 0 ? '+' : ''}{trend.value}% dari periode sebelumnya
                </div>
            )}
        </div>
    );
}

// ── Tooltip kustom untuk chart ────────────────────────────────────
function CustomTooltip({ active, payload, label }: any) {
    if (!active || !payload?.length) return null;
    return (
        <div className="rounded-xl border bg-card px-3 py-2 shadow-lg text-xs">
            <p className="font-semibold mb-1">{label}</p>
            {payload.map((p: any, i: number) => (
                <p key={i} style={{ color: p.color }}>
                    {p.name}: {typeof p.value === 'number'
                        ? 'Rp ' + p.value.toLocaleString('id-ID')
                        : p.value}
                </p>
            ))}
        </div>
    );
}

// ── Halaman Utama ─────────────────────────────────────────────────
export default function RevenueReport({ stats, chartData, transactions, filters, presets }: any) {
    const [dateRange, setDateRange] = useState({ start: filters.start_date, end: filters.end_date });
    const [type, setType] = useState(filters.type || 'all');
    const [payMethod, setPayMethod] = useState(filters.payment_method || 'all');
    const [status, setStatus] = useState(filters.status || 'all');
    const [showFilter, setShowFilter] = useState(false);

    const formatCurrency = (v: number) =>
        new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(v);

    const buildParams = () => ({
        start_date: dateRange.start,
        end_date: dateRange.end,
        type: type !== 'all' ? type : '',
        payment_method: payMethod !== 'all' ? payMethod : '',
        status: status !== 'all' ? status : '',
    });

    const applyFilter = (overrides?: Record<string, any>) => {
        router.get('/reports/revenue', { ...buildParams(), ...overrides },
            { preserveState: true, preserveScroll: true });
    };

    // Preset: langsung fetch tanpa klik Apply lagi
    const setPreset = (days: number) => {
        const end = new Date();
        const start = new Date();
        start.setDate(start.getDate() - days + 1);
        const s = start.toISOString().split('T')[0];
        const e = end.toISOString().split('T')[0];
        setDateRange({ start: s, end: e });
        router.get('/reports/revenue', { ...buildParams(), start_date: s, end_date: e },
            { preserveState: true, preserveScroll: true });
    };

    const resetFilter = () => {
        const end = new Date();
        const start = new Date();
        start.setDate(start.getDate() - 29);
        setDateRange({ start: start.toISOString().split('T')[0], end: end.toISOString().split('T')[0] });
        setType('all'); setPayMethod('all'); setStatus('all');
        router.get('/reports/revenue', {}, { preserveState: true });
    };

    const exportExcel = () => window.open(route('reports.export.excel', buildParams()), '_blank');
    const exportPDF = () => window.open(route('reports.export.pdf', buildParams()), '_blank');

    // % kalkulasi yang benar
    const pctOf = (part: number) =>
        stats.total_revenue > 0 ? ((part / stats.total_revenue) * 100).toFixed(1) : '0.0';

    const hasFilter = type !== 'all' || payMethod !== 'all' || status !== 'all';

    // Hitung label periode untuk info di stat cards
    const periodLabel = (() => {
        const s = new Date(dateRange.start);
        const e = new Date(dateRange.end);
        const days = Math.round((e.getTime() - s.getTime()) / 86_400_000) + 1;
        const fmt = (d: Date) => d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
        if (days === 1) return `Hari ini · ${fmt(s)}`;
        if (days === 7) return `7 hari · ${fmt(s)} – ${fmt(e)}`;
        if (days === 30) return `30 hari · ${fmt(s)} – ${fmt(e)}`;
        if (days === 90) return `3 bulan · ${fmt(s)} – ${fmt(e)}`;
        if (days === 365) return `1 tahun · ${fmt(s)} – ${fmt(e)}`;
        return `${days} hari · ${fmt(s)} – ${fmt(e)}`;
    })();

    return (
        <AppLayout>
            <Head title="Laporan Pendapatan" />

            <div className="flex flex-col gap-6 p-5">

                {/* ── Header ────────────────────────────────────── */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                        <h1 className="flex items-center gap-2 text-xl font-semibold">
                            <BarChart2 className="h-5 w-5 text-muted-foreground" />
                            Laporan Pendapatan
                        </h1>
                        <p className="mt-0.5 text-sm text-muted-foreground">
                            {dateRange.start} s/d {dateRange.end}
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Button variant="outline" size="sm" onClick={exportExcel} className="gap-1.5">
                            <Download className="h-3.5 w-3.5" />Excel
                        </Button>
                        <Button variant="outline" size="sm" onClick={exportPDF} className="gap-1.5">
                            <FileText className="h-3.5 w-3.5" />PDF
                        </Button>
                        {/* <Button variant="outline" size="sm" onClick={() => window.print()} className="gap-1.5">
                            <Printer className="h-3.5 w-3.5" />Print
                        </Button> */}
                        <Button variant="outline" size="sm" onClick={() => router.reload()} className="gap-1.5">
                            <RefreshCw className="h-3.5 w-3.5" />Refresh
                        </Button>
                    </div>
                </div>

                {/* ── Preset + Filter Bar ───────────────────────── */}
                <div className="flex flex-col gap-3">
                    {/* Preset chips */}
                    <div className="flex flex-wrap items-center gap-2">
                        {presets.map((p: any) => (
                            <button
                                key={p.days}
                                onClick={() => setPreset(p.days)}
                                className="rounded-full border px-3 py-1 text-xs font-medium transition-colors hover:bg-muted hover:text-foreground"
                            >
                                {p.label}
                            </button>
                        ))}
                        <div className="ml-auto flex gap-2">
                            <Button
                                variant={hasFilter ? 'default' : 'outline'}
                                size="sm"
                                className="gap-2"
                                onClick={() => setShowFilter(v => !v)}
                            >
                                <Filter className="h-3.5 w-3.5" />
                                Filter
                                {hasFilter && <span className="flex h-4 w-4 items-center justify-center rounded-full bg-orange-100 text-[10px] font-bold text-orange-700">!</span>}
                            </Button>
                        </div>
                    </div>

                    {/* Panel filter (collapsible) */}
                    {showFilter && (
                        <div className="rounded-xl border bg-muted/30 p-4">
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                                {/* Dari Tanggal */}
                                <div className="flex flex-col gap-1">
                                    <label className="text-xs font-medium text-muted-foreground">Dari Tanggal</label>
                                    <input
                                        type="date"
                                        value={dateRange.start}
                                        onChange={e => setDateRange(d => ({ ...d, start: e.target.value }))}
                                        className="h-9 rounded-md border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                                    />
                                </div>
                                {/* Sampai */}
                                <div className="flex flex-col gap-1">
                                    <label className="text-xs font-medium text-muted-foreground">Sampai</label>
                                    <input
                                        type="date"
                                        value={dateRange.end}
                                        onChange={e => setDateRange(d => ({ ...d, end: e.target.value }))}
                                        className="h-9 rounded-md border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                                    />
                                </div>
                                {/* Tipe */}
                                <div className="flex flex-col gap-1">
                                    <label className="text-xs font-medium text-muted-foreground">Tipe Transaksi</label>
                                    <select
                                        value={type}
                                        onChange={e => setType(e.target.value)}
                                        className="h-9 rounded-md border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                                    >
                                        <option value="all">Semua Tipe</option>
                                        {Object.entries(TYPE_LABELS).map(([k, v]) => (
                                            <option key={k} value={k}>{v}</option>
                                        ))}
                                    </select>
                                </div>
                                {/* Metode */}
                                <div className="flex flex-col gap-1">
                                    <label className="text-xs font-medium text-muted-foreground">Metode Bayar</label>
                                    <select
                                        value={payMethod}
                                        onChange={e => setPayMethod(e.target.value)}
                                        className="h-9 rounded-md border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                                    >
                                        <option value="all">Semua Metode</option>
                                        <option value="cash">Tunai (Cash)</option>
                                        <option value="midtrans">Online (Midtrans)</option>
                                    </select>
                                </div>
                                {/* Status */}
                                <div className="flex flex-col gap-1">
                                    <label className="text-xs font-medium text-muted-foreground">Status</label>
                                    <select
                                        value={status}
                                        onChange={e => setStatus(e.target.value)}
                                        className="h-9 rounded-md border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                                    >
                                        <option value="all">Semua Status</option>
                                        <option value="completed">Completed</option>
                                        <option value="pending">Pending</option>
                                        <option value="failed">Failed</option>
                                        <option value="cancelled">Cancelled</option>
                                    </select>
                                </div>
                            </div>
                            <div className="mt-3 flex justify-end gap-2">
                                <Button variant="ghost" size="sm" onClick={resetFilter} className="gap-1.5">
                                    <X className="h-3.5 w-3.5" />Reset
                                </Button>
                                <Button size="sm" onClick={() => applyFilter()}>Terapkan</Button>
                            </div>
                        </div>
                    )}
                </div>

                {/* ── Stat Cards ────────────────────────────────── */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                    <StatCard
                        label="Total Pendapatan"
                        value={stats.formatted.total_revenue}
                        sub={`${stats.total_transactions} transaksi · ${periodLabel}`}
                        icon={CreditCard}
                        trend={{ value: stats.growth }}
                    />
                    <StatCard
                        label="Rata-rata Transaksi"
                        value={stats.formatted.average_transaction}
                        sub={periodLabel}
                        icon={BarChart2}
                        iconBg="bg-blue-100"
                        iconColor="text-blue-600"
                    />
                    <StatCard
                        label="Registrasi"
                        value={stats.formatted.registration}
                        sub={`${pctOf(stats.by_type.registration)}% dari total · ${periodLabel}`}
                        icon={Users}
                        iconBg="bg-purple-100"
                        iconColor="text-purple-600"
                    />
                    <StatCard
                        label="Perpanjangan"
                        value={stats.formatted.renewal}
                        sub={`${pctOf(stats.by_type.renewal)}% dari total · ${periodLabel}`}
                        icon={TrendingUp}
                        iconBg="bg-emerald-100"
                        iconColor="text-emerald-600"
                    />
                    <StatCard
                        label="Kunjungan Harian"
                        value={stats.formatted.visitor}
                        sub={`${pctOf(stats.by_type.visitor)}% dari total · ${periodLabel}`}
                        icon={Users}
                        iconBg="bg-sky-100"
                        iconColor="text-sky-600"
                    />
                </div>

                {/* ── Charts ────────────────────────────────────── */}
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">

                    {/* Bar chart tren revenue harian */}
                    <div className="lg:col-span-2 rounded-2xl border bg-card p-5 shadow-sm">
                        <p className="mb-4 text-sm font-semibold">Tren Pendapatan Harian</p>
                        <div className="h-72">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={chartData} margin={{ top: 2, right: 4, left: 0, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" vertical={false} />
                                    <XAxis
                                        dataKey="date"
                                        tick={{ fontSize: 10 }}
                                        tickLine={false}
                                        axisLine={false}
                                        interval="preserveStartEnd"
                                    />
                                    <YAxis
                                        tick={{ fontSize: 10 }}
                                        tickLine={false}
                                        axisLine={false}
                                        tickFormatter={v => v >= 1_000_000 ? `${(v / 1_000_000).toFixed(0)}jt` : `${(v / 1_000).toFixed(0)}rb`}
                                        width={45}
                                    />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Bar dataKey="revenue" fill="#f97316" radius={[4, 4, 0, 0]} name="Pendapatan" maxBarSize={32} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Pie chart metode bayar */}
                    <div className="rounded-2xl border bg-card p-5 shadow-sm">
                        <p className="mb-4 text-sm font-semibold">Metode Pembayaran</p>
                        {stats.by_payment_method?.length > 0 ? (
                            <div className="h-72">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={stats.by_payment_method}
                                            cx="50%"
                                            cy="45%"
                                            innerRadius={55}
                                            outerRadius={85}
                                            paddingAngle={3}
                                            dataKey="total"
                                            nameKey="method"
                                            label={({ method, percent }) =>
                                                `${method}: ${(percent * 100).toFixed(0)}%`
                                            }
                                            labelLine={false}
                                        >
                                            {stats.by_payment_method.map((_: any, i: number) => (
                                                <Cell key={i} fill={ORANGE_PALETTE[i % ORANGE_PALETTE.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip formatter={(v: any) => formatCurrency(v)} />
                                        <Legend wrapperStyle={{ fontSize: 11 }} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        ) : (
                            <div className="flex h-72 flex-col items-center justify-center text-muted-foreground">
                                <CreditCard className="mb-2 h-10 w-10 opacity-20" />
                                <p className="text-sm">Belum ada data</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* ── Tabel Transaksi ───────────────────────────── */}
                <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
                    <div className="flex items-center justify-between border-b px-5 py-3">
                        <p className="text-sm font-medium">
                            Detail Transaksi
                            <span className="ml-2 text-xs text-muted-foreground font-normal">
                                ({transactions.total ?? transactions.data?.length ?? 0} data)
                            </span>
                        </p>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b bg-muted/40">
                                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Tanggal</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Invoice</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Member</th>
                                    <th className="hidden px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground md:table-cell">Tipe</th>
                                    <th className="hidden px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground sm:table-cell">Metode</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Status</th>
                                    <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-muted-foreground">Jumlah</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border/50">
                                {transactions.data?.length > 0 ? (
                                    transactions.data.map((tx: any) => (
                                        <tr key={tx.id} className="hover:bg-muted/30 transition-colors">
                                            <td className="px-5 py-3.5 text-xs text-muted-foreground whitespace-nowrap">{tx.date}</td>
                                            <td className="px-4 py-3.5">
                                                <span className="font-mono text-xs text-muted-foreground">{tx.invoice}</span>
                                            </td>
                                            <td className="px-4 py-3.5 font-medium">{tx.customer}</td>
                                            <td className="hidden px-4 py-3.5 text-xs text-muted-foreground md:table-cell">
                                                {TYPE_LABELS[tx.type_raw ?? ''] ?? tx.type}
                                            </td>
                                            <td className="hidden px-4 py-3.5 text-sm sm:table-cell">
                                                {tx.payment_method}
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <StatusPill status={tx.status} />
                                            </td>
                                            <td className="px-4 py-3.5 text-right font-semibold tabular-nums whitespace-nowrap">
                                                {tx.amount_formatted}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={7} className="py-20 text-center">
                                            <CreditCard className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" />
                                            <p className="text-sm text-muted-foreground">Tidak ada transaksi ditemukan</p>
                                            <button onClick={resetFilter} className="mt-2 text-xs text-primary hover:underline">
                                                Reset filter
                                            </button>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {transactions.links?.length > 3 && (
                        <div className="flex items-center justify-between border-t px-5 py-3">
                            <p className="text-xs text-muted-foreground">
                                Halaman {transactions.current_page} dari {transactions.last_page}
                            </p>
                            <div className="flex gap-1">
                                {transactions.links.map((link: any, i: number) => (
                                    <Button
                                        key={i}
                                        variant={link.active ? 'default' : 'ghost'}
                                        size="sm"
                                        className="h-7 min-w-7 px-2 text-xs"
                                        onClick={() => link.url && router.get(link.url)}
                                        disabled={!link.url}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
