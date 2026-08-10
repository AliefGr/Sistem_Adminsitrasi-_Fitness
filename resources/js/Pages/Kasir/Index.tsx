// resources/js/pages/Kasir/Index.tsx
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import { type BreadcrumbItem } from '@/types';
import { Head, usePage } from '@inertiajs/react';
import axios from 'axios';
import {
    Activity,
    AlertTriangle,
    Calendar,
    CreditCard,
    FileBarChart,
    RefreshCw,
    Scan,
    TrendingUp,
    UserPlus,
    Users,
    Wallet,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { route } from 'ziggy-js';

import DailyVisitorTab from '@/components/kasir/DailyVisitorTab';
import PendingMemberTab from '@/components/kasir/PendingMemberTab';
import RegisterMemberTab from '@/components/kasir/RegisterMemberTab';
import RenewMemberTab from '@/components/kasir/RenewMemberTab';
import ScanMemberTab from '@/components/kasir/ScanMemberTab';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: dashboard() },
    { title: 'Kasir', href: '/kasir' },
];

interface Stats {
    today_member_checkins: number;
    today_daily_visitors: number;
    today_revenue: number;
    today_revenue_formatted?: string;
    daily_visitor_revenue?: number;
    renewal_revenue?: number;
    registration_revenue?: number;
    expired_members: number;
    pending_members: number;
    pending_transactions?: number;
    today_renewals?: number;
    generated_at?: string;
}

const POLL_MS = 30_000;

export default function KasirIndex() {
    const [activeTab, setActiveTab]           = useState('scan');
    const [isRefreshing, setIsRefreshing]     = useState(false);
    const [isStatsLoaded, setIsStatsLoaded]   = useState(false);
    const [lastUpdated, setLastUpdated]       = useState('');
    const [countdown, setCountdown]           = useState(30);
    const [showShiftModal, setShowShiftModal] = useState(false);
    const [prefillRenewalCard, setPrefillRenewalCard] = useState('');
    const pollRef      = useRef<ReturnType<typeof setInterval> | null>(null);
    const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);

    const { props } = usePage<{
        stats: Stats; dailyPlans: any[]; todayVisitors: any[]; summary: any;
        todayMemberCheckins: any[]; membership_plans: any[]; activeTab?: string;
        success?: string; error?: string; receipt_number?: string;
        visitor_name?: string; price_formatted?: string; visitor_type?: string; amount?: number;
        scan_success?: string; scan_error?: string; scan_warning?: string;
        checkin_count_today?: number; member_info?: any; checkin_info?: any;
    }>();

    const {
        stats: initialStats = { today_member_checkins: 0, today_daily_visitors: 0, today_revenue: 0, expired_members: 0, pending_members: 0 },
        dailyPlans = [], todayVisitors = [], summary = {}, todayMemberCheckins = [], membership_plans = [],
        success = '', error = '', receipt_number = '', visitor_name = '', price_formatted = '', visitor_type = '', amount = 0,
        scan_success = '', scan_error = '', scan_warning = '', checkin_count_today = 0, member_info = null, checkin_info = null,
    } = props;

    useEffect(() => { if (props.activeTab) setActiveTab(props.activeTab); }, []);

    const [stats, setStats] = useState<Stats>(initialStats);
    const fmt = (n: number | string) => 'Rp ' + Number(n ?? 0).toLocaleString('id-ID');

    const fetchStats = async (spinner = false) => {
        if (spinner) setIsRefreshing(true);
        try {
            const res = await axios.get(route('kasir.stats'), {
                headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
            });
            if (res.data) {
                setStats(res.data);
                setLastUpdated(res.data.generated_at ?? new Date().toLocaleTimeString('id-ID'));
                setIsStatsLoaded(true);
            }
        } catch (_) { setIsStatsLoaded(true); }
        finally { if (spinner) setIsRefreshing(false); }
    };

    useEffect(() => {
        fetchStats();
        pollRef.current = setInterval(() => { fetchStats(); setCountdown(30); }, POLL_MS);
        countdownRef.current = setInterval(() => setCountdown((c) => (c <= 1 ? 30 : c - 1)), 1000);
        return () => {
            if (pollRef.current) clearInterval(pollRef.current);
            if (countdownRef.current) clearInterval(countdownRef.current);
        };
    }, []);

    useEffect(() => {
        const ids = ['scan', 'register', 'daily', 'renew', 'pending'];
        const handle = (e: KeyboardEvent) => {
            if (e.altKey && ['1','2','3','4','5'].includes(e.key)) {
                e.preventDefault();
                setActiveTab(ids[parseInt(e.key) - 1]);
            }
        };
        window.addEventListener('keydown', handle);
        return () => window.removeEventListener('keydown', handle);
    }, []);

    // ── Tab definitions ───────────────────────────────────────────────
    const tabs = [
        { id: 'scan',     label: 'Scan Member',   icon: Scan },
        { id: 'register', label: 'Daftar Member', icon: UserPlus },
        { id: 'daily',    label: 'Daily Visitor', icon: Users },
        { id: 'renew',    label: 'Renewal',       icon: CreditCard },
        { id: 'pending',  label: 'Pending',       icon: AlertTriangle },
    ];

    // ── Stat card definitions ─────────────────────────────────────────
    const statCards = [
        {
            id: 'checkins', label: 'Member Check-in', icon: Activity,
            display: String(stats.today_member_checkins),
            sub: 'Hari ini',
            accent: '#f97316', tabTarget: 'scan', highlight: false,
        },
        {
            id: 'visitors', label: 'Pengunjung Harian', icon: Users,
            display: String(stats.today_daily_visitors),
            sub: 'Hari ini',
            accent: '#0ea5e9', tabTarget: 'daily', highlight: false,
        },
        {
            id: 'revenue', label: 'Revenue Hari Ini', icon: Wallet,
            display: fmt(stats.today_revenue ?? 0),
            sub: (() => {
                const p: string[] = [];
                if ((stats.daily_visitor_revenue ?? 0) > 0) p.push(`Visitor: ${fmt(stats.daily_visitor_revenue!)}`);
                if ((stats.renewal_revenue ?? 0) > 0) p.push(`Renewal: ${fmt(stats.renewal_revenue!)}`);
                if ((stats.registration_revenue ?? 0) > 0) p.push(`Reg: ${fmt(stats.registration_revenue!)}`);
                return p.length > 0 ? p.join(' · ') : 'Semua transaksi';
            })(),
            accent: '#10b981', tabTarget: null, highlight: false,
        },
        {
            id: 'expired', label: 'Perlu Renewal', icon: (stats.expired_members ?? 0) > 0 ? AlertTriangle : Calendar,
            display: String(stats.expired_members),
            sub: (stats.expired_members ?? 0) > 0 ? 'Klik untuk renewal →' : 'Semua aktif ✓',
            accent: (stats.expired_members ?? 0) > 0 ? '#ef4444' : '#94a3b8',
            tabTarget: 'renew',
            highlight: (stats.expired_members ?? 0) > 0,
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Kasir" />

            <div className="flex h-full flex-1 flex-col gap-4 p-4 md:p-5">

                {/* ── Header ── */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-bold tracking-tight">Kasir</h1>
                        <p className="mt-0.5 text-sm text-muted-foreground">
                            {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        {lastUpdated && (
                            <span className="hidden text-right text-xs text-muted-foreground sm:block">
                                Update {lastUpdated}
                                {' · '}
                                <span className={countdown <= 5 ? 'font-semibold text-amber-500' : ''}>
                                    {countdown}d
                                </span>
                            </span>
                        )}
                        <button
                            onClick={() => setShowShiftModal(true)}
                            className="flex items-center gap-1.5 rounded-xl border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-sm transition-colors hover:bg-muted"
                        >
                            <Activity className="h-3.5 w-3.5" /> Ringkasan Shift
                        </button>
                        <button
                            onClick={() => fetchStats(true)}
                            disabled={isRefreshing}
                            className="flex items-center gap-1.5 rounded-xl border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-sm transition-colors hover:bg-muted disabled:opacity-50"
                        >
                            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                            Refresh
                        </button>
                    </div>
                </div>

                {/* ── Stat Cards ── */}
                <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
                    {statCards.map((card) => (
                        <div
                            key={card.id}
                            onClick={() => card.tabTarget && setActiveTab(card.tabTarget)}
                            className={[
                                'relative flex flex-col gap-3 overflow-hidden rounded-2xl border bg-card p-5 shadow-sm transition-all duration-150',
                                card.tabTarget ? 'cursor-pointer hover:shadow-md' : '',
                                card.highlight ? 'ring-1 ring-red-300' : '',
                            ].join(' ')}
                        >
                            {/* Subtle top accent line */}
                            <div className="absolute inset-x-0 top-0 h-0.5 rounded-t-2xl" style={{ backgroundColor: card.accent }} />

                            <div className="flex items-start justify-between">
                                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{card.label}</p>
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg" style={{ backgroundColor: card.accent + '18' }}>
                                    <card.icon className="h-4 w-4" style={{ color: card.accent }} />
                                </span>
                            </div>

                            {!isStatsLoaded ? (
                                <>
                                    <div className="h-7 w-20 animate-pulse rounded-md bg-muted" />
                                    <div className="h-3 w-32 animate-pulse rounded bg-muted" />
                                </>
                            ) : (
                                <div>
                                    <p className={`text-2xl font-bold tabular-nums leading-none tracking-tight ${card.highlight ? 'text-red-600' : ''}`}>
                                        {card.display}
                                    </p>
                                    <p className="mt-1.5 truncate text-xs text-muted-foreground">{card.sub}</p>
                                    {card.id === 'revenue' && (stats.today_renewals ?? 0) > 0 && (
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            <TrendingUp className="mr-1 inline h-3 w-3 text-emerald-500" />
                                            {stats.today_renewals} renewal selesai
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                {/* ── Main Panel ── */}
                <div className="flex-1 overflow-hidden rounded-2xl border bg-card shadow-sm">
                    {/* Panel header */}
                    <div className="flex items-center justify-between border-b px-5 py-3">
                        <div>
                            <p className="text-sm font-semibold">Operasi Front Desk</p>
                            <p className="text-xs text-muted-foreground">Pilih aksi yang sesuai</p>
                        </div>
                        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                            Live
                        </span>
                    </div>

                    {/* ── Underline-style Tab Nav ── */}
                    <div className="flex w-full border-b bg-card">
                        {tabs.map((tab, idx) => {
                            const badge =
                                tab.id === 'scan'    ? stats.today_member_checkins :
                                tab.id === 'daily'   ? stats.today_daily_visitors  :
                                tab.id === 'renew'   ? (stats.expired_members ?? 0):
                                tab.id === 'pending' ? (stats.pending_transactions ?? stats.pending_members ?? 0):
                                null;
                            const isAlert   = tab.id === 'renew'   && (stats.expired_members ?? 0) > 0;
                            const isPending = tab.id === 'pending'  && (stats.pending_transactions ?? stats.pending_members ?? 0) > 0;
                            const isActive  = activeTab === tab.id;

                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    title={`Alt+${idx + 1}`}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={[
                                        'relative flex flex-1 items-center justify-center gap-1.5 px-3 py-3 text-sm transition-colors duration-150',
                                        'focus:outline-none',
                                        isActive
                                            ? 'text-foreground font-semibold'
                                            : 'font-medium text-muted-foreground hover:text-foreground hover:bg-muted/40',
                                    ].join(' ')}
                                >
                                    <tab.icon className={`h-3.5 w-3.5 shrink-0 ${isActive ? '' : 'opacity-60'}`} />
                                    <span className="hidden sm:inline">{tab.label}</span>

                                    {/* Badge counter */}
                                    {badge != null && badge > 0 && (
                                        <span className={[
                                            'ml-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none',
                                            isPending ? 'bg-amber-100 text-amber-700'  :
                                            isAlert   ? 'bg-red-100 text-red-600'       :
                                                        'bg-muted text-muted-foreground',
                                        ].join(' ')}>
                                            {badge}
                                        </span>
                                    )}

                                    {/* Active underline */}
                                    {isActive && (
                                        <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-orange-500 rounded-full" />
                                    )}
                                </button>
                            );
                        })}
                    </div>

                    {/* ── Tab Content ── */}
                    <div className="p-5">
                        {activeTab === 'scan' && (
                            <ScanMemberTab
                                todayMemberCheckins={todayMemberCheckins}
                                scan_success={scan_success}
                                scan_error={scan_error}
                                scan_warning={scan_warning}
                                checkin_count_today={checkin_count_today}
                                member_info={member_info}
                                checkin_info={checkin_info}
                                onSwitchToRenew={(cardNumber?: string) => {
                                    if (cardNumber) setPrefillRenewalCard(cardNumber);
                                    setActiveTab('renew');
                                }}
                            />
                        )}
                        {activeTab === 'daily' && (
                            <DailyVisitorTab
                                dailyPlans={dailyPlans}
                                todayVisitors={todayVisitors}
                                summary={summary}
                                flash={{ success, error, receipt_number, visitor_name, price_formatted, visitor_type, amount }}
                            />
                        )}
                        {activeTab === 'register' && <RegisterMemberTab />}
                        {activeTab === 'renew' && (
                            <RenewMemberTab
                                prefillCardNumber={prefillRenewalCard}
                                onPrefillConsumed={() => setPrefillRenewalCard('')}
                            />
                        )}
                        {activeTab === 'pending' && <PendingMemberTab />}
                    </div>
                </div>

                {/* ── Footer Bar ── */}
                <div className="flex items-center justify-between rounded-2xl border bg-card px-5 py-2.5">
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span className="hidden sm:inline">Alt+1–5 pindah tab</span>
                        <span className="hidden sm:inline text-muted-foreground/30">·</span>
                        <span>Auto-refresh tiap 30 detik</span>
                    </div>
                    <button
                        onClick={() => (window.location.href = '/reports')}
                        className="flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted"
                    >
                        <FileBarChart className="h-3.5 w-3.5" /> Laporan
                    </button>
                </div>

            </div>

            {/* ── Shift Summary Modal ── */}
            {showShiftModal && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
                    onClick={() => setShowShiftModal(false)}
                >
                    <div
                        className="w-full max-w-sm rounded-2xl border bg-background p-6 shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Modal header */}
                        <div className="mb-4 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50">
                                    <Activity className="h-4 w-4 text-orange-500" />
                                </div>
                                <p className="font-bold">Ringkasan Shift</p>
                            </div>
                            <button
                                onClick={() => setShowShiftModal(false)}
                                className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted"
                            >✕</button>
                        </div>
                        <p className="mb-4 text-xs text-muted-foreground">
                            {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                        </p>

                        <div className="space-y-2">
                            {[
                                { label: 'Member Check-in',      value: stats.today_member_checkins, color: 'text-orange-600' },
                                { label: 'Pengunjung Harian',    value: stats.today_daily_visitors,  color: 'text-sky-600' },
                                { label: 'Renewal Selesai',      value: stats.today_renewals ?? 0,   color: 'text-purple-600' },
                                { label: 'Perlu Renewal',        value: stats.expired_members,        color: 'text-red-600' },
                            ].map((item) => (
                                <div key={item.label} className="flex items-center justify-between rounded-xl bg-muted/50 px-4 py-2.5">
                                    <span className="text-sm text-muted-foreground">{item.label}</span>
                                    <span className={`text-lg font-bold ${item.color}`}>{item.value}</span>
                                </div>
                            ))}

                            {/* Revenue row */}
                            <div className="flex items-center justify-between rounded-xl border border-orange-100 bg-orange-50 px-4 py-3 dark:border-orange-900/30 dark:bg-orange-950/20">
                                <span className="text-sm font-semibold text-orange-700 dark:text-orange-400">Total Revenue</span>
                                <span className="text-lg font-bold text-orange-600 dark:text-orange-400">
                                    {fmt(stats.today_revenue ?? 0)}
                                </span>
                            </div>
                        </div>

                        <div className="mt-5 grid grid-cols-2 gap-3">
                            <button
                                onClick={() => setShowShiftModal(false)}
                                className="rounded-xl border py-2 text-sm font-medium hover:bg-muted"
                            >
                                Tutup
                            </button>
                            <button
                                onClick={() => window.print()}
                                className="rounded-xl bg-orange-500 py-2 text-sm font-semibold text-white hover:bg-orange-600"
                            >
                                🖨️ Cetak
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
