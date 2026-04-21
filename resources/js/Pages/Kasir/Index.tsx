// resources/js/pages/Kasir/Index.tsx
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
    RefreshCw,
    Scan,
    TrendingUp,
    UserPlus,
    Users,
    Wallet,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { route } from 'ziggy-js';

// Import tab components
import DailyVisitorTab from '@/components/kasir/DailyVisitorTab';
import PendingMemberTab from '@/components/kasir/PendingMemberTab';
import RegisterMemberTab from '@/components/kasir/RegisterMemberTab';
import RenewMemberTab from '@/components/kasir/RenewMemberTab';
import ScanMemberTab from '@/components/kasir/ScanMemberTab';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: dashboard() },
    { title: 'Kasir System', href: '/kasir' },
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
    today_renewals?: number;
    generated_at?: string;
}

const POLL_INTERVAL_MS = 30_000; // 30 detik

export default function KasirIndex() {
    const [activeTab, setActiveTab] = useState('scan');
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [isStatsLoaded, setIsStatsLoaded] = useState(false); // skeleton flag
    const [lastUpdated, setLastUpdated] = useState<string>('');
    const [countdown, setCountdown] = useState(30);
    const [showShiftSummary, setShowShiftSummary] = useState(false);
    // Prefill kartu dari Scan → Renewal
    const [prefillRenewalCard, setPrefillRenewalCard] = useState<string>('');
    const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);

    const { props } = usePage<{
        stats: Stats;
        dailyPlans: any[];
        todayVisitors: any[];
        summary: any;
        todayMemberCheckins: any[];
        membership_plans: any[];
        activeTab?: string;

        // Flash messages
        success?: string;
        error?: string;
        receipt_number?: string;
        visitor_name?: string;
        price_formatted?: string;
        visitor_type?: string;
        amount?: number;

        // Scan member props
        scan_success?: string;
        scan_error?: string;
        scan_warning?: string;
        checkin_count_today?: number;
        member_info?: any;
        checkin_info?: any;
    }>();

    const {
        stats: initialStats = {
            today_member_checkins: 0,
            today_daily_visitors: 0,
            today_revenue: 0,
            expired_members: 0,
            pending_members: 0,
        },
        dailyPlans = [],
        todayVisitors = [],
        summary = {},
        todayMemberCheckins = [],
        membership_plans = [],

        // Flash messages
        success = '',
        error = '',
        receipt_number = '',
        visitor_name = '',
        price_formatted = '',
        visitor_type = '',
        amount = 0,

        // Scan member props
        scan_success = '',
        scan_error = '',
        scan_warning = '',
        checkin_count_today = 0,
        member_info = null,
        checkin_info = null,
    } = props;

    useEffect(() => {
        if (props.activeTab) setActiveTab(props.activeTab);
    }, []);

    const [stats, setStats] = useState<Stats>(initialStats);

    const formatRupiah = (n: number) =>
        'Rp ' + n.toLocaleString('id-ID');

    const fetchStats = async (showSpinner = false) => {
        if (showSpinner) setIsRefreshing(true);
        try {
            const res = await axios.get(route('kasir.stats'), {
                headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
            });
            if (res.data) {
                setStats(res.data);
                setLastUpdated(res.data.generated_at ?? new Date().toLocaleTimeString('id-ID'));
                setIsStatsLoaded(true);
            }
        } catch (_) {
            setIsStatsLoaded(true); // tetap tampilkan angka walau gagal
        } finally {
            if (showSpinner) setIsRefreshing(false);
        }
    };

    useEffect(() => {
        fetchStats();
        pollRef.current = setInterval(() => {
            fetchStats();
            setCountdown(30);
        }, POLL_INTERVAL_MS);
        // Countdown timer
        countdownRef.current = setInterval(() => {
            setCountdown((c) => (c <= 1 ? 30 : c - 1));
        }, 1000);
        return () => {
            if (pollRef.current) clearInterval(pollRef.current);
            if (countdownRef.current) clearInterval(countdownRef.current);
        };
    }, []);

    // Keyboard shortcuts: Alt+1/2/3/4/5 untuk switch tab
    useEffect(() => {
        const tabIds = ['scan', 'register', 'daily', 'renew', 'pending'];
        const handleKey = (e: KeyboardEvent) => {
            if (e.altKey && ['1','2','3','4','5'].includes(e.key)) {
                e.preventDefault();
                setActiveTab(tabIds[parseInt(e.key) - 1]);
            }
        };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, []);

    const tabs = [
        {
            id: 'scan',
            label: 'Scan Member',
            icon: Scan,
            component: ScanMemberTab,
        },
        {
            id: 'register',
            label: 'Daftar Member',
            icon: UserPlus,
            component: RegisterMemberTab,
        },
        {
            id: 'daily',
            label: 'Daily Visitor',
            icon: Users,
            component: DailyVisitorTab,
        },
        {
            id: 'renew',
            label: 'Renewal',
            icon: CreditCard,
            component: RenewMemberTab,
        },
        {
            id: 'pending',
            label: 'Pending',
            icon: AlertTriangle,
            component: PendingMemberTab,
        },
    ];

    const statCards = [
        {
            id: 'checkins',
            label: 'Member Check-ins',
            display: String(stats.today_member_checkins),
            icon: Activity,
            sub: 'Hari ini',
            color: 'text-blue-500',
            bg: 'bg-blue-50 dark:bg-blue-950/30',
            highlight: false,
            tabTarget: 'scan',
            tooltip: 'Lihat tab Scan Member',
        },
        {
            id: 'visitors',
            label: 'Daily Visitors',
            display: String(stats.today_daily_visitors),
            icon: Users,
            sub: 'Hari ini',
            color: 'text-green-500',
            bg: 'bg-green-50 dark:bg-green-950/30',
            highlight: false,
            tabTarget: 'daily',
            tooltip: 'Lihat tab Daily Visitor',
        },
        {
            id: 'revenue',
            label: 'Revenue Hari Ini',
            display: formatRupiah(stats.today_revenue ?? 0),
            icon: Wallet,
            sub: (() => {
                const parts: string[] = [];
                if ((stats.daily_visitor_revenue ?? 0) > 0)
                    parts.push(`Visitor: ${formatRupiah(stats.daily_visitor_revenue!)}`);
                if ((stats.renewal_revenue ?? 0) > 0)
                    parts.push(`Renewal: ${formatRupiah(stats.renewal_revenue!)}`);
                if ((stats.registration_revenue ?? 0) > 0)
                    parts.push(`Reg: ${formatRupiah(stats.registration_revenue!)}`);
                return parts.length > 0 ? parts.join(' · ') : 'Semua transaksi';
            })(),
            color: 'text-yellow-600',
            bg: 'bg-yellow-50 dark:bg-yellow-950/30',
            highlight: false,
            tabTarget: null,
            tooltip: '',
        },
        {
            id: 'expired',
            label: 'Member Expired',
            display: String(stats.expired_members),
            icon: (stats.expired_members ?? 0) > 0 ? AlertTriangle : Calendar,
            sub: (stats.expired_members ?? 0) > 0 ? 'Klik untuk renewal →' : 'Semua aktif ✓',
            color: (stats.expired_members ?? 0) > 0 ? 'text-red-500' : 'text-gray-400',
            bg: (stats.expired_members ?? 0) > 0
                ? 'bg-red-50 dark:bg-red-950/30'
                : 'bg-gray-50 dark:bg-gray-900/30',
            highlight: (stats.expired_members ?? 0) > 0,
            tabTarget: 'renew',
            tooltip: 'Buka tab Renewal',
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Kasir System" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            Kasir System
                        </h1>
                        <p className="text-muted-foreground">
                            Bandy Gym · Operasi front desk kasir &amp; checkout
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        {lastUpdated && (
                            <div className="text-right">
                                <span className="block text-xs text-muted-foreground">
                                    Diperbarui {lastUpdated}
                                </span>
                                <span className="block text-xs text-muted-foreground">
                                    🔄 Refresh dalam{' '}
                                    <span className={countdown <= 5 ? 'font-semibold text-amber-500' : ''}>
                                        {countdown}d
                                    </span>
                                </span>
                            </div>
                        )}
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setShowShiftSummary(true)}
                            className="gap-2"
                        >
                            <Activity className="h-4 w-4" />
                            Ringkasan Shift
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => fetchStats(true)}
                            disabled={isRefreshing}
                            className="gap-2"
                        >
                            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                            Refresh
                        </Button>
                    </div>
                </div>

                {/* Stats Cards — skeleton saat pertama load, klik untuk navigasi ke tab terkait */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    {statCards.map((card) => (
                        <Card
                            key={card.id}
                            title={card.tooltip}
                            onClick={() => card.tabTarget && setActiveTab(card.tabTarget)}
                            className={`transition-all duration-200 ${
                                card.tabTarget ? 'cursor-pointer hover:shadow-md hover:ring-1 hover:ring-primary/40' : ''
                            } ${card.highlight ? 'ring-1 ring-red-300' : ''}`}
                        >
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">{card.label}</CardTitle>
                                <div className={`rounded-full p-1.5 ${card.bg}`}>
                                    <card.icon className={`h-4 w-4 ${card.color}`} />
                                </div>
                            </CardHeader>
                            <CardContent>
                                {!isStatsLoaded ? (
                                    // Skeleton placeholder
                                    <>
                                        <div className="h-8 w-20 animate-pulse rounded-md bg-muted" />
                                        <div className="mt-2 h-3 w-28 animate-pulse rounded bg-muted" />
                                    </>
                                ) : (
                                    <>
                                        <div className={`truncate text-2xl font-bold ${card.highlight ? 'text-red-600' : ''}`}>
                                            {card.display}
                                        </div>
                                        <p className="mt-1 truncate text-xs text-muted-foreground">{card.sub}</p>
                                        {card.id === 'revenue' && (stats.today_renewals ?? 0) > 0 && (
                                            <p className="mt-0.5 text-xs text-muted-foreground">
                                                <TrendingUp className="mr-1 inline h-3 w-3 text-green-500" />
                                                {stats.today_renewals} renewal selesai
                                            </p>
                                        )}
                                    </>
                                )}
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {/* Main Kasir Interface */}
                <Card>
                    <CardHeader>
                        <CardTitle>Operasi Front Desk</CardTitle>
                        <CardDescription>
                            Pilih aksi yang sesuai untuk pelanggan
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="p-0">
                        <Tabs
                            value={activeTab}
                            onValueChange={setActiveTab}
                            className="w-full"
                        >
                            <TabsList className="grid w-full grid-cols-5 rounded-none rounded-t-lg border-b bg-muted/50 p-1">
                                {tabs.map((tab, idx) => {
                                    const badge =
                                        tab.id === 'scan'    ? stats.today_member_checkins :
                                        tab.id === 'daily'   ? stats.today_daily_visitors :
                                        tab.id === 'renew'   ? (stats.expired_members ?? 0) :
                                        tab.id === 'pending' ? (stats.pending_members ?? 0) :
                                        null;
                                    const isExpiredBadge = tab.id === 'renew' && (stats.expired_members ?? 0) > 0;
                                    const isPendingBadge = tab.id === 'pending' && (stats.pending_members ?? 0) > 0;
                                    const isActive = activeTab === tab.id;
                                    return (
                                        <TabsTrigger
                                            key={tab.id}
                                            value={tab.id}
                                            title={`Alt+${idx + 1}`}
                                            className={`relative flex items-center gap-1.5 rounded-md py-2.5 transition-all duration-200 ${
                                                isActive
                                                    ? 'font-semibold shadow-sm'
                                                    : 'text-muted-foreground hover:text-foreground'
                                            }`}
                                            style={isActive ? {
                                                backgroundColor: '#d3d622',
                                                color: '#1a1a00',
                                            } : {}}
                                        >
                                            <tab.icon className={`h-4 w-4 ${isActive ? 'opacity-100' : 'opacity-60'}`} />
                                            <span className="hidden sm:inline">{tab.label}</span>
                                            {badge != null && badge > 0 && (
                                                <span className={`ml-0.5 rounded-full px-1.5 py-0.5 text-xs font-bold leading-none ${
                                                    isPendingBadge
                                                        ? 'animate-pulse bg-yellow-500 text-black'
                                                        : isExpiredBadge
                                                          ? 'animate-pulse bg-red-500 text-white'
                                                          : isActive
                                                            ? 'bg-black/20 text-black'
                                                            : 'bg-primary/20 text-primary'
                                                }`}>
                                                    {badge}
                                                </span>
                                            )}
                                        </TabsTrigger>
                                    );
                                })}
                            </TabsList>

                            <div className="p-6">
                                {activeTab === 'scan' && (
                                    <ScanMemberTab
                                        todayMemberCheckins={
                                            todayMemberCheckins
                                        }
                                        scan_success={scan_success}
                                        scan_error={scan_error}
                                        scan_warning={scan_warning}
                                        checkin_count_today={
                                            checkin_count_today
                                        }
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
                                        flash={{
                                            success,
                                            error,
                                            receipt_number,
                                            visitor_name,
                                            price_formatted,
                                            visitor_type,
                                            amount,
                                        }}
                                    />
                                )}

                                {activeTab === 'register' && (
                                    <RegisterMemberTab />
                                )}

                                {activeTab === 'renew' && (
                                    <RenewMemberTab prefillCardNumber={prefillRenewalCard} onPrefillConsumed={() => setPrefillRenewalCard('')} />
                                )}

                                {activeTab === 'pending' && (
                                    <PendingMemberTab />
                                )}
                            </div>
                        </Tabs>
                    </CardContent>
                </Card>

                {/* Footer Bar */}
                <Card>
                    <CardContent className="p-3">
                        <div className="flex items-center justify-between text-sm">
                            <div className="flex items-center gap-4">
                                <span className="flex items-center gap-1.5">
                                    <span className="h-2 w-2 animate-pulse rounded-full bg-green-500" />
                                    <span className="text-xs text-muted-foreground">Live</span>
                                </span>
                                <span className="text-xs text-muted-foreground">
                                    {new Date().toLocaleDateString('id-ID', {
                                        weekday: 'long',
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric',
                                    })}
                                </span>
                                <span className="hidden text-xs text-muted-foreground sm:inline">
                                    Alt+1/2/3/4 untuk pindah tab
                                </span>
                            </div>
                            <Button variant="outline" size="sm"
                                onClick={() => (window.location.href = '/reports')}>
                                Laporan Harian
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {/* ====== SHIFT SUMMARY MODAL ====== */}
                {showShiftSummary && (
                    <div
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
                        onClick={() => setShowShiftSummary(false)}
                    >
                        <div
                            className="w-full max-w-md rounded-2xl border bg-background p-6 shadow-2xl"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="mb-5 flex items-center justify-between">
                                <h2 className="text-xl font-bold">📊 Ringkasan Shift</h2>
                                <button
                                    onClick={() => setShowShiftSummary(false)}
                                    className="rounded-lg p-1 text-gray-400 hover:text-gray-600"
                                >
                                    ✕
                                </button>
                            </div>
                            <div className="mb-4 text-sm text-muted-foreground">
                                {new Date().toLocaleDateString('id-ID', {
                                    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
                                })}
                            </div>
                            <div className="space-y-3">
                                {[
                                    { label: 'Member Check-in', value: stats.today_member_checkins, icon: '🔍', color: 'text-blue-600' },
                                    { label: 'Daily Visitor Masuk', value: stats.today_daily_visitors, icon: '👥', color: 'text-green-600' },
                                    { label: 'Renewal Selesai', value: stats.today_renewals ?? 0, icon: '🔄', color: 'text-purple-600' },
                                    { label: 'Member Perlu Renewal', value: stats.expired_members, icon: '⚠️', color: 'text-red-600' },
                                ].map((item) => (
                                    <div key={item.label} className="flex items-center justify-between rounded-lg bg-muted/50 px-4 py-3">
                                        <span className="flex items-center gap-2 text-sm">
                                            {item.icon} {item.label}
                                        </span>
                                        <span className={`text-lg font-bold ${item.color}`}>{item.value}</span>
                                    </div>
                                ))}
                                <div className="flex items-center justify-between rounded-xl border-2 px-4 py-3" style={{ borderColor: '#d3d622' }}>
                                    <span className="flex items-center gap-2 font-semibold">
                                        💰 Total Revenue
                                    </span>
                                    <span className="text-xl font-bold" style={{ color: '#d3d622' }}>
                                        {formatRupiah(stats.today_revenue ?? 0)}
                                    </span>
                                </div>
                            </div>
                            <div className="mt-5 grid grid-cols-2 gap-3">
                                <Button variant="outline" onClick={() => setShowShiftSummary(false)}>
                                    Tutup
                                </Button>
                                <Button
                                    style={{ backgroundColor: '#d3d622', color: 'black' }}
                                    onClick={() => window.print()}
                                >
                                    🖨️ Cetak
                                </Button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
