// resources/js/Pages/Member/Transactions.tsx
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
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
    Search,
    Smartphone,
    Wallet,
    XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

export default function MemberTransactions({
    member,
    transactions,
    summary,
    filters,
}) {
    const [selectedTransaction, setSelectedTransaction] = useState(null);
    const [showDetail, setShowDetail] = useState(false);
    const [dateRange, setDateRange] = useState({
        start: filters.start_date || '',
        end: filters.end_date || '',
    });
    const [type, setType] = useState(filters.type || 'all');
    const [search, setSearch] = useState(filters.search || '');

    const applyFilter = () => {
        router.get(
            '/member/transactions',
            {
                start_date: dateRange.start,
                end_date: dateRange.end,
                type: type !== 'all' ? type : null,
                search: search || null,
            },
            {
                preserveState: true,
                preserveScroll: true,
            },
        );
    };

    const resetFilter = () => {
        setDateRange({ start: '', end: '' });
        setType('all');
        setSearch('');

        router.get(
            '/member/transactions',
            {},
            {
                preserveState: true,
                preserveScroll: true,
            },
        );
    };

    const handleSearch = (e) => {
        e.preventDefault();
        applyFilter();
    };

    const viewDetail = (transaction) => {
        setSelectedTransaction(transaction);
        setShowDetail(true);
    };

    const handleCancelTransaction = (id) => {
        if (confirm('Apakah Anda yakin ingin membatalkan transaksi ini?')) {
            router.post(`/member/transactions/${id}/cancel`, {}, {
                onSuccess: () => {
                    toast.success('Transaksi berhasil dibatalkan');
                    setShowDetail(false);
                },
                onError: () => {
                    toast.error('Gagal membatalkan transaksi');
                }
            });
        }
    };

    const downloadInvoice = (id) => {
        window.location.href = `/member/transactions/${id}/download`;
    };

    const getStatusBadge = (status) => {
        const statusMap = {
            completed: {
                label: 'Berhasil',
                cls: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
                icon: CheckCircle,
            },
            pending: {
                label: 'Menunggu',
                cls: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
                icon: Clock,
            },
            failed: { 
                label: 'Gagal',
                cls: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200', 
                icon: XCircle 
            },
            expired: {
                label: 'Kedaluwarsa',
                cls: 'bg-slate-50 text-slate-700 ring-1 ring-slate-200',
                icon: AlertCircle,
            },
        };

        const s = statusMap[status] || statusMap.expired;
        const Icon = s.icon;

        return (
            <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ${s.cls}`}>
                <Icon className="h-3 w-3" />
                {s.label}
            </span>
        );
    };

    const getPaymentIcon = (method) => {
        switch (method) {
            case 'midtrans':
                return <CreditCard className="h-3.5 w-3.5" />;
            case 'cash':
                return <Wallet className="h-3.5 w-3.5" />;
            case 'transfer':
                return <Landmark className="h-3.5 w-3.5" />;
            case 'qris':
                return <Smartphone className="h-3.5 w-3.5" />;
            default:
                return <Wallet className="h-3.5 w-3.5" />;
        }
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
                    <h1 className="text-xl font-bold tracking-tight">
                        Riwayat Transaksi 🧾
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Pantau semua aktivitas pembayaran dan transaksi Anda di sini.
                    </p>
                </div>

                {/* ── Summary Stats ── */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {[
                        {
                            label: 'Total Transaksi',
                            value: summary.total_transactions,
                            icon: History,
                            iconColor: 'text-violet-500',
                            iconBg: 'bg-violet-50',
                            accent: '#8b5cf6'
                        },
                        {
                            label: 'Total Pengeluaran',
                            value: summary.total_spent_formatted,
                            icon: Wallet,
                            iconColor: 'text-emerald-500',
                            iconBg: 'bg-emerald-50',
                            accent: '#10b981'
                        },
                        {
                            label: 'Transaksi Terakhir',
                            value: summary.last_transaction || '-',
                            icon: Clock,
                            iconColor: 'text-sky-500',
                            iconBg: 'bg-sky-50',
                            accent: '#0ea5e9'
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
                                <p className="text-xl font-bold tabular-nums leading-none">{card.value}</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* ── Filters ── */}
                <div className="rounded-2xl border bg-card p-5 shadow-sm">
                    <div className="mb-4 flex items-center gap-2">
                        <Filter className="h-4 w-4 text-muted-foreground" />
                        <p className="text-sm font-semibold">Filter Transaksi</p>
                    </div>
                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
                        <div className="space-y-1.5">
                            <Label className="text-xs font-medium text-muted-foreground">Rentang Tanggal</Label>
                            <div className="flex items-center gap-2">
                                <Input
                                    type="date"
                                    value={dateRange.start}
                                    onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                                    className="h-9 text-xs"
                                />
                                <span className="text-muted-foreground">-</span>
                                <Input
                                    type="date"
                                    value={dateRange.end}
                                    onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                                    className="h-9 text-xs"
                                />
                            </div>
                        </div>
                        <div className="space-y-1.5">
                            <Label className="text-xs font-medium text-muted-foreground">Jenis Transaksi</Label>
                            <Select value={type} onValueChange={setType}>
                                <SelectTrigger className="h-9 text-xs">
                                    <SelectValue placeholder="Semua Jenis" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Semua Jenis</SelectItem>
                                    <SelectItem value="member_registration">Pendaftaran</SelectItem>
                                    <SelectItem value="member_renewal">Perpanjangan</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-1.5">
                            <Label className="text-xs font-medium text-muted-foreground">Cari Kode</Label>
                            <form onSubmit={handleSearch} className="flex gap-2">
                                <Input
                                    placeholder="Contoh: TX-..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="h-9 text-xs"
                                />
                                <Button type="submit" size="sm" className="h-9 bg-orange-600 hover:bg-orange-700">
                                    <Search className="h-3.5 w-3.5" />
                                </Button>
                            </form>
                        </div>
                        <div className="flex items-end gap-2">
                            <Button variant="outline" size="sm" onClick={resetFilter} className="h-9 flex-1 text-xs">
                                <RefreshCw className="mr-1.5 h-3 w-3" />
                                Reset
                            </Button>
                            <Button size="sm" onClick={applyFilter} className="h-9 flex-1 bg-orange-600 hover:bg-orange-700 text-xs">
                                <Filter className="mr-1.5 h-3 w-3" />
                                Terapkan
                            </Button>
                        </div>
                    </div>
                </div>

                {/* ── Transactions List ── */}
                <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader className="bg-muted/30">
                                <TableRow className="hover:bg-transparent border-b">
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
                                {transactions.data.length > 0 ? (
                                    transactions.data.map((tx) => (
                                        <TableRow key={tx.id} className="hover:bg-muted/30 transition-colors border-b last:border-0">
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
                                            <TableCell className="py-3">
                                                {getStatusBadge(tx.status)}
                                            </TableCell>
                                            <TableCell className="py-3 text-right">
                                                <span className="text-sm font-bold tabular-nums">{tx.amount_formatted}</span>
                                            </TableCell>
                                            <TableCell className="py-3 text-center">
                                                <div className="flex justify-center gap-1">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8 rounded-lg text-muted-foreground hover:text-orange-600 hover:bg-orange-50"
                                                        onClick={() => viewDetail(tx)}
                                                    >
                                                        <Eye className="h-3.5 w-3.5" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8 rounded-lg text-muted-foreground hover:text-sky-600 hover:bg-sky-50"
                                                        onClick={() => downloadInvoice(tx.id)}
                                                    >
                                                        <Download className="h-3.5 w-3.5" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={7} className="py-12 text-center">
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

                    {/* ── Pagination ── */}
                    {transactions.links && transactions.links.length > 3 && (
                        <div className="border-t px-6 py-4 flex items-center justify-between bg-muted/10">
                            <p className="text-xs text-muted-foreground font-medium">
                                Menampilkan <span className="text-foreground">{transactions.from || 0}</span> - <span className="text-foreground">{transactions.to || 0}</span> dari <span className="text-foreground">{transactions.total}</span> transaksi
                            </p>
                            <div className="flex gap-1">
                                {transactions.links.map((link, i) => (
                                    <Button
                                        key={i}
                                        variant={link.active ? 'default' : 'outline'}
                                        size="sm"
                                        onClick={() => link.url && router.get(link.url)}
                                        disabled={!link.url}
                                        className={`h-8 min-w-[32px] px-2 text-[11px] ${
                                            link.active ? 'bg-orange-600 hover:bg-orange-700' : ''
                                        }`}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </div>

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
                                    {selectedTransaction.status === 'pending' && selectedTransaction.payment_method_raw === 'midtrans' ? (
                                        <>
                                            <Button
                                                onClick={() => {
                                                    setShowDetail(false);
                                                    router.visit(`/payment/checkout/${selectedTransaction.id}`);
                                                }}
                                                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white h-10 rounded-xl font-bold flex items-center justify-center gap-2"
                                            >
                                                <CreditCard className="h-4 w-4" />
                                                Bayar Sekarang (Midtrans)
                                            </Button>

                                            <Button
                                                variant="destructive"
                                                onClick={() => handleCancelTransaction(selectedTransaction.id)}
                                                className="w-full h-10 rounded-xl font-bold flex items-center justify-center gap-2"
                                            >
                                                <XCircle className="h-4 w-4" />
                                                Batalkan Transaksi
                                            </Button>
                                        </>
                                    ) : (
                                        <Button
                                            onClick={() => downloadInvoice(selectedTransaction.id)}
                                            className="w-full bg-orange-600 hover:bg-orange-700 h-10 rounded-xl font-bold"
                                        >
                                            <Download className="mr-2 h-4 w-4" />
                                            Unduh Invoice
                                        </Button>
                                    )}

                                    <div className="grid grid-cols-2 gap-2">
                                        <Button
                                            variant="outline"
                                            onClick={() => window.print()}
                                            className="h-10 rounded-xl font-semibold"
                                        >
                                            <Printer className="mr-2 h-4 w-4" />
                                            Cetak
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            onClick={() => setShowDetail(false)}
                                            className="h-10 rounded-xl font-semibold"
                                        >
                                            Tutup
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </DialogContent>
                </Dialog>
            </div>
        </AppLayout>
    );
}
