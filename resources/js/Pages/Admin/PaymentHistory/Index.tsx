// resources/js/Pages/Admin/PaymentHistory/Index.tsx
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { Head, router } from '@inertiajs/react';
import axios from 'axios';
import {
    Ban,
    CheckCircle,
    Clock,
    CreditCard,
    Eye,
    Filter,
    Loader2,
    MoreHorizontal,
    RefreshCw,
    Search,
    Trash2,
    X,
    XCircle,
    Zap,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

// ── Status config — label English, style sama dengan Members/Index ─
const STATUS_CONFIG: Record<
    string,
    { label: string; icon: any; pill: string }
> = {
    completed: {
        label: 'Completed',
        icon: CheckCircle,
        pill: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
    },
    pending: {
        label: 'Pending',
        icon: Clock,
        pill: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
    },
    failed: {
        label: 'Failed',
        icon: XCircle,
        pill: 'bg-red-50 text-red-700 ring-1 ring-red-200',
    },
    cancelled: {
        label: 'Cancelled',
        icon: Ban,
        pill: 'bg-gray-100 text-gray-600 ring-1 ring-gray-200',
    },
};

const TYPE_LABELS: Record<string, string> = {
    member_registration: 'Registrasi',
    renewal: 'Perpanjangan',
    daily_visit: 'Kunjungan Harian',
    personal_training: 'Personal Training',
};

// ── StatusPill — IDENTIK dengan badge di Members/Index ────────────
function StatusPill({ status }: { status: string }) {
    const cfg = STATUS_CONFIG[status];
    const pill = cfg?.pill ?? 'bg-gray-100 text-gray-600 ring-1 ring-gray-200';
    const Icon = cfg?.icon ?? null;
    return (
        <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${pill}`}
        >
            {Icon && <Icon className="h-3 w-3" />}
            {cfg?.label ?? status}
        </span>
    );
}

// ── Stat Card ─────────────────────────────────────────────────────
function StatCard({
    label,
    value,
    sub,
    valueClass = '',
    accent = '#94a3b8',
}: {
    label: string;
    value: string | number;
    sub?: string;
    valueClass?: string;
    accent?: string;
}) {
    return (
        <div className="relative flex flex-col gap-2 overflow-hidden rounded-2xl border bg-card p-5 shadow-sm">
            <div
                className="absolute inset-x-0 top-0 h-0.5 rounded-t-2xl"
                style={{ backgroundColor: accent }}
            />
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                {label}
            </p>
            <p
                className={`text-2xl leading-none font-bold tabular-nums ${valueClass}`}
            >
                {value}
            </p>
            {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
        </div>
    );
}

// ── Types ─────────────────────────────────────────────────────────
interface Transaction {
    id: string;
    invoice: string;
    member_name: string;
    member_code: string;
    date: string;
    plan: string;
    type?: string;
    amount_formatted: string;
    payment_method: string;
    status: string;
}

interface Stats {
    total: number;
    completed: number;
    pending: number;
    failed: number;
    cancelled: number;
    total_revenue: string;
}

// ── Komponen Utama ────────────────────────────────────────────────
export default function PaymentHistory({
    transactions,
    filters,
    statusOptions,
    paymentMethodOptions,
    stats,
}: {
    transactions: any;
    filters: any;
    statusOptions: string[];
    paymentMethodOptions: string[];
    stats?: Stats;
}) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || 'all');
    const [paymentMethod, setPaymentMethod] = useState(
        filters.payment_method || 'all',
    );
    const [txType, setTxType] = useState(filters.type || 'all');
    const [startDate, setStartDate] = useState(filters.start_date || '');
    const [endDate, setEndDate] = useState(filters.end_date || '');
    const [showFilter, setShowFilter] = useState(false);
    const [updating, setUpdating] = useState(false);
    const [syncing, setSyncing] = useState<string | null>(null);
    const [deleteId, setDeleteId] = useState<string | null>(null);

    // Checkbox state
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const allIds: string[] =
        transactions.data?.map((t: Transaction) => t.id) ?? [];
    const allSelected =
        allIds.length > 0 && selectedIds.length === allIds.length;
    const someSelected = selectedIds.length > 0 && !allSelected;

    const toggleSelectAll = () => setSelectedIds(allSelected ? [] : allIds);
    const toggleSelect = (id: string) =>
        setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
        );

    const hasActiveFilter =
        status !== 'all' ||
        paymentMethod !== 'all' ||
        txType !== 'all' ||
        startDate ||
        endDate;

    const applyFilter = () => {
        setSelectedIds([]);
        router.get(
            '/admin/payments',
            {
                search: search || null,
                status: status !== 'all' ? status : null,
                payment_method: paymentMethod !== 'all' ? paymentMethod : null,
                type: txType !== 'all' ? txType : null,
                start_date: startDate || null,
                end_date: endDate || null,
            },
            { preserveState: true, preserveScroll: true },
        );
    };

    const resetFilter = () => {
        setSearch('');
        setStatus('all');
        setPaymentMethod('all');
        setTxType('all');
        setStartDate('');
        setEndDate('');
        setSelectedIds([]);
        router.get('/admin/payments', {}, { preserveState: true });
    };

    const updateStatus = async (id: string, newStatus: string) => {
        const cfg = STATUS_CONFIG[newStatus];
        if (!confirm(`Ubah status menjadi "${cfg?.label ?? newStatus}"?`))
            return;
        setUpdating(true);
        try {
            const res = await axios.put(`/admin/payments/${id}/status`, {
                status: newStatus,
            });
            if (res.data.success) {
                toast.success(
                    res.data.message ?? 'Status berhasil diperbarui.',
                );
                router.reload();
            }
        } catch (e: any) {
            toast.error(e.response?.data?.error ?? 'Gagal memperbarui status.');
        } finally {
            setUpdating(false);
        }
    };

    const syncMidtrans = async (id: string) => {
        setSyncing(id);
        const toastId = toast.loading('Mengecek status ke Midtrans...');
        try {
            const res = await axios.post(`/admin/payments/${id}/sync-midtrans`);
            if (res.data.success) {
                toast.success(res.data.message, { id: toastId, duration: 6000 });
                router.reload();
            } else {
                toast.warning(res.data.message ?? 'Belum dikonfirmasi Midtrans.', { id: toastId, duration: 6000 });
            }
        } catch (e: any) {
            toast.error(e.response?.data?.message ?? 'Gagal terhubung ke Midtrans.', { id: toastId });
        } finally {
            setSyncing(null);
        }
    };

    const handleDelete = async () => {
        if (!deleteId) return;
        try {
            const res = await axios.delete(`/admin/payments/${deleteId}`);
            if (res.data.success) {
                toast.success('Transaksi berhasil dihapus.');
                setDeleteId(null);
                setSelectedIds((prev) => prev.filter((id) => id !== deleteId));
                router.reload();
            }
        } catch (e: any) {
            toast.error(
                e.response?.data?.error ?? 'Gagal menghapus transaksi.',
            );
        }
    };

    const handleBulkDelete = async () => {
        if (
            !confirm(
                `Hapus ${selectedIds.length} transaksi yang dipilih? Tindakan ini tidak dapat dibatalkan.`,
            )
        )
            return;
        try {
            await axios.post('/admin/payments/bulk-delete', {
                ids: selectedIds,
            });
            toast.success(`${selectedIds.length} transaksi berhasil dihapus.`);
            setSelectedIds([]);
            router.reload();
        } catch {
            toast.error('Gagal menghapus transaksi.');
        }
    };

    const getStatusActions = (current: string) =>
        Object.entries(STATUS_CONFIG).filter(([k]) => k !== current);

    const methodLabel = (m: string) =>
        m === 'midtrans' ? 'Online (Midtrans)' : m === 'cash' ? 'Tunai' : m;

    return (
        <AppLayout>
            <Head title="Riwayat Pembayaran" />

            <div className="flex flex-col gap-6 p-5">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-bold tracking-tight">
                            Riwayat Pembayaran
                        </h1>
                        <p className="mt-0.5 text-sm text-muted-foreground">
                            Pantau seluruh transaksi pembayaran member
                        </p>
                    </div>
                    <button
                        onClick={() => router.reload()}
                        className="flex items-center gap-1.5 rounded-xl border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-sm hover:bg-muted"
                    >
                        <RefreshCw className="h-3.5 w-3.5" /> Refresh
                    </button>
                </div>

                {/* Stats */}
                {stats && (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                        <StatCard
                            label="Total Transaksi"
                            value={stats.total}
                            accent="#94a3b8"
                        />
                        <StatCard
                            label="Completed"
                            value={stats.completed}
                            accent="#10b981"
                            valueClass="text-emerald-600"
                        />
                        <StatCard
                            label="Pending"
                            value={stats.pending}
                            accent="#f59e0b"
                            valueClass="text-amber-600"
                        />
                        <StatCard
                            label="Failed"
                            value={stats.failed}
                            accent="#ef4444"
                            valueClass="text-red-600"
                        />
                        <StatCard
                            label="Total Pendapatan"
                            value={stats.total_revenue}
                            accent="#f97316"
                            sub={`dari ${stats.completed} transaksi`}
                            valueClass="text-orange-600"
                        />
                    </div>
                )}

                {/* Pencarian + Filter */}
                <div className="flex flex-col gap-3">
                    <div className="flex gap-2">
                        <div className="relative flex-1">
                            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                className="pl-9"
                                placeholder="Cari no. invoice atau nama member..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyDown={(e) =>
                                    e.key === 'Enter' && applyFilter()
                                }
                            />
                            {search && (
                                <button
                                    className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                    onClick={() => {
                                        setSearch('');
                                        applyFilter();
                                    }}
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            )}
                        </div>
                        <Button onClick={applyFilter}>Cari</Button>
                        <Button
                            variant={hasActiveFilter ? 'default' : 'outline'}
                            className="gap-2"
                            onClick={() => setShowFilter((v) => !v)}
                        >
                            <Filter className="h-4 w-4" />
                            Filter
                            {hasActiveFilter && (
                                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-orange-100 text-[10px] font-bold text-orange-700">
                                    !
                                </span>
                            )}
                        </Button>
                    </div>

                    {/* Panel filter */}
                    {showFilter && (
                        <div className="rounded-xl border bg-muted/30 p-4">
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                                <div className="flex flex-col gap-1">
                                    <label className="text-xs font-medium text-muted-foreground">
                                        Status
                                    </label>
                                    <Select
                                        value={status}
                                        onValueChange={setStatus}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Semua Status" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">
                                                Semua Status
                                            </SelectItem>
                                            {statusOptions.map((s) => (
                                                <SelectItem key={s} value={s}>
                                                    {STATUS_CONFIG[s]?.label ??
                                                        s}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="flex flex-col gap-1">
                                    <label className="text-xs font-medium text-muted-foreground">
                                        Tipe Transaksi
                                    </label>
                                    <Select
                                        value={txType}
                                        onValueChange={setTxType}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Semua Tipe" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">
                                                Semua Tipe
                                            </SelectItem>
                                            {Object.entries(TYPE_LABELS).map(
                                                ([k, v]) => (
                                                    <SelectItem
                                                        key={k}
                                                        value={k}
                                                    >
                                                        {v}
                                                    </SelectItem>
                                                ),
                                            )}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="flex flex-col gap-1">
                                    <label className="text-xs font-medium text-muted-foreground">
                                        Metode Bayar
                                    </label>
                                    <Select
                                        value={paymentMethod}
                                        onValueChange={setPaymentMethod}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Semua Metode" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">
                                                Semua Metode
                                            </SelectItem>
                                            {paymentMethodOptions.map((m) => (
                                                <SelectItem key={m} value={m}>
                                                    {methodLabel(m)}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="flex flex-col gap-1">
                                    <label className="text-xs font-medium text-muted-foreground">
                                        Rentang Tanggal
                                    </label>
                                    <div className="flex gap-2">
                                        <Input
                                            type="date"
                                            value={startDate}
                                            onChange={(e) =>
                                                setStartDate(e.target.value)
                                            }
                                            className="text-xs"
                                        />
                                        <Input
                                            type="date"
                                            value={endDate}
                                            onChange={(e) =>
                                                setEndDate(e.target.value)
                                            }
                                            className="text-xs"
                                        />
                                    </div>
                                </div>
                            </div>
                            <div className="mt-3 flex justify-end gap-2">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={resetFilter}
                                    className="gap-1.5"
                                >
                                    <X className="h-3.5 w-3.5" />
                                    Reset
                                </Button>
                                <Button size="sm" onClick={applyFilter}>
                                    Terapkan
                                </Button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Tabel */}
                <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
                    {/* Bar atas tabel — bulk action / info */}
                    {selectedIds.length > 0 ? (
                        <div className="flex items-center gap-3 border-b bg-primary/5 px-5 py-3">
                            <span className="text-sm font-medium">
                                {selectedIds.length} dipilih
                            </span>
                            <Button
                                size="sm"
                                variant="destructive"
                                className="gap-1.5"
                                onClick={handleBulkDelete}
                            >
                                <Trash2 className="h-3.5 w-3.5" />
                                Hapus yang Dipilih
                            </Button>
                            <button
                                className="ml-auto text-xs text-muted-foreground hover:text-foreground"
                                onClick={() => setSelectedIds([])}
                            >
                                Batalkan pilihan
                            </button>
                        </div>
                    ) : (
                        <div className="flex items-center justify-between border-b px-5 py-3">
                            <p className="text-sm font-medium text-muted-foreground">
                                {transactions.total ??
                                    transactions.data?.length ??
                                    0}{' '}
                                transaksi
                            </p>
                            {hasActiveFilter && (
                                <button
                                    onClick={resetFilter}
                                    className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                                >
                                    <X className="h-3 w-3" />
                                    Hapus filter
                                </button>
                            )}
                        </div>
                    )}

                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b bg-muted/40">
                                    <th className="w-10 px-4 py-3">
                                        <input
                                            type="checkbox"
                                            className="h-4 w-4 cursor-pointer rounded border-gray-300 accent-primary"
                                            checked={allSelected}
                                            ref={(el) => {
                                                if (el)
                                                    el.indeterminate =
                                                        someSelected;
                                            }}
                                            onChange={toggleSelectAll}
                                        />
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                                        Invoice
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                                        Nama
                                    </th>
                                    <th className="hidden px-4 py-3 text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase md:table-cell">
                                        Tipe
                                    </th>
                                    <th className="hidden px-4 py-3 text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase lg:table-cell">
                                        Paket
                                    </th>
                                    <th className="hidden px-4 py-3 text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase sm:table-cell">
                                        Tanggal
                                    </th>
                                    <th className="px-4 py-3 text-right text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                                        Jumlah
                                    </th>
                                    <th className="hidden px-4 py-3 text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase sm:table-cell">
                                        Metode
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                                        Status
                                    </th>
                                    <th className="px-4 py-3 text-right text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border/50">
                                {transactions.data?.length > 0 ? (
                                    transactions.data.map((tx: Transaction) => {
                                        const isSelected = selectedIds.includes(
                                            tx.id,
                                        );
                                        return (
                                            <tr
                                                key={tx.id}
                                                className={`group transition-colors hover:bg-muted/30 ${isSelected ? 'bg-primary/5' : ''}`}
                                            >
                                                <td className="px-4 py-3.5">
                                                    <input
                                                        type="checkbox"
                                                        className="h-4 w-4 cursor-pointer rounded border-gray-300 accent-primary"
                                                        checked={isSelected}
                                                        onChange={() =>
                                                            toggleSelect(tx.id)
                                                        }
                                                    />
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <span className="font-mono text-xs text-muted-foreground">
                                                        {tx.invoice}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <p className="leading-none font-medium">
                                                        {tx.member_name}
                                                    </p>
                                                    <p className="mt-0.5 text-xs text-muted-foreground">
                                                        {tx.member_code}
                                                    </p>
                                                </td>
                                                <td className="hidden px-4 py-3.5 text-xs text-muted-foreground md:table-cell">
                                                    {TYPE_LABELS[
                                                        tx.type ?? ''
                                                    ] ??
                                                        tx.type ??
                                                        '—'}
                                                </td>
                                                <td className="hidden px-4 py-3.5 lg:table-cell">
                                                    {tx.plan}
                                                </td>
                                                <td className="hidden px-4 py-3.5 text-xs whitespace-nowrap text-muted-foreground sm:table-cell">
                                                    {tx.date}
                                                </td>
                                                <td className="px-4 py-3.5 text-right font-semibold whitespace-nowrap tabular-nums">
                                                    {tx.amount_formatted}
                                                </td>
                                                <td className="hidden px-4 py-3.5 text-sm sm:table-cell">
                                                    {methodLabel(
                                                        tx.payment_method,
                                                    )}
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <StatusPill
                                                        status={tx.status}
                                                    />
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger
                                                            asChild
                                                        >
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                className="h-8 w-8"
                                                                disabled={
                                                                    updating
                                                                }
                                                            >
                                                                <MoreHorizontal className="h-4 w-4" />
                                                            </Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent
                                                            align="end"
                                                            className="w-52"
                                                        >
                                                            <DropdownMenuItem
                                                                onClick={() =>
                                                                    router.get(
                                                                        `/admin/payments/${tx.id}`,
                                                                    )
                                                                }
                                                            >
                                                                <Eye className="mr-2 h-4 w-4" />
                                                                Lihat Detail
                                                            </DropdownMenuItem>
                                                            <DropdownMenuSeparator />
                                                            {/* Tombol Sinkron Midtrans — hanya untuk pending + midtrans */}
                                                            {tx.status === 'pending' && (tx.payment_method === 'midtrans' || tx.payment_method === 'online') && (
                                                                <>
                                                                    <DropdownMenuItem
                                                                        onClick={() => syncMidtrans(tx.id)}
                                                                        disabled={syncing === tx.id}
                                                                        className="text-blue-600 focus:text-blue-700 font-medium"
                                                                    >
                                                                        {syncing === tx.id
                                                                            ? <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                                            : <Zap className="mr-2 h-4 w-4" />}
                                                                        Sinkron Status Midtrans
                                                                    </DropdownMenuItem>
                                                                    <DropdownMenuSeparator />
                                                                </>
                                                            )}
                                                            <p className="px-2 py-1.5 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                                                                Ubah Status ke:
                                                            </p>
                                                            {getStatusActions(
                                                                tx.status,
                                                            ).map(
                                                                ([
                                                                    key,
                                                                    cfg,
                                                                ]) => {
                                                                    const Icon =
                                                                        cfg.icon;
                                                                    return (
                                                                        <DropdownMenuItem
                                                                            key={
                                                                                key
                                                                            }
                                                                            onClick={() =>
                                                                                updateStatus(
                                                                                    tx.id,
                                                                                    key,
                                                                                )
                                                                            }
                                                                        >
                                                                            <Icon className="mr-2 h-4 w-4" />
                                                                            {
                                                                                cfg.label
                                                                            }
                                                                        </DropdownMenuItem>
                                                                    );
                                                                },
                                                            )}
                                                            <DropdownMenuSeparator />
                                                            <DropdownMenuItem
                                                                className="text-red-600 focus:text-red-700"
                                                                onClick={() =>
                                                                    setDeleteId(
                                                                        tx.id,
                                                                    )
                                                                }
                                                            >
                                                                <Trash2 className="mr-2 h-4 w-4" />
                                                                Hapus Transaksi
                                                            </DropdownMenuItem>
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={10}
                                            className="py-20 text-center"
                                        >
                                            <CreditCard className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" />
                                            <p className="text-sm text-muted-foreground">
                                                Tidak ada transaksi ditemukan
                                            </p>
                                            {hasActiveFilter && (
                                                <button
                                                    onClick={resetFilter}
                                                    className="mt-2 text-xs text-primary hover:underline"
                                                >
                                                    Hapus semua filter
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {transactions.links && transactions.links.length > 3 && (
                        <div className="flex items-center justify-between border-t px-5 py-3">
                            <p className="text-xs text-muted-foreground">
                                Halaman {transactions.current_page} dari{' '}
                                {transactions.last_page}
                            </p>
                            <div className="flex gap-1">
                                {transactions.links.map(
                                    (link: any, i: number) => (
                                        <Button
                                            key={i}
                                            variant={
                                                link.active
                                                    ? 'default'
                                                    : 'ghost'
                                            }
                                            size="sm"
                                            className="h-7 min-w-7 px-2 text-xs"
                                            onClick={() =>
                                                link.url && router.get(link.url)
                                            }
                                            disabled={!link.url}
                                            dangerouslySetInnerHTML={{
                                                __html: link.label,
                                            }}
                                        />
                                    ),
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Konfirmasi Hapus */}
            <AlertDialog
                open={!!deleteId}
                onOpenChange={(open) => !open && setDeleteId(null)}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Hapus Transaksi?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Transaksi akan dihapus permanen dari sistem dan
                            tidak dapat dikembalikan.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Batal</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDelete}
                            className="bg-red-600 hover:bg-red-700"
                        >
                            Ya, Hapus
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </AppLayout>
    );
}
