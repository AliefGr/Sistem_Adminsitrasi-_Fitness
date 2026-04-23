// resources/js/components/kasir/PendingMemberTab.tsx
import axios from 'axios';
import { useEffect, useState } from 'react';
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
    UserX,
    Wifi,
} from 'lucide-react';

interface PendingMember {
    id: number;
    name: string;
    email: string;
    phone: string;
    member_code: string;
    card_number: string;
    photo_url?: string;
    payment_status: string;
    display_status?: { label: string; badge: string; color: string };
    membership_plan_name: string;
    membership_plan_price: string;
    join_date: string;
    transaction_id?: number;
    transaction_code?: string;
    snap_token?: string;
    payment_method?: string;
    checkout_url?: string;
}

export default function PendingMemberTab() {
    const [members, setMembers]             = useState<PendingMember[]>([]);
    const [loading, setLoading]             = useState(true);
    const [actionLoading, setActionLoading] = useState<number | null>(null);
    const [regeneratingId, setRegeneratingId] = useState<number | null>(null);
    const [confirmDialog, setConfirmDialog] = useState<{
        open: boolean; type: 'cash' | 'cancel' | null; member: PendingMember | null;
    }>({ open: false, type: null, member: null });

    const loadPendingMembers = async () => {
        setLoading(true);
        try {
            const res = await axios.get(route('kasir.pending-members'));
            if (res.data.success) setMembers(res.data.members);
        } catch {
            toast.error('Gagal memuat daftar member pending');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { loadPendingMembers(); }, []);

    const handleConfirmCash = async (member: PendingMember) => {
        setActionLoading(member.id);
        try {
            const res = await axios.post(route('kasir.confirm-pending-cash', { member: member.id }));
            if (res.data.success) {
                toast.success(res.data.message);
                setMembers((prev) => prev.filter((m) => m.id !== member.id));
            } else { toast.error(res.data.message); }
        } catch (e: any) {
            toast.error(e.response?.data?.message || 'Terjadi kesalahan');
        } finally { setActionLoading(null); }
    };

    const handleCancel = async (member: PendingMember) => {
        setActionLoading(member.id);
        try {
            const res = await axios.post(route('kasir.cancel-pending', { member: member.id }));
            if (res.data.success) {
                toast.success(res.data.message);
                setMembers((prev) => prev.filter((m) => m.id !== member.id));
            } else { toast.error(res.data.message); }
        } catch (e: any) {
            toast.error(e.response?.data?.message || 'Terjadi kesalahan');
        } finally { setActionLoading(null); }
    };

    const handleRegenerateAndPay = async (member: PendingMember) => {
        setRegeneratingId(member.id);
        try {
            toast.loading(`Membuat token baru untuk ${member.name}...`, { id: 'regen' });
            const res = await axios.post(route('kasir.regenerate-token', { member: member.id }));
            if (res.data.success) {
                toast.success(res.data.message, { id: 'regen' });
                window.location.href = res.data.checkout_url;
            } else {
                toast.error(res.data.message, { id: 'regen' });
            }
        } catch (e: any) {
            const status  = e.response?.status;
            const message = e.response?.data?.message;
            if (status === 404) {
                toast.info('Member sudah tidak pending. Memperbarui daftar...', { id: 'regen' });
                setMembers((prev) => prev.filter((m) => m.id !== member.id));
                loadPendingMembers();
            } else if (status === 422) {
                toast.warning(message || 'Status member tidak sesuai.', { id: 'regen' });
                loadPendingMembers();
            } else {
                toast.error(message || 'Gagal membuat token baru.', { id: 'regen' });
            }
        } finally { setRegeneratingId(null); }
    };

    const openConfirm = (type: 'cash' | 'cancel', member: PendingMember) =>
        setConfirmDialog({ open: true, type, member });

    const executeConfirm = () => {
        const { type, member } = confirmDialog;
        setConfirmDialog({ open: false, type: null, member: null });
        if (!member) return;
        if (type === 'cash') handleConfirmCash(member);
        else if (type === 'cancel') handleCancel(member);
    };

    return (
        <div className="space-y-4">
            {/* ── Header ── */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 ring-1 ring-amber-200">
                        <Clock className="h-4 w-4 text-amber-500" />
                    </div>
                    <div>
                        <h2 className="text-base font-semibold">Menunggu Pembayaran</h2>
                        <p className="text-xs text-muted-foreground">Member yang belum menyelesaikan registrasi</p>
                    </div>
                </div>
                <button
                    onClick={loadPendingMembers}
                    disabled={loading}
                    className="flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted disabled:opacity-50"
                >
                    <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                    Refresh
                </button>
            </div>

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
                        <span><strong className="text-foreground">Batalkan</strong> — Registrasi dibatalkan → status Inactive</span>
                    </div>
                </div>
            </div>

            {/* ── Content ── */}
            {loading ? (
                <div className="flex flex-col items-center justify-center py-16 gap-3 text-muted-foreground">
                    <Loader2 className="h-7 w-7 animate-spin" />
                    <span className="text-sm">Memuat data...</span>
                </div>
            ) : members.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed py-16 text-center">
                    <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 ring-1 ring-emerald-200">
                        <CheckCircle className="h-7 w-7 text-emerald-500" />
                    </div>
                    <p className="font-semibold">Tidak ada member pending</p>
                    <p className="mt-0.5 text-sm text-muted-foreground">Semua registrasi sudah diselesaikan 🎉</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {members.map((member) => {
                        const isOnline    = member.payment_method === 'midtrans';
                        const isProcessing = actionLoading === member.id;

                        return (
                            <div key={member.id} className="overflow-hidden rounded-2xl border bg-card shadow-sm transition-all hover:shadow-md">
                                {/* Card body */}
                                <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                                    {/* Avatar + info */}
                                    <div className="flex flex-1 min-w-0 items-center gap-3">
                                        <Avatar className="h-11 w-11 shrink-0">
                                            <AvatarImage src={member.photo_url} />
                                            <AvatarFallback className="bg-orange-50 text-sm font-bold text-orange-600 ring-1 ring-orange-100">
                                                {member.name.charAt(0).toUpperCase()}
                                            </AvatarFallback>
                                        </Avatar>

                                        <div className="min-w-0 flex-1">
                                            {/* Name + badges */}
                                            <div className="flex flex-wrap items-center gap-1.5">
                                                <p className="font-semibold truncate">{member.name}</p>
                                                <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ${member.display_status?.badge ?? 'bg-amber-50 text-amber-700 ring-amber-200'}`}>
                                                    {member.display_status?.label ?? 'Pending'}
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

                                            <p className="mt-0.5 text-xs text-muted-foreground">
                                                {member.member_code} · {member.email}
                                            </p>

                                            <div className="mt-1 flex flex-wrap gap-x-3 text-xs text-muted-foreground">
                                                <span className="flex items-center gap-1">
                                                    <Package className="h-3 w-3" />{member.membership_plan_name}
                                                </span>
                                                <span>{member.membership_plan_price}</span>
                                                <span>Daftar: {member.join_date}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                                        <button
                                            disabled={isProcessing || regeneratingId === member.id}
                                            onClick={() => openConfirm('cash', member)}
                                            className="flex items-center gap-1.5 rounded-xl bg-orange-500 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-orange-600 disabled:opacity-50"
                                        >
                                            {isProcessing
                                                ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                                : <Banknote className="h-3.5 w-3.5" />}
                                            Konfirmasi Cash
                                        </button>

                                        {isOnline && (
                                            <button
                                                disabled={regeneratingId === member.id || isProcessing}
                                                onClick={() => handleRegenerateAndPay(member)}
                                                title="Token lama diperbarui otomatis jika expired"
                                                className="flex items-center gap-1.5 rounded-xl border border-blue-200 px-3 py-1.5 text-xs font-medium text-blue-600 transition-colors hover:bg-blue-50 disabled:opacity-50"
                                            >
                                                {regeneratingId === member.id
                                                    ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                                    : <RotateCcw className="h-3.5 w-3.5" />}
                                                {regeneratingId === member.id ? 'Memproses...' : 'Bayar Online'}
                                            </button>
                                        )}

                                        <button
                                            disabled={isProcessing || regeneratingId === member.id}
                                            onClick={() => openConfirm('cancel', member)}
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
                            {confirmDialog.type === 'cash' ? 'Konfirmasi Pembayaran Cash' : 'Batalkan Registrasi'}
                        </AlertDialogTitle>
                        <AlertDialogDescription className="text-center text-sm">
                            {confirmDialog.type === 'cash' ? (
                                <>Member <strong>{confirmDialog.member?.name}</strong> akan diaktifkan. Pembayaran <strong>{confirmDialog.member?.membership_plan_price}</strong> dikonfirmasi. Pastikan uang sudah diterima.</>
                            ) : (
                                <>Registrasi <strong>{confirmDialog.member?.name}</strong> akan dibatalkan dan status berubah menjadi <strong>Inactive</strong>. Aksi ini tidak dapat dibatalkan.</>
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
