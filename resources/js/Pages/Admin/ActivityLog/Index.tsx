// resources/js/Pages/Admin/ActivityLog/Index.tsx
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router } from '@inertiajs/react';
import { Activity, CheckCircle, Filter, LogIn, LogOut, Pencil, RefreshCw, Search, Shield, Trash2, X } from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Log Aktivitas', href: '/activity-logs' },
];

const ACTION_CFG: Record<string, { label: string; icon: any; pill: string; accent: string }> = {
    create:  { label: 'Tambah',  icon: CheckCircle, pill: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200', accent: '#10b981' },
    update:  { label: 'Update',  icon: Pencil,      pill: 'bg-blue-50 text-blue-700 ring-1 ring-blue-200',          accent: '#3b82f6' },
    delete:  { label: 'Hapus',   icon: Trash2,      pill: 'bg-red-50 text-red-700 ring-1 ring-red-200',             accent: '#ef4444' },
    login:   { label: 'Login',   icon: LogIn,       pill: 'bg-slate-50 text-slate-700 ring-1 ring-slate-200',       accent: '#64748b' },
    logout:  { label: 'Logout',  icon: LogOut,      pill: 'bg-slate-50 text-slate-600 ring-1 ring-slate-200',       accent: '#94a3b8' },
    other:   { label: 'Lainnya', icon: Activity,    pill: 'bg-violet-50 text-violet-700 ring-1 ring-violet-200',    accent: '#8b5cf6' },
};

const ROLE_PILL: Record<string, string> = {
    'super-admin': 'bg-violet-50 text-violet-700 ring-1 ring-violet-200',
    admin:         'bg-blue-50 text-blue-700 ring-1 ring-blue-200',
    kasir:         'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
};

const MODULE_LABEL: Record<string, string> = {
    member: 'Member', kasir: 'Kasir', payment: 'Pembayaran',
    plan: 'Paket', user: 'User', report: 'Laporan',
    auth: 'Autentikasi', system: 'Sistem',
};

export default function ActivityLogIndex({ logs, todayStats, filters, actions, modules }: any) {
    const [search,    setSearch]    = useState(filters.search     || '');
    const [action,    setAction]    = useState(filters.action     || '');
    const [module,    setModule]    = useState(filters.module     || '');
    const [role,      setRole]      = useState(filters.role       || '');
    const [startDate, setStartDate] = useState(filters.start_date || '');
    const [endDate,   setEndDate]   = useState(filters.end_date   || '');
    const [showFilt,  setShowFilt]  = useState(false);

    const applyFilter = () => router.get('/activity-logs', {
        search: search || undefined, action: action || undefined,
        module: module || undefined, role: role || undefined,
        start_date: startDate || undefined, end_date: endDate || undefined,
    }, { preserveState: true, replace: true });

    const resetFilter = () => {
        setSearch(''); setAction(''); setModule(''); setRole(''); setStartDate(''); setEndDate('');
        router.get('/activity-logs', {}, { replace: true });
    };

    const hasFilter = !!(search || action || module || role || startDate || endDate);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Log Aktivitas" />
            <div className="flex flex-col gap-5 p-4 md:p-6">

                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-bold tracking-tight">Log Aktivitas</h1>
                        <p className="mt-0.5 text-sm text-muted-foreground">Pantau seluruh aksi yang dilakukan staff sistem</p>
                    </div>
                    <div className="flex gap-2">
                        <button onClick={() => setShowFilt(v => !v)}
                            className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium shadow-sm transition-colors ${hasFilter ? 'border-orange-300 bg-orange-50 text-orange-700' : 'bg-card text-muted-foreground hover:bg-muted'}`}>
                            <Filter className="h-3.5 w-3.5" /> Filter
                            {hasFilter && <span className="flex h-4 w-4 items-center justify-center rounded-full bg-orange-500 text-[10px] font-bold text-white">!</span>}
                        </button>
                        <button onClick={() => router.reload()}
                            className="flex items-center gap-1.5 rounded-xl border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-sm hover:bg-muted">
                            <RefreshCw className="h-3.5 w-3.5" />
                        </button>
                    </div>
                </div>

                {/* Stat Cards */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                    {[
                        { label: 'Hari Ini',  value: todayStats.total,  accent: '#94a3b8', cls: '' },
                        { label: 'Login',     value: todayStats.logins, accent: '#64748b', cls: 'text-slate-600' },
                        { label: 'Tambah',    value: todayStats.create, accent: '#10b981', cls: 'text-emerald-600' },
                        { label: 'Update',    value: todayStats.update, accent: '#3b82f6', cls: 'text-blue-600' },
                        { label: 'Hapus',     value: todayStats.delete, accent: '#ef4444', cls: 'text-red-600' },
                    ].map(s => (
                        <div key={s.label} className="relative overflow-hidden rounded-2xl border bg-card p-4 shadow-sm">
                            <div className="absolute inset-x-0 top-0 h-0.5" style={{ backgroundColor: s.accent }} />
                            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{s.label}</p>
                            <p className={`mt-2 text-2xl font-bold tabular-nums leading-none ${s.cls}`}>{s.value}</p>
                        </div>
                    ))}
                </div>

                {/* Filter Panel */}
                {showFilt && (
                    <div className="rounded-2xl border bg-card p-4 shadow-sm">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                            <div className="relative sm:col-span-2">
                                <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                                <input className="w-full rounded-xl border bg-background py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300"
                                    placeholder="Cari deskripsi / nama user..." value={search}
                                    onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === 'Enter' && applyFilter()} />
                            </div>
                            <select className="rounded-xl border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300"
                                value={action} onChange={e => setAction(e.target.value)}>
                                <option value="">Semua Aksi</option>
                                {actions.map((a: string) => <option key={a} value={a}>{ACTION_CFG[a]?.label ?? a}</option>)}
                            </select>
                            <select className="rounded-xl border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300"
                                value={module} onChange={e => setModule(e.target.value)}>
                                <option value="">Semua Modul</option>
                                {modules.map((m: string) => <option key={m} value={m}>{MODULE_LABEL[m] ?? m}</option>)}
                            </select>
                            <select className="rounded-xl border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300"
                                value={role} onChange={e => setRole(e.target.value)}>
                                <option value="">Semua Role</option>
                                <option value="super-admin">Super Admin</option>
                                <option value="admin">Admin</option>
                                <option value="kasir">Kasir</option>
                            </select>
                            <div className="flex gap-2">
                                <input type="date" className="flex-1 rounded-xl border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300"
                                    value={startDate} onChange={e => setStartDate(e.target.value)} />
                                <input type="date" className="flex-1 rounded-xl border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300"
                                    value={endDate} onChange={e => setEndDate(e.target.value)} />
                            </div>
                            <div className="flex gap-2 sm:col-span-2">
                                <button onClick={applyFilter} className="flex-1 rounded-xl bg-orange-500 py-2 text-sm font-semibold text-white hover:bg-orange-600">Terapkan</button>
                                <button onClick={resetFilter} className="flex items-center gap-1.5 rounded-xl border px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-muted">
                                    <X className="h-3.5 w-3.5" /> Reset
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Table */}
                <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b bg-muted/40">
                                    {['Waktu', 'User', 'Aksi', 'Modul', 'Deskripsi', 'IP'].map(h => (
                                        <th key={h} className={`px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground ${h === 'IP' ? 'hidden lg:table-cell' : ''}`}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border/50">
                                {logs.data.length > 0 ? logs.data.map((log: any) => {
                                    const ac = ACTION_CFG[log.action] ?? ACTION_CFG.other;
                                    const Icon = ac.icon;
                                    return (
                                        <tr key={log.id} className="transition-colors hover:bg-muted/20">
                                            <td className="px-4 py-3">
                                                <p className="whitespace-nowrap text-xs font-medium">{log.created_at}</p>
                                                <p className="text-[10px] text-muted-foreground">{log.created_diff}</p>
                                            </td>
                                            <td className="px-4 py-3">
                                                <p className="font-medium leading-tight">{log.user_name}</p>
                                                <span className={`mt-0.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${ROLE_PILL[log.user_role] ?? 'bg-gray-100 text-gray-600 ring-1 ring-gray-200'}`}>
                                                    <Shield className="h-2.5 w-2.5" />{log.user_role}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${ac.pill}`}>
                                                    <Icon className="h-3 w-3" />{ac.label}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className="rounded-lg bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                                                    {MODULE_LABEL[log.module] ?? log.module}
                                                </span>
                                            </td>
                                            <td className="max-w-[280px] px-4 py-3">
                                                <p className="truncate text-sm">{log.description}</p>
                                            </td>
                                            <td className="hidden px-4 py-3 lg:table-cell">
                                                <span className="font-mono text-xs text-muted-foreground">{log.ip_address ?? '—'}</span>
                                            </td>
                                        </tr>
                                    );
                                }) : (
                                    <tr>
                                        <td colSpan={6} className="py-16 text-center">
                                            <Activity className="mx-auto mb-3 h-10 w-10 text-muted-foreground/20" />
                                            <p className="text-sm font-medium text-muted-foreground">Belum ada log aktivitas</p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                    {logs.last_page > 1 && (
                        <div className="flex items-center justify-between border-t px-4 py-3">
                            <p className="text-xs text-muted-foreground">
                                Halaman {logs.current_page} / {logs.last_page} · {logs.total} log
                            </p>
                            <div className="flex gap-1">
                                {logs.links?.map((link: any, i: number) => (
                                    <button key={i} disabled={!link.url}
                                        onClick={() => link.url && router.get(link.url, {}, { preserveState: true })}
                                        className={`flex h-8 min-w-8 items-center justify-center rounded-lg border px-2 text-xs font-medium disabled:opacity-40 ${link.active ? 'border-orange-300 bg-orange-50 text-orange-700' : 'bg-card hover:bg-muted'}`}
                                        dangerouslySetInnerHTML={{ __html: link.label }} />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
