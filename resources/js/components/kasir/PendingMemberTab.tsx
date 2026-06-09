// resources/js/components/kasir/PendingMemberTab.tsx
import axios from 'axios';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { route } from 'ziggy-js';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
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
    Ban,
    Banknote,
    CheckCircle,
    Clock,
    CreditCard,
    Info,
    Loader2,
    Package,
    RefreshCw,
    RotateCcw,
    UserPlus,
    Users,
    UserX,
    Wifi,
} from 'lucide-react';

interface PendingTransaction {
    id: number;
    transaction_code: string;
    type: 'member_registration' | 'member_renewal' | 'daily_visitor';
    status: string;
    total_amount: number;
    total_amount_formatted: string;
    payment_method: string;
    customer_name: string;
    customer_email?: string;
    snap_token?: string;
    created_at: string;
    expired_at?: string;
    checkout_url: string;
    plan_name?: string;
    member?: {
        id: number;
        name: string;
        email: string;
        phone: string;
        member_code: string;
        card_number: string;
        photo_url?: string;
        status: string;
    };
    daily_visitor?: {
        id: number;
        visitor_name: string;
        visitor_type: string;
    };
}

const TYPE_CONFIG = {
    member_registration: {
        label: 'Registrasi',
        badge: 'bg-orange-50 text-orange-700 ring-orange-200',
        icon: UserPlus,
        iconColor: 'text-orange-500',
    },
    member_renewal: {
        label: 'Perpanjangan',
        badge: 'bg-blue-50 text-blue-700 ring-blue-200',
        icon: CreditCard,
        iconColor: 'text-blue-500',
    },
    daily_visitor: {
        label: 'Visitor Harian',
        badge: 'bg-teal-50 text-teal-700 ring-teal-200',
        icon: Users,
        iconColor: 'text-teal-500',
    },
};

export default function PendingMemberTab() {
    const [transactions, setTransactions] = useState<PendingTransaction[]>([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState<number | null>(null);
    const [regeneratingId, setRegeneratingId] = useState<number | null>(null);
    const [confirmDialog, setConfirmDialog] = useState<{
        open: boolean;
        type: 'cash' | 'cancel' | null;
        transaction: PendingTransaction | null;
    }>({ open: false, type: null, transaction: null });

    const loadPendingTransactions = async () => {
        setLoading(true);
        try {
            const res = await axios.get(route('kasir.pending-transactions'));
            if (res.data.success) setTransactions(res.data.transactions);
        } catch {
            toast.error('Gagal memuat daftar transaksi pending');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadPendingTransactions();
    }, []);

    // Konfirmasi pembayaran cash (semua tipe transaksi)
    const handleConfirmCash = async (tx: PendingTransaction) => {
        setActionLoading(tx.id);
        try {
            const res = await axios.post(route('kasir.confirm-transaction-cash', { transaction: tx.id }));
            if (res.data.success) {
                toast.success(res.data.message, { duration: 5000 });

                // Tampilkan toast khusus email untuk registrasi
                if (res.data.email_sent) {
                    setTimeout(() => {
                        toast.success('📧 Email & password login telah dikirim!', {
                            description: `Password login dikirim ke email member.`,
                            duration: 8000,
                        });
                    }, 500);
                }

                setTransactions((prev) => prev.filter((t) => t.id !== tx.id));
            } else {
                toast.error(res.data.message);
            }
        } catch (e: any) {
            toast.error(e.response?.data?.message || 'Terjadi kesalahan');
        } finally {
            setActionLoading(null);
        }
    };

    // Batalkan transaksi (semua tipe)
    const handleCancel = async (tx: PendingTransaction) => {
        setActionLoading(tx.id);
        try {
            const res = await axios.post(route('kasir.cancel-transaction', { transaction: tx.id }));
            if (res.data.success) {
                toast.success(res.data.message);
                setTransactions((prev) => prev.filter((t) => t.id !== tx.id));
            } else {
                toast.error(res.data.message);
            }
        } catch (e: any) {
            toast.error(e.response?.data?.message || 'Terjadi kesalahan');
        } finally {
            setActionLoading(null);
        }
    };

    // Bayar online (regenerate token untuk registrasi, atau redirect untuk lainnya)
    const handlePayOnline = async (tx: PendingTransaction) => {
        setRegeneratingId(tx.id);
        try {
            if (tx.type === 'member_registration' && tx.member) {
                // Registrasi: regenerate token via member endpoint
                toast.loading(`Membuat token baru untuk ${tx.customer_name}...`, { id: 'regen' });
                const res = await axios.post(route('kasir.regenerate-token', { member: tx.member.id }));
                if (res.data.success) {
                    toast.success(res.data.message, { id: 'regen' });
                    window.location.href = res.data.checkout_url;
                } else {
                    toast.error(res.data.message, { id: 'regen' });
                }
            } else {
                // Renewal & Daily visitor: retry payment via checkout URL
                toast.loading('Mengarahkan ke halaman pembayaran...', { id: 'regen' });
                try {
                    const res = await axios.post(route('payments.retry', { transaction: tx.id }));
                    // Jika berhasil, backend akan redirect, tapi karena AJAX kita handle manual
                    if (res.data?.checkout_url) {
                        window.location.href = res.data.checkout_url;
                    } else {
                        window.location.href = tx.checkout_url;
                    }
                } catch {
                    // Fallback: langsung ke checkout URL yang ada
                    window.location.href = tx.checkout_url;
                }
                toast.dismiss('regen');
            }
        } catch (e: any) {
            const status = e.response?.status;
            const message = e.response?.data?.message;
            if (status === 404) {
                toast.info('Transaksi sudah tidak pending. Memperbarui...', { id: 'regen' });
                setTransactions((prev) => prev.filter((t) => t.id !== tx.id));
                loadPendingTransactions();
            } else if (status === 422) {
                toast.warning(message || 'Status transaksi tidak sesuai.', { id: 'regen' });
                loadPendingTransactions();
            } else {
                toast.error(message || 'Gagal memproses pembayaran.', { id: 'regen' });
            }
        } finally {
            setRegeneratingId(null);
        }
    };

    const openConfirm = (type: 'cash' | 'cancel', transaction: PendingTransaction) =>
        setConfirmDialog({ open: true, type, transaction });

    const executeConfirm = () => {
        const { type, transaction } = confirmDialog;
        setConfirmDialog({ open: false, type: null, transaction: null });
        if (!transaction) return;
        if (type === 'cash') handleConfirmCash(transaction);
        else if (type === 'cancel') handleCancel(transaction);
    };

    // Hitung per tipe
    const countByType = (type: string) => transactions.filter((t) => t.type === type).length;

    return (
        <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
            {/* Brand Header — konsisten dengan tab lain */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-xl border bg-card px-5 py-4"
            >
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 ring-1 ring-amber-100">
                            <Clock className="h-5 w-5 text-amber-500" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold">
                                Transaksi Pending
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                Bandy Gym · Semua transaksi yang belum selesai pembayaran
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="text-center">
                            <div className="text-xl font-bold">
                                {transactions.length}
                            </div>
                            <div className="text-sm text-muted-foreground">Pending</div>
                        </div>
                        <button
                            onClick={loadPendingTransactions}
                            disabled={loading}
                            className="flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted disabled:opacity-50"
                        >
                            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                            Refresh
                        </button>
                    </div>
                </div>
            </motion.div>

            {/* ── Info Guide ── */}
            <div className="rounded-xl border bg-muted/30 px-4 py-3">
                <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                    <Info className="h-3.5 w-3.5" /> Panduan Aksi
                </div>
                <div className="grid grid-cols-1 gap-2 text-xs text-muted-foreground sm:grid-cols-3">
                    <div className="flex items-start gap-1.5">
                        <Banknote className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange-500" />
                        <span><strong className="text-foreground">Konfirmasi Cash</strong> — Aktifkan member yang sudah bayar tunai</span>
                    </div>
                    <div className="flex items-start gap-1.5">
                        <CreditCard className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-500" />
                        <span><strong className="text-foreground">Bayar Online</strong> — Arahkan ke halaman Midtrans</span>
                    </div>
                    <div className="flex items-start gap-1.5">
                        <Ban className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-400" />
                        <span><strong className="text-foreground">Batalkan</strong> — Batalkan transaksi pending</span>
                    </div>
                </div>
            </div>

            {/* ── Filter Badges ── */}
            {!loading && transactions.length > 0 && (
                <div className="flex flex-wrap gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs font-medium">
                        Total: {transactions.length}
                    </span>
                    {countByType('member_registration') > 0 && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1 text-xs font-medium text-orange-700 ring-1 ring-orange-200">
                            <UserPlus className="h-3 w-3" /> Registrasi: {countByType('member_registration')}
                        </span>
                    )}
                    {countByType('member_renewal') > 0 && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700 ring-1 ring-blue-200">
                            <CreditCard className="h-3 w-3" /> Perpanjangan: {countByType('member_renewal')}
                        </span>
                    )}
                    {countByType('daily_visitor') > 0 && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-medium text-teal-700 ring-1 ring-teal-200">
                            <Users className="h-3 w-3" /> Visitor: {countByType('daily_visitor')}
                        </span>
                    )}
                </div>
            )}

            {/* ── Content ── */}
            {loading ? (
                <div className="flex flex-col items-center justify-center py-16 gap-3 text-muted-foreground">
                    <Loader2 className="h-7 w-7 animate-spin" />
                    <span className="text-sm">Memuat data...</span>
                </div>
            ) : transactions.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed py-16 text-center">
                    <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 ring-1 ring-emerald-200">
                        <CheckCircle className="h-7 w-7 text-emerald-500" />
                    </div>
                    <p className="font-semibold">Tidak ada transaksi pending</p>
                    <p className="mt-0.5 text-sm text-muted-foreground">Semua pembayaran sudah diselesaikan 🎉</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {transactions.map((tx) => {
                        const config = TYPE_CONFIG[tx.type] || TYPE_CONFIG.member_registration;
                        const isOnline = tx.payment_method === 'midtrans';
                        const isProcessing = actionLoading === tx.id;
                        const TypeIcon = config.icon;

                        return (
                            <div key={tx.id} className="overflow-hidden rounded-2xl border bg-card shadow-sm transition-all hover:shadow-md">
                                <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                                    {/* Avatar / Icon + info */}
                                    <div className="flex flex-1 min-w-0 items-center gap-3">
                                        {tx.member?.photo_url ? (
                                            <Avatar className="h-11 w-11 shrink-0">
                                                <AvatarImage src={tx.member.photo_url} />
                                                <AvatarFallback className="bg-orange-50 text-sm font-bold text-orange-600 ring-1 ring-orange-100">
                                                    {(tx.customer_name ?? 'P').charAt(0).toUpperCase()}
                                                </AvatarFallback>
                                            </Avatar>
                                        ) : (
                                            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-muted ring-1 ring-border`}>
                                                <TypeIcon className={`h-5 w-5 ${config.iconColor}`} />
                                            </div>
                                        )}

                                        <div className="min-w-0 flex-1">
                                            {/* Name + badges */}
                                            <div className="flex flex-wrap items-center gap-1.5">
                                                <p className="font-semibold truncate">{tx.customer_name || 'Pelanggan'}</p>
                                                <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ${config.badge}`}>
                                                    {config.label}
                                                </span>
                                                <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ring-1 ${
                                                    isOnline
                                                        ? 'bg-blue-50 text-blue-600 ring-blue-200'
                                                        : 'bg-orange-50 text-orange-600 ring-orange-200'
                                                }`}>
                                                    {isOnline
                                                        ? <><Wifi className="h-2.5 w-2.5" /> Online</>
                                                        : <><Banknote className="h-2.5 w-2.5" /> Cash</>}
                                                </span>
                                            </div>

                                            {/* Details line */}
                                            <p className="mt-0.5 text-xs text-muted-foreground">
                                                {tx.transaction_code}
                                                {tx.customer_email && ` · ${tx.customer_email}`}
                                            </p>

                                            <div className="mt-1 flex flex-wrap gap-x-3 text-xs text-muted-foreground">
                                                {tx.plan_name && (
                                                    <span className="flex items-center gap-1">
                                                        <Package className="h-3 w-3" />{tx.plan_name}
                                                    </span>
                                                )}
                                                <span className="font-semibold text-foreground">{tx.total_amount_formatted}</span>
                                                <span>{tx.created_at}</span>
                                                {tx.type === 'daily_visitor' && tx.daily_visitor && (
                                                    <span className="capitalize">{tx.daily_visitor.visitor_type}</span>
                                                )}
                                                {tx.member?.member_code && (
                                                    <span>{tx.member.member_code}</span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                                        {/* Konfirmasi Cash — untuk semua tipe */}
                                        <button
                                            disabled={isProcessing || regeneratingId === tx.id}
                                            onClick={() => openConfirm('cash', tx)}
                                            className="flex items-center gap-1.5 rounded-xl bg-orange-500 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-orange-600 disabled:opacity-50"
                                        >
                                            {isProcessing
                                                ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                                : <Banknote className="h-3.5 w-3.5" />}
                                            Konfirmasi Cash
                                        </button>

                                        {/* Bayar Online — untuk semua tipe */}
                                        <button
                                            disabled={regeneratingId === tx.id || isProcessing}
                                            onClick={() => handlePayOnline(tx)}
                                            title="Buka halaman pembayaran online"
                                            className="flex items-center gap-1.5 rounded-xl border border-blue-200 px-3 py-1.5 text-xs font-medium text-blue-600 transition-colors hover:bg-blue-50 disabled:opacity-50"
                                        >
                                            {regeneratingId === tx.id
                                                ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                                : <RotateCcw className="h-3.5 w-3.5" />}
                                            {regeneratingId === tx.id ? 'Memproses...' : 'Bayar Online'}
                                        </button>

                                        {/* Batalkan */}
                                        <button
                                            disabled={isProcessing || regeneratingId === tx.id}
                                            onClick={() => openConfirm('cancel', tx)}
                                            className="flex items-center gap-1.5 rounded-xl border border-red-200 px-3 py-1.5 text-xs font-medium text-red-500 transition-colors hover:bg-red-50 disabled:opacity-50"
                                        >
                                            <UserX className="h-3.5 w-3.5" /> Batalkan
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* ── Confirm Dialog ── */}
            <AlertDialog
                open={confirmDialog.open}
                onOpenChange={(open) => setConfirmDialog((p) => ({ ...p, open }))}
            >
                <AlertDialogContent className="max-w-sm">
                    <AlertDialogHeader>
                        <div className={`mx-auto mb-1 flex h-11 w-11 items-center justify-center rounded-2xl ${
                            confirmDialog.type === 'cash' ? 'bg-orange-50 ring-1 ring-orange-200' : 'bg-red-50 ring-1 ring-red-200'
                        }`}>
                            {confirmDialog.type === 'cash'
                                ? <Banknote className="h-5 w-5 text-orange-500" />
                                : <UserX className="h-5 w-5 text-red-500" />}
                        </div>
                        <AlertDialogTitle className="text-center">
                            {confirmDialog.type === 'cash' ? 'Konfirmasi Pembayaran Cash' : 'Batalkan Transaksi'}
                        </AlertDialogTitle>
                        <AlertDialogDescription className="text-center text-sm">
                            {confirmDialog.type === 'cash' ? (
                                <>
                                    Pembayaran <strong>{confirmDialog.transaction?.total_amount_formatted}</strong> untuk <strong>{confirmDialog.transaction?.customer_name || 'Pelanggan'}</strong> akan dikonfirmasi secara tunai. Pastikan uang sudah diterima.
                                    {confirmDialog.transaction?.type === 'member_registration' && (
                                        <> Member akan diaktifkan dan email login dikirim otomatis.</>
                                    )}
                                    {confirmDialog.transaction?.type === 'member_renewal' && (
                                        <> Membership akan diperpanjang.</>
                                    )}
                                    {confirmDialog.transaction?.type === 'daily_visitor' && (
                                        <> Kunjungan harian akan dikonfirmasi.</>
                                    )}
                                </>
                            ) : (
                                <>
                                    Transaksi <strong>{confirmDialog.transaction?.transaction_code}</strong> ({confirmDialog.transaction?.customer_name}) akan dibatalkan.
                                    {confirmDialog.transaction?.type === 'member_registration' && (
                                        <> <strong className="text-red-600">Data member &amp; akun login akan dihapus permanen</strong> dan tidak dapat dikembalikan.</>
                                    )}
                                    {confirmDialog.transaction?.type === 'member_renewal' && (
                                        <> Perpanjangan membership akan dibatalkan.</>
                                    )}
                                    {confirmDialog.transaction?.type === 'daily_visitor' && (
                                        <> Data kunjungan harian akan dihapus.</>
                                    )}
                                </>
                            )}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="gap-2">
                        <AlertDialogCancel className="flex-1 rounded-xl">Batal</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={executeConfirm}
                            className={`flex-1 rounded-xl text-white ${
                                confirmDialog.type === 'cancel'
                                    ? 'bg-red-500 hover:bg-red-600'
                                    : 'bg-orange-500 hover:bg-orange-600'
                            }`}
                        >
                            {confirmDialog.type === 'cash' ? 'Ya, Aktifkan' : 'Ya, Batalkan'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
