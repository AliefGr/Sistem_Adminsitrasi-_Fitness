// resources/js/Pages/MembershipPlans/Index.tsx
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { useAuth } from '@/hooks/useAuth';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import {
    AlertTriangle,
    Calendar,
    CheckCircle2,
    Edit3,
    Eye,
    Package,
    Plus,
    Power,
    Trash2,
    TrendingUp,
    Users,
    Zap,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

interface MembershipPlan {
    id: string;
    name: string;
    type: string;
    price: number;
    duration_days: number;
    features: string;
    is_active: boolean;
    members_count?: number;
}

interface Props {
    plans: MembershipPlan[];
    success?: string;
    error?: string;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Paket Membership', href: '/membership-plans' },
];

// Subtle, muted per-type config
const TYPE_CONFIG: Record<string, {
    label: string;
    accent: string;          // icon / price color
    badge: string;           // small pill class
    border: string;          // left-border color class
    iconBg: string;          // icon wrapper bg
    icon: typeof Zap;
}> = {
    daily: {
        label: 'Harian',
        accent: '#0284c7',
        badge:  'bg-sky-50 text-sky-700 ring-1 ring-sky-200',
        border: 'border-l-sky-400',
        iconBg: 'bg-sky-50',
        icon: Zap,
    },
    monthly: {
        label: 'Bulanan',
        accent: '#ea6a0a',
        badge:  'bg-orange-50 text-orange-700 ring-1 ring-orange-200',
        border: 'border-l-orange-400',
        iconBg: 'bg-orange-50',
        icon: Calendar,
    },
    quarterly: {
        label: '3 Bulan',
        accent: '#7c3aed',
        badge:  'bg-violet-50 text-violet-700 ring-1 ring-violet-200',
        border: 'border-l-violet-400',
        iconBg: 'bg-violet-50',
        icon: Calendar,
    },
    yearly: {
        label: 'Tahunan',
        accent: '#b45309',
        badge:  'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
        border: 'border-l-amber-400',
        iconBg: 'bg-amber-50',
        icon: TrendingUp,
    },
};

const DEFAULT_CFG = {
    label: '-', accent: '#6b7280',
    badge: 'bg-gray-100 text-gray-600 ring-1 ring-gray-200',
    border: 'border-l-gray-300', iconBg: 'bg-gray-100', icon: Package,
};

const formatPrice = (price: number) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency', currency: 'IDR', minimumFractionDigits: 0,
    }).format(price);

export default function MembershipPlansIndex({ plans, success, error }: Props) {
    const { hasPermission } = useAuth();
    const [selectedPlan, setSelectedPlan]   = useState<MembershipPlan | null>(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [togglingId, setTogglingId]   = useState<string | null>(null);
    const [deletingId, setDeletingId]   = useState<string | null>(null);

    useEffect(() => {
        if (success) toast.success(success);
        if (error)   toast.error(error);
    }, [success, error]);

    const handleToggle = (plan: MembershipPlan) => {
        setTogglingId(plan.id);
        router.patch(`/membership-plans/${plan.id}/toggle`, {}, {
            preserveScroll: true,
            onSuccess: () => setTogglingId(null),
            onError:   () => { setTogglingId(null); toast.error('Gagal mengubah status'); },
        });
    };

    const confirmDelete = () => {
        if (!selectedPlan) return;
        setDeletingId(selectedPlan.id);
        router.delete(`/membership-plans/${selectedPlan.id}`, {
            onSuccess: () => { setShowDeleteModal(false); setSelectedPlan(null); setDeletingId(null); },
            onError:   () => { setDeletingId(null); toast.error('Gagal menghapus paket'); },
        });
    };

    const totalActive   = plans.filter((p) => p.is_active).length;
    const totalInactive = plans.filter((p) => !p.is_active).length;
    const totalMembers  = plans.reduce((s, p) => s + (p.members_count ?? 0), 0);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Paket Membership" />

            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">

                {/* ── Page Header ── */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 ring-1 ring-orange-200">
                            <Package className="h-5 w-5 text-orange-500" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold tracking-tight">Paket Membership</h1>
                            <p className="text-sm text-muted-foreground">Kelola paket & harga keanggotaan gym</p>
                        </div>
                    </div>
                    {hasPermission('create membership_plans') && (
                        <Link href="/membership-plans/create">
                            <button className="flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:bg-orange-600 active:scale-95">
                                <Plus className="h-4 w-4" />
                                Tambah Paket
                            </button>
                        </Link>
                    )}
                </div>

                {/* ── Stat Row — subtle, no loud gradients ── */}
                <div className="grid grid-cols-3 gap-4">
                    {[
                        { label: 'Paket Aktif',    value: totalActive,   icon: CheckCircle2, iconCls: 'text-orange-500', bg: 'bg-orange-50 ring-orange-200', num: 'text-orange-600' },
                        { label: 'Nonaktif',        value: totalInactive, icon: Power,        iconCls: 'text-slate-500',  bg: 'bg-slate-100 ring-slate-200',  num: 'text-slate-700' },
                        { label: 'Total Member',    value: totalMembers,  icon: Users,        iconCls: 'text-sky-500',    bg: 'bg-sky-50 ring-sky-200',       num: 'text-sky-700'  },
                    ].map((s) => (
                        <div key={s.label} className="flex items-center gap-4 rounded-2xl border bg-card px-5 py-4 shadow-sm">
                            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ${s.bg}`}>
                                <s.icon className={`h-5 w-5 ${s.iconCls}`} />
                            </div>
                            <div>
                                <p className={`text-2xl font-bold ${s.num}`}>{s.value}</p>
                                <p className="text-xs text-muted-foreground">{s.label}</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* ── Empty State ── */}
                {plans.length === 0 ? (
                    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed py-24 text-center">
                        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50 ring-1 ring-orange-200">
                            <Package className="h-8 w-8 text-orange-400" />
                        </div>
                        <h2 className="font-bold">Belum ada paket</h2>
                        <p className="mt-1 text-sm text-muted-foreground">Mulai dengan membuat paket membership pertama</p>
                        {hasPermission('create membership_plans') && (
                            <Link href="/membership-plans/create" className="mt-5">
                                <button className="flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-2 text-sm font-semibold text-white hover:bg-orange-600">
                                    <Plus className="h-4 w-4" /> Buat Paket
                                </button>
                            </Link>
                        )}
                    </div>
                ) : (
                    /* ── Cards Grid ── */
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {plans.map((plan) => {
                            const cfg = TYPE_CONFIG[plan.type] ?? DEFAULT_CFG;
                            const TypeIcon = cfg.icon;

                            return (
                                <div
                                    key={plan.id}
                                    className={`group flex flex-col overflow-hidden rounded-2xl border-l-4 border border-border bg-card shadow-sm transition-all duration-150 hover:shadow-md ${cfg.border} ${!plan.is_active ? 'opacity-55' : ''}`}
                                >
                                    {/* Card top */}
                                    <div className="flex items-start justify-between p-5 pb-3">
                                        <div className="flex items-center gap-3">
                                            <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${cfg.iconBg}`}>
                                                <TypeIcon className="h-4.5 w-4.5" style={{ color: cfg.accent }} />
                                            </div>
                                            <div>
                                                <p className="font-semibold leading-tight">{plan.name}</p>
                                                <span className={`mt-0.5 inline-block rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${cfg.badge}`}>
                                                    {cfg.label}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Active badge */}
                                        <span className={`mt-0.5 shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                            plan.is_active
                                                ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                                                : 'bg-gray-100 text-gray-500 ring-1 ring-gray-200'
                                        }`}>
                                            {plan.is_active ? '● Aktif' : '○ Nonaktif'}
                                        </span>
                                    </div>

                                    {/* Price + meta */}
                                    <div className="flex-1 space-y-2.5 px-5 pb-4">
                                        <div>
                                            <p className="text-2xl font-bold" style={{ color: cfg.accent }}>
                                                {formatPrice(plan.price)}
                                            </p>
                                            <p className="text-xs text-muted-foreground">{plan.duration_days} hari akses</p>
                                        </div>

                                        {(plan.members_count ?? 0) > 0 && (
                                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                                <Users className="h-3 w-3" />
                                                {plan.members_count} member menggunakan paket ini
                                            </div>
                                        )}

                                        {plan.features && (
                                            <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                                                {plan.features}
                                            </p>
                                        )}
                                    </div>

                                    {/* ── Action bar ── */}
                                    <div className="grid grid-cols-4 divide-x border-t bg-muted/30">
                                        <ActionBtn
                                            icon={Eye}
                                            label="Detail"
                                            onClick={() => { setSelectedPlan(plan); setShowDetailModal(true); }}
                                            hoverCls="hover:bg-slate-100 hover:text-slate-800"
                                        />
                                        {hasPermission('edit membership_plans') ? (
                                            <LinkBtn
                                                icon={Edit3}
                                                label="Edit"
                                                href={`/membership-plans/${plan.id}/edit`}
                                                hoverCls="hover:bg-orange-50 hover:text-orange-700"
                                            />
                                        ) : <DisabledBtn icon={Edit3} label="Edit" />}

                                        {hasPermission('edit membership_plans') ? (
                                            <ActionBtn
                                                icon={Power}
                                                label={togglingId === plan.id ? '…' : plan.is_active ? 'Off' : 'On'}
                                                onClick={() => handleToggle(plan)}
                                                disabled={togglingId === plan.id}
                                                hoverCls={plan.is_active ? 'hover:bg-amber-50 hover:text-amber-700' : 'hover:bg-emerald-50 hover:text-emerald-700'}
                                            />
                                        ) : <DisabledBtn icon={Power} label="Toggle" />}

                                        {hasPermission('delete membership_plans') ? (
                                            <ActionBtn
                                                icon={Trash2}
                                                label="Hapus"
                                                onClick={() => { setSelectedPlan(plan); setShowDeleteModal(true); }}
                                                hoverCls="hover:bg-red-50 hover:text-red-600"
                                                baseCls="text-red-400"
                                            />
                                        ) : <DisabledBtn icon={Trash2} label="Hapus" />}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* ══ DETAIL MODAL ══ */}
            <Dialog open={showDetailModal} onOpenChange={setShowDetailModal}>
                <DialogContent className="max-w-sm overflow-hidden p-0">
                    {selectedPlan && (() => {
                        const cfg = TYPE_CONFIG[selectedPlan.type] ?? DEFAULT_CFG;
                        const TypeIcon = cfg.icon;
                        return (
                            <>
                                <div className="flex items-center gap-3 border-b px-5 py-4">
                                    <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${cfg.iconBg}`}>
                                        <TypeIcon className="h-4 w-4" style={{ color: cfg.accent }} />
                                    </div>
                                    <div>
                                        <p className="font-bold">{selectedPlan.name}</p>
                                        <span className={`inline-block rounded px-1.5 py-0.5 text-[10px] font-semibold ${cfg.badge}`}>
                                            {cfg.label}
                                        </span>
                                    </div>
                                </div>

                                <div className="space-y-4 px-5 py-4">
                                    <div className="grid grid-cols-2 gap-3 text-sm">
                                        <div className="rounded-xl bg-muted/50 px-3 py-2.5">
                                            <p className="text-xs text-muted-foreground">Harga</p>
                                            <p className="mt-0.5 font-bold" style={{ color: cfg.accent }}>{formatPrice(selectedPlan.price)}</p>
                                        </div>
                                        <div className="rounded-xl bg-muted/50 px-3 py-2.5">
                                            <p className="text-xs text-muted-foreground">Durasi</p>
                                            <p className="mt-0.5 font-semibold">{selectedPlan.duration_days} hari</p>
                                        </div>
                                        <div className="rounded-xl bg-muted/50 px-3 py-2.5">
                                            <p className="text-xs text-muted-foreground">Status</p>
                                            <span className={`mt-0.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${selectedPlan.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-600'}`}>
                                                {selectedPlan.is_active ? 'Aktif' : 'Nonaktif'}
                                            </span>
                                        </div>
                                        {(selectedPlan.members_count ?? 0) > 0 && (
                                            <div className="rounded-xl bg-muted/50 px-3 py-2.5">
                                                <p className="text-xs text-muted-foreground">Member</p>
                                                <p className="mt-0.5 font-semibold">{selectedPlan.members_count}</p>
                                            </div>
                                        )}
                                    </div>

                                    {selectedPlan.features && (
                                        <div>
                                            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Fitur</p>
                                            <p className="text-sm leading-relaxed text-muted-foreground whitespace-pre-line">{selectedPlan.features}</p>
                                        </div>
                                    )}

                                    <div className="flex gap-2">
                                        <button onClick={() => setShowDetailModal(false)}
                                            className="flex-1 rounded-xl border py-2 text-sm font-medium text-muted-foreground hover:bg-muted">
                                            Tutup
                                        </button>
                                        {hasPermission('edit membership_plans') && (
                                            <Link href={`/membership-plans/${selectedPlan.id}/edit`} className="flex-1">
                                                <button className="w-full rounded-xl bg-orange-500 py-2 text-sm font-semibold text-white hover:bg-orange-600">
                                                    Edit
                                                </button>
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            </>
                        );
                    })()}
                </DialogContent>
            </Dialog>

            {/* ══ DELETE MODAL ══ */}
            <Dialog open={showDeleteModal} onOpenChange={setShowDeleteModal}>
                <DialogContent className="max-w-sm">
                    <DialogHeader>
                        <div className="mx-auto mb-1 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 ring-1 ring-red-200">
                            <Trash2 className="h-6 w-6 text-red-500" />
                        </div>
                        <DialogTitle className="text-center">Hapus Paket?</DialogTitle>
                        <DialogDescription className="text-center text-sm">Tindakan ini tidak dapat dibatalkan.</DialogDescription>
                    </DialogHeader>

                    {selectedPlan && (
                        <div className="rounded-xl border bg-muted/40 px-4 py-3 text-center text-sm">
                            <p className="font-semibold">{selectedPlan.name}</p>
                            <p className="text-xs text-muted-foreground">{formatPrice(selectedPlan.price)} · {selectedPlan.duration_days} hari</p>
                            {(selectedPlan.members_count ?? 0) > 0 && (
                                <div className="mt-2 flex items-center justify-center gap-1 text-xs font-medium text-amber-600">
                                    <AlertTriangle className="h-3.5 w-3.5" />
                                    Masih ada {selectedPlan.members_count} member aktif
                                </div>
                            )}
                        </div>
                    )}

                    <DialogFooter className="gap-2">
                        <button onClick={() => setShowDeleteModal(false)}
                            className="flex-1 rounded-xl border py-2.5 text-sm font-medium hover:bg-muted">
                            Batal
                        </button>
                        <button onClick={confirmDelete} disabled={!!deletingId}
                            className="flex-1 rounded-xl bg-red-500 py-2.5 text-sm font-semibold text-white hover:bg-red-600 disabled:opacity-50">
                            {deletingId ? 'Menghapus...' : 'Ya, Hapus'}
                        </button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}

/* ── Small reusable action button components ── */
function ActionBtn({ icon: Icon, label, onClick, disabled = false, hoverCls, baseCls = 'text-muted-foreground' }: {
    icon: typeof Eye; label: string; onClick: () => void;
    disabled?: boolean; hoverCls: string; baseCls?: string;
}) {
    return (
        <button
            onClick={onClick}
            disabled={disabled}
            className={`flex flex-col items-center gap-0.5 py-2.5 text-[10px] font-medium transition-colors disabled:opacity-40 ${baseCls} ${hoverCls}`}
        >
            <Icon className="h-3.5 w-3.5" />
            {label}
        </button>
    );
}

function LinkBtn({ icon: Icon, label, href, hoverCls }: {
    icon: typeof Eye; label: string; href: string; hoverCls: string;
}) {
    return (
        <Link href={href} className={`flex flex-col items-center gap-0.5 py-2.5 text-[10px] font-medium text-muted-foreground transition-colors ${hoverCls}`}>
            <Icon className="h-3.5 w-3.5" />
            {label}
        </Link>
    );
}

function DisabledBtn({ icon: Icon, label }: { icon: typeof Eye; label: string }) {
    return (
        <div className="flex cursor-not-allowed flex-col items-center gap-0.5 py-2.5 text-[10px] text-muted-foreground/30">
            <Icon className="h-3.5 w-3.5" />
            {label}
        </div>
    );
}
