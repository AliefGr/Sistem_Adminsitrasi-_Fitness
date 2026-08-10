import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, usePage } from '@inertiajs/react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle, Clock, Copy, Loader2, Printer, RefreshCw, Share2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

export default function Success({
    transaction: initialTransaction,
    member: initialMember,
    title,
    email_sent,
}: any) {
    const { auth } = usePage<any>().props;
    const [transaction, setTransaction] = useState(initialTransaction);
    const [member, setMember] = useState(initialMember);
    const [copied, setCopied] = useState(false);
    const [syncing, setSyncing] = useState(false);

    // Fungsi sinkronkan status ke Midtrans API
    const syncStatus = async () => {
        if (!transaction?.id) return;
        setSyncing(true);
        const toastId = toast.loading('Mengecek status pembayaran ke Midtrans...');
        try {
            const res = await axios.get(`/payment/${transaction.id}/verify`);
            if (res.data?.transaction?.status === 'completed') {
                toast.success('✅ Pembayaran dikonfirmasi! Status diperbarui.', { id: toastId, duration: 5000 });
                setTransaction((prev: any) => ({ ...prev, status: 'completed' }));
                if (res.data?.member) {
                    setMember((prev: any) => ({ ...prev, ...res.data.member }));
                }
            } else {
                toast.warning('Pembayaran belum terkonfirmasi di Midtrans. Coba beberapa saat lagi.', { id: toastId, duration: 6000 });
            }
        } catch {
            toast.error('Gagal menghubungi server. Coba lagi.', { id: toastId });
        } finally {
            setSyncing(false);
        }
    };

    // Toast notifikasi email saat halaman dimuat
    useEffect(() => {
        const showEmailToast = (sent: boolean | null) => {
            if (sent === true) {
                toast.success('✅ Email selamat datang telah dikirim!', {
                    description: `Password login sudah dikirim ke ${initialMember?.email ?? 'email member'}.`,
                    duration: 8000,
                });
            } else if (sent === false) {
                toast.error('⚠️ Gagal mengirim email', {
                    description:
                        'Member berhasil didaftarkan, tapi email password gagal terkirim. Informasikan password secara manual.',
                    duration: 10000,
                });
            }
        };

        if (initialTransaction?.type === 'member_registration') {
            if (email_sent !== null && email_sent !== undefined) {
                showEmailToast(email_sent);
            } else {
                // Webhook mungkin belum selesai — retry setelah 3 detik
                const timer = setTimeout(async () => {
                    try {
                        const res = await fetch(`/payment/${initialTransaction.id}/verify`, {
                            headers: { Accept: 'application/json' },
                        });
                        const data = await res.json();
                        const sent = data?.transaction?.gateway_response?.email_sent ?? null;
                        if (sent !== null) {
                            showEmailToast(sent);
                        } else {
                            // Jika masih null, kemungkinan email sudah terkirim tapi flag belum tersimpan
                            // Cek status member — jika sudah active, email kemungkinan sudah dikirim
                            if (data?.transaction?.status === 'completed') {
                                showEmailToast(true);
                            }
                        }
                    } catch {
                        // Silent fail — tidak perlu ganggu user
                    }
                }, 3000);
                return () => clearTimeout(timer);
            }
        }
    }, []);

    const isStaff = auth?.user?.roles?.some((role: string) =>
        ['super-admin', 'admin', 'kasir'].includes(role),
    );
    const isMember = auth?.user?.roles?.includes('member');

    const handlePrint = () => {
        handleDownloadReceipt();
    };

    const handleCopyInvoice = () => {
        navigator.clipboard.writeText(transaction?.transaction_code || '');
        setCopied(true);
        toast.success('Kode transaksi berhasil disalin!');
        setTimeout(() => setCopied(false), 2000);
    };

    const handleDownloadReceipt = () => {
        const printWindow = window.open('', '_blank');
        if (!printWindow) {
            toast.error(
                'Popup diblokir browser. Izinkan popup untuk mencetak.',
            );
            return;
        }

        const memberName =
            transaction?.customer_name ?? member?.name ?? 'Pelanggan';
        const txCode = transaction?.transaction_code ?? '-';
        const amount = (transaction?.total_amount ?? 0).toLocaleString('id-ID');
        const method =
            transaction?.payment_method === 'online' ||
            transaction?.payment_method === 'midtrans'
                ? 'ONLINE'
                : (transaction?.payment_method ?? 'Cash').toUpperCase();
        const date = transaction?.paid_at
            ? new Date(transaction.paid_at).toLocaleString('id-ID')
            : new Date().toLocaleString('id-ID');
        const plan =
            transaction?.plan_name ??
            transaction?.type?.replace('_', ' ').toUpperCase() ??
            '-';
        const memberCode = member?.member_code ?? '-';
        const expiry = member?.membership_expiry
            ? new Date(member.membership_expiry).toLocaleDateString('id-ID', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
              })
            : '-';

        printWindow.document.write(`
<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8" />
<title>Struk ${txCode}</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Courier New', Courier, monospace; background: #fff; color: #111; padding: 20px; max-width: 300px; margin: 0 auto; font-size: 12px; line-height: 1.2; }
  .logo { text-align: center; margin-bottom: 10px; }
  .logo h1 { font-size: 18px; font-weight: bold; color: #000; letter-spacing: 1px; margin-bottom: 2px; }
  .logo p { font-size: 10px; color: #333; margin: 0; }
  .divider { border: none; border-top: 1px dashed #000; margin: 8px 0; }
  .title { text-align: center; font-size: 12px; font-weight: bold; color: #000; margin-bottom: 8px; text-transform: uppercase; }
  .row { display: flex; justify-content: space-between; margin-bottom: 4px; }
  .row .label { color: #333; }
  .row .value { font-weight: bold; text-align: right; }
  .total-row { display: flex; justify-content: space-between; font-size: 14px; font-weight: bold; margin-top: 4px; border-top: 1px solid #000; padding-top: 4px; }
  .footer { text-align: center; font-size: 10px; color: #333; margin-top: 15px; }
  @media print { 
    body { padding: 0; width: 100%; } 
    @page { margin: 0; }
  }
</style>
</head>
<body>
<div class="logo">
  <h1>BANDY GYM</h1>
  <p>Fitness & Wellness Center</p>
  <p>Bukti Pembayaran Digital</p>
</div>
<hr class="divider" />
<div class="title">Struk Transaksi</div>
<div class="row"><span class="label">No. Transaksi</span><span class="value">${txCode}</span></div>
<div class="row"><span class="label">Tanggal</span><span class="value">${date}</span></div>
<hr class="divider" />
<div class="row"><span class="label">Nama</span><span class="value">${memberName}</span></div>
${memberCode !== '-' ? `<div class="row"><span class="label">ID Member</span><span class="value">${memberCode}</span></div>` : ''}
<div class="row"><span class="label">Layanan</span><span class="value">${plan}</span></div>
${expiry !== '-' ? `<div class="row"><span class="label">Berlaku s/d</span><span class="value">${expiry}</span></div>` : ''}
<hr class="divider" />
<div class="row"><span class="label">Metode</span><span class="value">${method}</span></div>
<div class="total-row"><span class="label">TOTAL</span><span class="value">Rp ${amount}</span></div>
<hr class="divider" />
<div class="footer">
  <p>Terima kasih atas kunjungan Anda</p>
  <p>Semangat berlatih di Bandy Gym!</p>
</div>
<script>
    window.onload = function() { 
        setTimeout(function() {
            window.print();
            window.onafterprint = function() { window.close(); };
        }, 500);
    };
</script>
</body>
</html>`);
        printWindow.document.close();
    };

    const handleShare = () => {
        if (navigator.share) {
            navigator.share({
                title: 'Bandy Gym - Bukti Pembayaran',
                text: `Transaksi ${transaction?.transaction_code} - Rp ${transaction?.total_amount?.toLocaleString('id-ID')}`,
                url: window.location.href,
            });
        } else {
            handleCopyInvoice();
        }
    };

    const isCompleted =
        transaction?.status === 'completed' ||
        transaction?.payment_status === 'paid';

    const getRedirectLink = () => {
        if (isStaff) return '/kasir';
        if (isMember) return '/member/dashboard';
        return '/dashboard';
    };

    return (
        <AppLayout>
            <Head title={title || 'Status Pembayaran'} />

            <div className="flex min-h-[calc(100vh-64px)] items-center justify-center bg-gray-50/50 p-4 dark:bg-gray-950">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="w-full max-w-md"
                >
                    <Card className="border-none shadow-2xl dark:bg-gray-900">
                        <CardContent className="p-8">
                            {/* Success Icon */}
                            <div className="mb-6 flex justify-center">
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ type: 'spring', damping: 12 }}
                                    className="flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400"
                                >
                                    <CheckCircle className="h-10 w-10" />
                                </motion.div>
                            </div>

                            <div className="mb-8 text-center">
                                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {isCompleted
                                        ? 'Pembayaran Berhasil'
                                        : 'Status Transaksi'}
                                </h1>
                                <p className="mt-2 text-gray-500 dark:text-gray-400">
                                    {transaction?.transaction_code}
                                </p>
                            </div>

                            {/* Main Info */}
                            <div className="mb-8 space-y-4 rounded-2xl bg-gray-50 p-6 dark:bg-gray-800/50">
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-500 dark:text-gray-400">
                                        Nama
                                    </span>
                                    <span className="font-semibold text-gray-900 dark:text-white">
                                        {transaction?.customer_name ||
                                            member?.name ||
                                            'Pelanggan'}
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-500 dark:text-gray-400">
                                        Layanan
                                    </span>
                                    <span className="font-semibold text-gray-900 capitalize dark:text-white">
                                        {transaction?.plan_name ||
                                            transaction?.type?.replace(
                                                '_',
                                                ' ',
                                            ) ||
                                            '-'}
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-500 dark:text-gray-400">
                                        Metode
                                    </span>
                                    <span className="font-semibold text-gray-900 uppercase dark:text-white">
                                        {transaction?.payment_method ===
                                        'midtrans'
                                            ? 'ONLINE'
                                            : transaction?.payment_method ||
                                              'CASH'}
                                    </span>
                                </div>
                                <Separator className="dark:bg-gray-700" />
                                <div className="flex justify-between text-lg font-bold">
                                    <span className="text-gray-900 dark:text-white">
                                        Total
                                    </span>
                                    <span className="text-green-600 dark:text-green-400">
                                        Rp{' '}
                                        {transaction?.total_amount?.toLocaleString(
                                            'id-ID',
                                        )}
                                    </span>
                                </div>
                            </div>

                            {/* Banner Pending — muncul jika status masih pending */}
                            {!isCompleted && (
                                <motion.div
                                    initial={{ opacity: 0, y: -8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-900/20"
                                >
                                    <div className="flex items-start gap-3">
                                        <Clock className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
                                        <div className="flex-1">
                                            <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">
                                                Pembayaran sedang diverifikasi
                                            </p>
                                            <p className="mt-0.5 text-xs text-amber-700 dark:text-amber-400">
                                                Jika kamu sudah membayar, klik tombol di bawah untuk sinkronkan status.
                                            </p>
                                            <button
                                                onClick={syncStatus}
                                                disabled={syncing}
                                                className="mt-2 flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700 disabled:opacity-60"
                                            >
                                                {syncing
                                                    ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                                    : <RefreshCw className="h-3.5 w-3.5" />}
                                                {syncing ? 'Mengecek...' : 'Sinkron Status Pembayaran'}
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            {/* Actions */}
                            <div className="grid grid-cols-2 gap-3">
                                <Button
                                    onClick={handlePrint}
                                    className="h-12 w-full gap-2 bg-gray-900 hover:bg-gray-800 dark:bg-white dark:text-black dark:hover:bg-gray-200"
                                >
                                    <Printer className="h-4 w-4" />
                                    Cetak Struk
                                </Button>
                                <Button
                                    asChild
                                    variant="outline"
                                    className="h-12 w-full gap-2"
                                >
                                    <Link href={getRedirectLink()}>
                                        Selesai
                                        <ArrowRight className="h-4 w-4" />
                                    </Link>
                                </Button>
                            </div>

                            {/* Secondary Actions */}
                            <div className="mt-4 flex justify-center gap-6">
                                <button
                                    onClick={handleCopyInvoice}
                                    className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                                >
                                    <Copy className="h-4 w-4" />
                                    {copied ? 'Tersalin' : 'Salin Kode'}
                                </button>
                                <button
                                    onClick={handleShare}
                                    className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                                >
                                    <Share2 className="h-4 w-4" />
                                    Bagikan
                                </button>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>
            </div>
        </AppLayout>
    );
}
