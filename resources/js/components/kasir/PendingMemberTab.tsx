// resources/js/components/kasir/PendingMemberTab.tsx
import axios from 'axios';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { route } from 'ziggy-js';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
} from '@/components/ui/card';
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
    Loader2,
    RefreshCw,
    RotateCcw,
    UserX,
    Wifi,
} from 'lucide-react';

const BRAND = { primary: '#d3d622' };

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
    const [members, setMembers] = useState<PendingMember[]>([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState<number | null>(null);
    const [regeneratingId, setRegeneratingId] = useState<number | null>(null);

    // Confirm dialog state
    const [confirmDialog, setConfirmDialog] = useState<{
        open: boolean;
        type: 'cash' | 'cancel' | null;
        member: PendingMember | null;
    }>({ open: false, type: null, member: null });

    const loadPendingMembers = async () => {
        setLoading(true);
        try {
            const res = await axios.get(route('kasir.pending-members'));
            if (res.data.success) {
                setMembers(res.data.members);
            }
        } catch {
            toast.error('Gagal memuat daftar member pending');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadPendingMembers();
    }, []);

    const handleConfirmCash = async (member: PendingMember) => {
        setActionLoading(member.id);
        try {
            const res = await axios.post(route('kasir.confirm-pending-cash', { member: member.id }));
            if (res.data.success) {
                toast.success(res.data.message);
                setMembers((prev) => prev.filter((m) => m.id !== member.id));
            } else {
                toast.error(res.data.message);
            }
        } catch (e: any) {
            toast.error(e.response?.data?.message || 'Terjadi kesalahan');
        } finally {
            setActionLoading(null);
        }
    };

    const handleCancel = async (member: PendingMember) => {
        setActionLoading(member.id);
        try {
            const res = await axios.post(route('kasir.cancel-pending', { member: member.id }));
            if (res.data.success) {
                toast.success(res.data.message);
                setMembers((prev) => prev.filter((m) => m.id !== member.id));
            } else {
                toast.error(res.data.message);
            }
        } catch (e: any) {
            toast.error(e.response?.data?.message || 'Terjadi kesalahan');
        } finally {
            setActionLoading(null);
        }
    };

    /**
     * Generate ulang Midtrans token (untuk kasus token expired)
     * Midtrans tidak bisa reuse order_id lama → backend buat order_id baru
     */
    const handleRegenerateAndPay = async (member: PendingMember) => {
        setRegeneratingId(member.id);
        try {
            toast.loading(`Membuat token pembayaran baru untuk ${member.name}...`, { id: 'regen' });

            const res = await axios.post(
                route('kasir.regenerate-token', { member: member.id })
            );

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
                // Member sudah tidak pending (mungkin sudah dibayar/dibatalkan dari browser lain)
                toast.info('Member ini sudah tidak dalam status pending. Memperbarui daftar...', { id: 'regen' });
                // Hapus dari list lokal dan refresh
                setMembers((prev) => prev.filter((m) => m.id !== member.id));
                loadPendingMembers();
            } else if (status === 422) {
                toast.warning(message || 'Status member tidak sesuai.', { id: 'regen' });
                loadPendingMembers();
            } else {
                toast.error(message || 'Gagal membuat token pembayaran baru.', { id: 'regen' });
            }
        } finally {
            setRegeneratingId(null);
        }
    };

    const openConfirmDialog = (type: 'cash' | 'cancel', member: PendingMember) => {
        setConfirmDialog({ open: true, type, member });
    };

    const executeConfirm = () => {
        const { type, member } = confirmDialog;
        setConfirmDialog({ open: false, type: null, member: null });
        if (!member) return;
        if (type === 'cash') handleConfirmCash(member);
        else if (type === 'cancel') handleCancel(member);
    };

    return (
        <div className="space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-bold flex items-center gap-2">
                        <Clock className="h-5 w-5 text-yellow-500" />
                        Member Menunggu Pembayaran
                    </h2>
                    <p className="text-sm text-muted-foreground mt-0.5">
                        Daftar member yang belum menyelesaikan pembayaran registrasi
                    </p>
                </div>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={loadPendingMembers}
                    disabled={loading}
                    className="gap-2"
                >
                    <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                    Refresh
                </Button>
            </div>

            {/* Status Legend */}
            <Card className="border-yellow-200 bg-yellow-50 dark:bg-yellow-950/10">
                <CardContent className="p-4">
                    <p className="text-sm font-medium text-yellow-800 dark:text-yellow-300 mb-2">
                        💡 Panduan Aksi
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-yellow-700 dark:text-yellow-400">
                        <div className="flex items-start gap-2">
                            <Banknote className="h-4 w-4 mt-0.5 shrink-0 text-green-600" />
                            <span><strong>Konfirmasi Cash</strong> — Member sudah bayar tunai di kasir. Aktifkan langsung.</span>
                        </div>
                        <div className="flex items-start gap-2">
                            <CreditCard className="h-4 w-4 mt-0.5 shrink-0 text-blue-600" />
                            <span><strong>Lanjutkan Bayar</strong> — Arahkan member ke halaman pembayaran Midtrans.</span>
                        </div>
                        <div className="flex items-start gap-2">
                            <Ban className="h-4 w-4 mt-0.5 shrink-0 text-red-600" />
                            <span><strong>Batalkan</strong> — Tidak jadi daftar. Status berubah ke Inactive.</span>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Content */}
            {loading ? (
                <div className="flex flex-col items-center justify-center py-16 gap-3 text-muted-foreground">
                    <Loader2 className="h-8 w-8 animate-spin" />
                    <span className="text-sm">Memuat data...</span>
                </div>
            ) : members.length === 0 ? (
                <Card>
                    <CardContent className="flex flex-col items-center justify-center py-16 gap-3">
                        <div className="rounded-full bg-green-100 p-4">
                            <CheckCircle className="h-10 w-10 text-green-500" />
                        </div>
                        <p className="text-lg font-semibold">Tidak ada member pending</p>
                        <p className="text-sm text-muted-foreground">
                            Semua registrasi sudah diselesaikan 🎉
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <div className="space-y-3">
                    {members.map((member) => {
                        const isOnline = member.payment_method === 'midtrans';
                        const isProcessing = actionLoading === member.id;

                        return (
                            <Card
                                key={member.id}
                                className="border-yellow-200 transition-all hover:shadow-md"
                            >
                                <CardContent className="p-4">
                                    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                                        {/* Avatar + Info */}
                                        <div className="flex items-center gap-3 flex-1 min-w-0">
                                            <Avatar className="h-12 w-12 shrink-0">
                                                <AvatarImage src={member.photo_url} />
                                                <AvatarFallback
                                                    className="text-sm font-bold"
                                                    style={{ backgroundColor: BRAND.primary, color: '#1a1a00' }}
                                                >
                                                    {member.name.charAt(0).toUpperCase()}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <p className="font-semibold truncate">{member.name}</p>
                                                    <Badge
                                                        className={member.display_status?.badge || 'bg-yellow-100 text-yellow-800'}
                                                    >
                                                        {member.display_status?.label || 'Pending'}
                                                    </Badge>
                                                    {isOnline ? (
                                                        <Badge variant="outline" className="border-blue-300 text-blue-600 gap-1">
                                                            <Wifi className="h-3 w-3" />
                                                            Online
                                                        </Badge>
                                                    ) : (
                                                        <Badge variant="outline" className="border-green-300 text-green-600 gap-1">
                                                            <Banknote className="h-3 w-3" />
                                                            Cash
                                                        </Badge>
                                                    )}
                                                </div>
                                                <p className="text-xs text-muted-foreground mt-0.5">
                                                    {member.member_code} · {member.email}
                                                </p>
                                                <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-xs text-muted-foreground">
                                                    <span>📦 {member.membership_plan_name}</span>
                                                    <span>💰 {member.membership_plan_price}</span>
                                                    <span>📅 Daftar: {member.join_date}</span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Action buttons */}
                                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                                            {/* Confirm Cash */}
                                            <Button
                                                size="sm"
                                                disabled={isProcessing || regeneratingId === member.id}
                                                onClick={() => openConfirmDialog('cash', member)}
                                                className="gap-1.5 bg-green-600 hover:bg-green-700 text-white"
                                            >
                                                {isProcessing ? (
                                                    <Loader2 className="h-4 w-4 animate-spin" />
                                                ) : (
                                                    <Banknote className="h-4 w-4" />
                                                )}
                                                Konfirmasi Cash
                                            </Button>

                                            {/* Continue / Regenerate Online Payment */}
                                            {isOnline && (
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    disabled={regeneratingId === member.id || isProcessing}
                                                    className="gap-1.5 border-blue-300 text-blue-600 hover:bg-blue-50"
                                                    onClick={() => handleRegenerateAndPay(member)}
                                                    title="Token lama akan diperbarui otomatis jika sudah expired"
                                                >
                                                    {regeneratingId === member.id ? (
                                                        <Loader2 className="h-4 w-4 animate-spin" />
                                                    ) : (
                                                        <RotateCcw className="h-4 w-4" />
                                                    )}
                                                    {regeneratingId === member.id
                                                        ? 'Memproses...'
                                                        : 'Bayar Online'}
                                                </Button>
                                            )}

                                            {/* Cancel */}
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                disabled={isProcessing || regeneratingId === member.id}
                                                onClick={() => openConfirmDialog('cancel', member)}
                                                className="gap-1.5 border-red-300 text-red-600 hover:bg-red-50"
                                            >
                                                <UserX className="h-4 w-4" />
                                                Batalkan
                                            </Button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            )}

            {/* Confirm Dialog */}
            <AlertDialog
                open={confirmDialog.open}
                onOpenChange={(open) =>
                    setConfirmDialog((prev) => ({ ...prev, open }))
                }
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            {confirmDialog.type === 'cash'
                                ? '✅ Konfirmasi Pembayaran Cash'
                                : '❌ Batalkan Registrasi'}
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            {confirmDialog.type === 'cash' ? (
                                <>
                                    Member{' '}
                                    <strong>{confirmDialog.member?.name}</strong> akan
                                    diaktifkan dan pembayaran cash sebesar{' '}
                                    <strong>
                                        {confirmDialog.member?.membership_plan_price}
                                    </strong>{' '}
                                    akan dikonfirmasi. Pastikan uang sudah diterima sebelum
                                    melanjutkan.
                                </>
                            ) : (
                                <>
                                    Registrasi{' '}
                                    <strong>{confirmDialog.member?.name}</strong> akan
                                    dibatalkan dan status berubah menjadi{' '}
                                    <strong>Inactive</strong>. Aksi ini tidak dapat
                                    dibatalkan.
                                </>
                            )}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Batal</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={executeConfirm}
                            className={
                                confirmDialog.type === 'cancel'
                                    ? 'bg-red-600 hover:bg-red-700 text-white'
                                    : 'bg-green-600 hover:bg-green-700 text-white'
                            }
                        >
                            {confirmDialog.type === 'cash'
                                ? '✅ Ya, Aktifkan'
                                : '❌ Ya, Batalkan'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
