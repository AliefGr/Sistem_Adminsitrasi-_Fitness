import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AppLayout from '@/layouts/app-layout';
import { Head, router } from '@inertiajs/react';
import {
    AlertCircle,
    CheckCircle,
    Clock,
    CreditCard,
    Download,
    Eye,
    FileText,
    Filter,
    History,
    Landmark,
    Printer,
    RefreshCw,
    Smartphone,
    Trash2,
    Wallet,
    XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

export default function MemberTransactions({ member, transactions, summary, filters }) {
    const [selectedTransaction, setSelectedTransaction] = useState<any>(null);
    const [showDetail, setShowDetail] = useState(false);
    const [status, setStatus] = useState(filters.status || 'all');
    const [period, setPeriod] = useState(filters.period || 'all');
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [deleting, setDeleting] = useState(false);
    const [showCancelDialog, setShowCancelDialog] = useState(false);
    const [cancelTargetId, setCancelTargetId] = useState<number | null>(null);

    // Tab "Perlu Tindakan": pending + expired bisa diretry
    const pendingTransactions = transactions.data.filter((tx: any) => ['pending', 'expired'].includes(tx.status));
    const [activeTab, setActiveTab] = useState(pendingTransactions.length > 0 ? 'pending' : 'semua');

    const applyFilter = () => {
        router.get(
            '/member/transactions',
            { status: status !== 'all' ? status : null, period: period !== 'all' ? period : null },
            { preserveState: true, preserveScroll: true },
        );
    };

    const resetFilter = () => {
        setStatus('all');
        setPeriod('all');
        router.get('/member/transactions', {}, { preserveState: true, preserveScroll: true });
    };

    const viewDetail = (tx: any) => { setSelectedTransaction(tx); setShowDetail(true); };

    const handleCancel = (id: number) => {
        setCancelTargetId(id);
        setShowCancelDialog(true);
    };

    const confirmCancel = () => {
        if (!cancelTargetId) return;
        router.post(`/member/transactions/${cancelTargetId}/cancel`, {}, {
            onSuccess: () => { toast.success('Transaksi berhasil dibatalkan'); setShowDetail(false); },
            onError: () => toast.error('Gagal membatalkan transaksi'),
            onFinish: () => { setShowCancelDialog(false); setCancelTargetId(null); },
        });
    };

    const downloadInvoice = (id: number) => { window.location.href = `/member/transactions/${id}/download`; };

    // ── Bulk select helpers ──
    const toggleSelectAll = (txList: any[]) => {
        const deletable = txList.filter(canDelete).map((tx) => tx.id);
        const allSelected = deletable.every((id) => selectedIds.includes(id));
        setSelectedIds(allSelected ? selectedIds.filter((id) => !deletable.includes(id)) : [...new Set([...selectedIds, ...deletable])]);
    };

    const toggleSelect = (id: number) => {
        setSelectedIds((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
    };

    // Hanya transaksi failed/expired/cancelled yang bisa dihapus
    const canDelete = (tx: any) => ['failed', 'expired', 'cancelled'].includes(tx.status);

    const handleBulkDelete = () => {
        if (selectedIds.length === 0) return;
        if (!confirm(`Hapus ${selectedIds.length} transaksi yang dipilih? Tindakan ini tidak bisa dibatalkan.`)) return;
        setDeleting(true);
        router.delete('/member/transactions/bulk-delete', {
            data: { ids: selectedIds },
            onSuccess: () => {
                toast.success(`${selectedIds.length} transaksi dihapus`);
                setSelectedIds([]);
            },
            onError: () => toast.error('Gagal menghapus transaksi'),
            onFinish: () => setDeleting(false),
        });
    };

    // ── Badge helpers ──
    const getStatusBadge = (status: string) => {
        const map: Record<string, { label: string; cls: string; icon: any }> = {
            completed: { label: 'Berhasil', cls: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200', icon: CheckCircle },
            pending: { label: 'Menunggu', cls: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200', icon: Clock },
            failed: { label: 'Gagal', cls: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200', icon: XCircle },
            expired: { label: 'Kedaluwarsa', cls: 'bg-slate-50 text-slate-700 ring-1 ring-slate-200', icon: AlertCircle },
            cancelled: { label: 'Dibatalkan', cls: 'bg-slate-100 text-slate-600 ring-1 ring-slate-200', icon: XCircle },
        };
        const s = map[status] || map.expired;
        const Icon = s.icon;
        return (
            <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ${s.cls}`}>
                <Icon className="h-3 w-3" />{s.label}
            </span>
        );
    };

    const getPaymentIcon = (method: string) => {
        switch (method) {
            case 'midtrans': return <CreditCard className="h-3.5 w-3.5" />;
            case 'cash': return <Wallet className="h-3.5 w-3.5" />;
            case 'transfer': return <Landmark className="h-3.5 w-3.5" />;
            case 'qris': return <Smartphone className="h-3.5 w-3.5" />;
            default: return <Wallet className="h-3.5 w-3.5" />;
        }
    };

    // ── Table renderer ──
    const renderTable = (txList: any[]) => {
        const deletableInList = txList.filter(canDelete);
        const allDeleteableSelected = deletableInList.length > 0 &&
            deletableInList.every((tx) => selectedIds.includes(tx.id));

        return (
            <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
                {/* Bulk action bar */}
                {selectedIds.length > 0 && (
                    <div className="flex items-center gap-3 border-b bg-rose-50 px-5 py-3">
                        <span className="text-xs font-semibold text-rose-700">
                            {selectedIds.length} transaksi dipilih
                        </span>
                        <Button
                            size="sm"
                            variant="destructive"
                            className="h-8 gap-1.5 text-xs"
                            onClick={handleBulkDelete}
                            disabled={deleting}
                        >
                            <Trash2 className="h-3.5 w-3.5" />
                            {deleting ? 'Menghapus...' : 'Hapus Yang Dipilih'}
                        </Button>
                        <Button
                            size="sm"
                            variant="ghost"
                            className="h-8 text-xs text-rose-600"
                            onClick={() => setSelectedIds([])}
                        >
                            Batal Pilih
                        </Button>
                    </div>
                )}
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader className="bg-muted/30">
                            <TableRow className="hover:bg-transparent border-b">
                                <TableHead className="h-10 w-10 pl-4">
                                    {deletableInList.length > 0 && (
                                        <input
                                            type="checkbox"
                                            checked={allDeleteableSelected}
                                            onChange={() => toggleSelectAll(txList)}
                                            title="Pilih semua yang dapat dihapus"
                                            className="h-4 w-4 cursor-pointer accent-rose-500 rounded border border-gray-400"
                                        />
                                    )}
                                </TableHead>
                                <TableHead className="h-10 text-[10px] font-bold uppercase tracking-wider">Tanggal</TableHead>
                                <TableHead className="h-10 text-[10px] font-bold uppercase tracking-wider">Kode</TableHead>
                                <TableHead className="h-10 text-[10px] font-bold uppercase tracking-wider">Tipe</TableHead>
                                <TableHead className="h-10 text-[10px] font-bold uppercase tracking-wider">Metode</TableHead>
                                <TableHead className="h-10 text-[10px] font-bold uppercase tracking-wider">Status</TableHead>
                                <TableHead className="h-10 text-right text-[10px] font-bold uppercase tracking-wider">Total</TableHead>
                                <TableHead className="h-10 text-center text-[10px] font-bold uppercase tracking-wider">Aksi</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {txList.length > 0 ? txList.map((tx: any) => (
                                <TableRow key={tx.id} className={`hover:bg-muted/30 transition-colors border-b last:border-0 ${selectedIds.includes(tx.id) ? 'bg-rose-50/40' : ''}`}>
                                    <TableCell className="pl-4">
                                        {canDelete(tx) ? (
                                            <input
                                                type="checkbox"
                                                checked={selectedIds.includes(tx.id)}
                                                onChange={() => toggleSelect(tx.id)}
                                                className="h-4 w-4 cursor-pointer accent-rose-500 rounded border border-gray-400"
                                            />
                                        ) : (
                                            <div className="h-4 w-4" />
                                        )}
                                    </TableCell>
                                    <TableCell className="py-3">
                                        <div className="text-xs font-semibold">{tx.date}</div>
                                        <div className="text-[10px] text-muted-foreground">{tx.time}</div>
                                    </TableCell>
                                    <TableCell className="py-3">
                                        <span className="font-mono text-[11px] bg-muted px-1.5 py-0.5 rounded leading-none">{tx.code}</span>
                                    </TableCell>
                                    <TableCell className="py-3">
                                        <span className="text-xs font-medium text-muted-foreground">{tx.type_label}</span>
                                    </TableCell>
                                    <TableCell className="py-3">
                                        <div className="flex items-center gap-1.5 text-xs">
                                            <span className="text-muted-foreground">{getPaymentIcon(tx.payment_method_raw)}</span>
                                            <span>{tx.payment_method}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="py-3">{getStatusBadge(tx.status)}</TableCell>
                                    <TableCell className="py-3 text-right">
                                        <span className="text-sm font-bold tabular-nums">{tx.amount_formatted}</span>
                                    </TableCell>
                                    <TableCell className="py-3 text-center">
                                        <div className="flex justify-center gap-1">
                                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-muted-foreground hover:text-orange-600 hover:bg-orange-50" onClick={() => viewDetail(tx)} title="Lihat Detail">
                                                <Eye className="h-3.5 w-3.5" />
                                            </Button>
                                            {tx.status === 'pending' && tx.payment_method_raw === 'midtrans' && (
                                                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50" title="Bayar Sekarang" onClick={() => router.visit(`/payment/checkout/${tx.id}`)}>
                                                    <CreditCard className="h-3.5 w-3.5" />
                                                </Button>
                                            )}
                                            {tx.status === 'pending' && (
                                                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50" title="Batalkan" onClick={() => handleCancel(tx.id)}>
                                                    <XCircle className="h-3.5 w-3.5" />
                                                </Button>
                                            )}
                                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-muted-foreground hover:text-sky-600 hover:bg-sky-50" onClick={() => downloadInvoice(tx.id)} title="Unduh Invoice">
                                                <Download className="h-3.5 w-3.5" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            )) : (
                                <TableRow>
                                    <TableCell colSpan={8} className="py-12 text-center">
                                        <div className="flex flex-col items-center justify-center text-muted-foreground">
                                            <History className="h-10 w-10 opacity-10 mb-2" />
                                            <p className="text-sm font-medium">Tidak ada transaksi ditemukan</p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>

                {/* Pagination */}
                {transactions.links && transactions.links.length > 3 && (
                    <div className="border-t px-6 py-4 flex items-center justify-between bg-muted/10">
                        <p className="text-xs text-muted-foreground font-medium">
                            Menampilkan <span className="text-foreground">{transactions.from || 0}</span> - <span className="text-foreground">{transactions.to || 0}</span> dari <span className="text-foreground">{transactions.total}</span> transaksi
                        </p>
                        <div className="flex gap-1">
                            {transactions.links.map((link: any, i: number) => (
                                <Button
                                    key={i}
                                    variant={link.active ? 'default' : 'outline'}
                                    size="sm"
                                    onClick={() => link.url && router.get(link.url)}
                                    disabled={!link.url}
                                    className={`h-8 min-w-[32px] px-2 text-[11px] ${link.active ? 'bg-orange-600 hover:bg-orange-700' : ''}`}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </div>
        );
    };

    return (
        <AppLayout
            title="Riwayat Transaksi"
            member={member}
            breadcrumbs={[
                { title: 'Dashboard', href: '/member/dashboard' },
                { title: 'Riwayat Transaksi', href: '/member/transactions' },
            ]}
        >
            <Head title="Riwayat Transaksi" />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                {/* ── Header ── */}
                <div className="flex flex-col gap-1">
                    <h1 className="text-xl font-bold tracking-tight">Riwayat Transaksi 🧾</h1>
                    <p className="text-sm text-muted-foreground">Pantau semua aktivitas pembayaran dan transaksi Anda di sini.</p>
                </div>

                {/* ── Summary Stats ── */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {[
                        { label: 'Total Transaksi', value: summary.total_transactions, icon: History, iconColor: 'text-violet-500', iconBg: 'bg-violet-50', accent: '#8b5cf6' },
                        { label: 'Total Pengeluaran', value: summary.total_spent_formatted, icon: Wallet, iconColor: 'text-emerald-500', iconBg: 'bg-emerald-50', accent: '#10b981' },
                        { label: 'Transaksi Terakhir', value: summary.last_transaction || '-', icon: Clock, iconColor: 'text-sky-500', iconBg: 'bg-sky-50', accent: '#0ea5e9' },
                    ].map((card) => (
                        <div key={card.label} className="relative flex flex-col gap-3 overflow-hidden rounded-2xl border bg-card p-5 shadow-sm">
                            <div className="absolute inset-x-0 top-0 h-0.5 rounded-t-2xl" style={{ backgroundColor: card.accent }} />
                            <div className="flex items-start justify-between">
                                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{card.label}</p>
                                <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${card.iconBg}`}>
                                    <card.icon className={`h-4 w-4 ${card.iconColor}`} />
                                </span>
                            </div>
                            <p className="text-xl font-bold tabular-nums leading-none">{card.value}</p>
                        </div>
                    ))}
                </div>

                {/* ── Filters ── */}
                <div className="rounded-2xl border bg-card p-5 shadow-sm">
                    <div className="mb-4 flex items-center gap-2">
                        <Filter className="h-4 w-4 text-muted-foreground" />
                        <p className="text-sm font-semibold">Filter Transaksi</p>
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {/* Filter Status */}
                        <div className="space-y-1.5">
                            <Label className="text-xs font-medium text-muted-foreground">Status</Label>
                            <Select value={status} onValueChange={setStatus}>
                                <SelectTrigger className="h-9 text-xs">
                                    <SelectValue placeholder="Semua Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Semua Status</SelectItem>
                                    <SelectItem value="completed">✅ Berhasil</SelectItem>
                                    <SelectItem value="pending">⏳ Menunggu</SelectItem>
                                    <SelectItem value="failed">❌ Gagal</SelectItem>
                                    <SelectItem value="expired">🕐 Kedaluwarsa</SelectItem>
                                    <SelectItem value="cancelled">🚫 Dibatalkan</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Filter Periode */}
                        <div className="space-y-1.5">
                            <Label className="text-xs font-medium text-muted-foreground">Periode</Label>
                            <Select value={period} onValueChange={setPeriod}>
                                <SelectTrigger className="h-9 text-xs">
                                    <SelectValue placeholder="Semua Waktu" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Semua Waktu</SelectItem>
                                    <SelectItem value="today">Hari Ini</SelectItem>
                                    <SelectItem value="this_week">Minggu Ini</SelectItem>
                                    <SelectItem value="last_week">Minggu Lalu</SelectItem>
                                    <SelectItem value="this_month">Bulan Ini</SelectItem>
                                    <SelectItem value="last_month">Bulan Lalu</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Actions */}
                        <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-2">
                            <Button variant="outline" size="sm" onClick={resetFilter} className="h-9 flex-1 text-xs">
                                <RefreshCw className="mr-1.5 h-3 w-3" /> Reset
                            </Button>
                            <Button size="sm" onClick={applyFilter} className="h-9 flex-1 bg-orange-600 hover:bg-orange-700 text-xs">
                                <Filter className="mr-1.5 h-3 w-3" /> Terapkan
                            </Button>
                        </div>
                    </div>
                    {selectedIds.length > 0 && (
                        <p className="mt-3 text-[11px] text-rose-500 font-medium">
                            💡 Checkbox hanya tersedia untuk transaksi yang gagal, kedaluwarsa, atau dibatalkan.
                        </p>
                    )}
                </div>

                {/* ── Tabs ── */}
                <Tabs value={activeTab} onValueChange={(v) => { setActiveTab(v); setSelectedIds([]); }} className="w-full">
                    <TabsList className="mb-2">
                        <TabsTrigger value="semua" className="gap-2 text-xs font-semibold">
                            <History className="h-3.5 w-3.5" />
                            Semua Transaksi
                            <Badge variant="secondary" className="ml-1 h-5 bg-muted text-muted-foreground text-[10px] px-1.5">
                                {transactions.total || transactions.data.length}
                            </Badge>
                        </TabsTrigger>
                        <TabsTrigger value="pending" className="gap-2 text-xs font-semibold">
                            <Clock className="h-3.5 w-3.5" />
                            Menunggu Pembayaran
                            {pendingTransactions.length > 0 && (
                                <Badge className="ml-1 h-5 bg-amber-500 hover:bg-amber-500 text-white text-[10px] px-1.5">
                                    {pendingTransactions.length}
                                </Badge>
                            )}
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="semua" className="mt-0">
                        {renderTable(transactions.data)}
                    </TabsContent>

                    <TabsContent value="pending" className="mt-0">
                        {pendingTransactions.length === 0 ? (
                            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed bg-card p-16 text-muted-foreground shadow-sm">
                                <CheckCircle className="h-10 w-10 opacity-10 mb-3 text-emerald-500" />
                                <p className="text-sm font-semibold">Tidak ada transaksi pending 🎉</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <div className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-3">
                                    <Clock className="h-5 w-5 text-amber-600 shrink-0" />
                                    <p className="text-xs text-amber-700 leading-relaxed">
                                        Anda memiliki <strong>{pendingTransactions.length} transaksi</strong> yang membutuhkan tindakan (menunggu pembayaran atau kedaluwarsa).
                                    </p>
                                </div>
                                {renderTable(pendingTransactions)}
                            </div>
                        )}
                    </TabsContent>
                </Tabs>

                {/* ── Detail Modal ── */}
                <Dialog open={showDetail} onOpenChange={setShowDetail}>
                    <DialogContent className="max-w-md p-0 overflow-hidden rounded-2xl border-0 shadow-2xl">
                        <DialogHeader className="bg-slate-900 text-white p-6">
                            <div className="flex items-center justify-between">
                                <DialogTitle className="flex items-center gap-2 text-lg font-bold">
                                    <FileText className="h-5 w-5 text-orange-400" />
                                    Detail Transaksi
                                </DialogTitle>
                                {selectedTransaction && getStatusBadge(selectedTransaction.status)}
                            </div>
                        </DialogHeader>

                        {selectedTransaction && (
                            <div className="p-6 space-y-6">
                                <div className="flex flex-col items-center justify-center py-4 bg-muted/30 rounded-2xl border border-dashed">
                                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-1">Total Pembayaran</p>
                                    <p className="text-3xl font-black text-foreground tabular-nums">{selectedTransaction.amount_formatted}</p>
                                    <p className="mt-2 font-mono text-[10px] bg-white px-2 py-1 rounded-full border shadow-sm">{selectedTransaction.code}</p>
                                </div>

                                <div className="grid grid-cols-2 gap-y-4 gap-x-6 text-sm">
                                    <div className="space-y-1">
                                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Tanggal & Waktu</p>
                                        <p className="font-semibold">{selectedTransaction.datetime}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Jenis</p>
                                        <p className="font-semibold">{selectedTransaction.type_label}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Metode</p>
                                        <div className="flex items-center gap-1.5">
                                            <span className="text-muted-foreground">{getPaymentIcon(selectedTransaction.payment_method_raw)}</span>
                                            <span className="font-semibold">{selectedTransaction.payment_method}</span>
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Member</p>
                                        <p className="font-semibold">{member.name}</p>
                                        <p className="text-[10px] font-mono text-muted-foreground">{member.member_code}</p>
                                    </div>
                                </div>

                                <Separator className="bg-border/50" />

                                <div className="flex flex-col gap-2">
                                    {/* Pending: Bayar Sekarang atau Batalkan */}
                                    {selectedTransaction.status === 'pending' && (
                                        <>
                                            {selectedTransaction.payment_method_raw === 'midtrans' && (
                                                <Button onClick={() => { setShowDetail(false); router.visit(`/payment/checkout/${selectedTransaction.id}`); }} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white h-10 rounded-xl font-bold flex items-center justify-center gap-2">
                                                    <CreditCard className="h-4 w-4" /> Lanjutkan Pembayaran
                                                </Button>
                                            )}
                                            <Button variant="destructive" onClick={() => handleCancel(selectedTransaction.id)} className="w-full h-10 rounded-xl font-bold flex items-center justify-center gap-2">
                                                <XCircle className="h-4 w-4" /> Batalkan Transaksi
                                            </Button>
                                        </>
                                    )}
                                    {/* Expired: Buat Pembayaran Baru (retry) */}
                                    {selectedTransaction.status === 'expired' && (
                                        <>
                                            <div className="rounded-xl bg-red-50 px-4 py-3 text-center dark:bg-red-900/10">
                                                <p className="text-xs font-semibold text-red-600">
                                                    ⏱ Transaksi ini kedaluwarsa (expired)
                                                </p>
                                                <p className="mt-0.5 text-[11px] text-red-400">
                                                    Buat pembayaran baru dengan klik tombol di bawah
                                                </p>
                                            </div>
                                            <Button
                                                onClick={() => {
                                                    setShowDetail(false);
                                                    router.post(`/payments/${selectedTransaction.id}/retry`);
                                                }}
                                                className="w-full bg-blue-600 hover:bg-blue-700 text-white h-10 rounded-xl font-bold flex items-center justify-center gap-2"
                                            >
                                                <RefreshCw className="h-4 w-4" /> Buat Pembayaran Baru
                                            </Button>
                                        </>
                                    )}
                                    {/* Completed/failed/cancelled: Download invoice */}
                                    {!['pending', 'expired'].includes(selectedTransaction.status) && (
                                        <Button onClick={() => downloadInvoice(selectedTransaction.id)} className="w-full bg-orange-600 hover:bg-orange-700 h-10 rounded-xl font-bold">
                                            <Download className="mr-2 h-4 w-4" /> Unduh Invoice
                                        </Button>
                                    )}
                                    <div className="grid grid-cols-2 gap-2">
                                        <Button variant="outline" onClick={() => window.print()} className="h-10 rounded-xl font-semibold">
                                            <Printer className="mr-2 h-4 w-4" /> Cetak
                                        </Button>
                                        <Button variant="ghost" onClick={() => setShowDetail(false)} className="h-10 rounded-xl font-semibold">
                                            Tutup
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </DialogContent>
                </Dialog>

                {/* ── AlertDialog Konfirmasi Batal ── */}
                <AlertDialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
                    <AlertDialogContent className="max-w-sm rounded-2xl">
                        <AlertDialogHeader>
                            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
                                <XCircle className="h-7 w-7 text-red-600 dark:text-red-400" />
                            </div>
                            <AlertDialogTitle className="text-center">
                                Batalkan Transaksi?
                            </AlertDialogTitle>
                            <AlertDialogDescription className="text-center text-sm leading-relaxed">
                                Transaksi ini akan dibatalkan secara permanen.{' '}
                                <strong>Tindakan ini tidak bisa dibatalkan.</strong>
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter className="gap-2 sm:gap-2">
                            <AlertDialogCancel className="flex-1 rounded-xl">
                                Tetap Pertahankan
                            </AlertDialogCancel>
                            <AlertDialogAction
                                onClick={confirmCancel}
                                className="flex-1 rounded-xl bg-red-600 text-white hover:bg-red-700"
                            >
                                Ya, Batalkan
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </div>
        </AppLayout>
    );
}
