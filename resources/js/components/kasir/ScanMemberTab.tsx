// resources/js/components/kasir/ScanMemberTab.tsx
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { router, useForm } from '@inertiajs/react';
import {
    AlertTriangle,
    Calendar,
    Camera,
    CheckCircle,
    Clock,
    CreditCard,
    RefreshCw,
    User,
    XCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { route } from 'ziggy-js';

interface ScanMemberTabProps {
    todayMemberCheckins?: any[];
    flash?: any;
    member_info?: any;
    checkin_info?: any;
    scan_success?: string;
    scan_error?: string;
    scan_warning?: string; 
    checkin_count_today?: number; 
}

export default function ScanMemberTab({
    todayMemberCheckins = [],
    flash = {},
    member_info = null,
    checkin_info = null,
    scan_success = '',
    scan_error = '',
    scan_warning = '', 
    checkin_count_today = 0, 
}: ScanMemberTabProps) {
    // Form untuk validate card
    const {
        data: validateData,
        setData: setValidateData,
        post: validatePost,
        processing: validating,
    } = useForm({
        card_number: '',
    });

    // Debug
    console.log('🎯 SCAN TAB RECEIVED PROPS:', {
        member_info,
        scan_success,
        scan_error,
        todayMemberCheckins,
    });

    // Form untuk check-in
    const {
        data: checkinData,
        setData: setCheckinData,
        post: checkinPost,
        processing: checkingIn,
        reset: resetCheckin,
    } = useForm({
        member_id: member_info?.id || '',
        card_number: member_info?.card_number || '',
        check_in_method: 'manual',
        notes: '',
    });

    const [scanMethod, setScanMethod] = useState<'manual' | 'qr'>('manual');

     useEffect(() => {
         if (member_info) {
             setCheckinData({
                 member_id: member_info.id,
                 card_number: member_info.card_number,
                 check_in_method: 'manual',
                 notes: '',
             });
         }
     }, [member_info]);

    // Handle validate card
    const handleValidate = (e: React.FormEvent) => {
        e.preventDefault();

        validatePost(route('scan.validate'), {
            // ❌ HAPUS: preserveScroll & preserveState
            // ✅ Biarkan Inertia update props secara penuh

            onSuccess: (page) => {
                console.log('✅ Success:', page.props);

                // Cek apakah ada member_info di response
                if (page.props.member_info) {
                    toast.success('Member ditemukan!');
                } else if (page.props.scan_error) {
                    toast.error(page.props.scan_error);
                }

                // Reset card number input
                setValidateData('card_number', '');
            },

            onError: (errors) => {
                console.log('❌ Errors:', errors);
                toast.error('Validasi gagal');
            },
        });
    };

    // Handle check-in
    const handleCheckIn = (e: React.FormEvent) => {
        e.preventDefault();

        if (!checkinData.member_id) {
            toast.error('Tidak ada member yang divalidasi');
            return;
        }

        console.log('🔍 Submitting check-in:', checkinData);

        checkinPost(route('scan.checkin'), {
            // ✅ Ini OK karena kita hanya scroll, bukan replace data
            preserveScroll: true,

            onSuccess: (page) => {
                console.log('✅ Check-in success:', page.props);
                toast.success('Check-in berhasil!');

                // Reset form setelah success
                resetCheckin();
            },

            onError: (errors) => {
                console.error('❌ Check-in error:', errors);
                toast.error(
                    'Check-in gagal: ' + (errors.message || 'Unknown error'),
                );
            },
        });
    };

    // Handle clear scan
    // Handle clear scan
    const handleClearScan = () => {
        router.post(
            route('scan.clear'),
            {},
            {
                onSuccess: () => {
                    toast.info('Scan data cleared');
                    setValidateData('card_number', '');
                    resetCheckin();
                },
            },
        );
    };

    // Status badge color
    const getStatusColor = (status: string) => {
        switch (status) {
            case 'active':
                return 'bg-green-100 text-green-800';
            case 'inactive':
                return 'bg-gray-100 text-gray-800';
            case 'suspended':
                return 'bg-red-100 text-red-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    // Expiry badge color
    const getExpiryColor = (days: number) => {
        if (days === null || days === undefined)
            return 'bg-gray-100 text-gray-800';
        if (days > 30) return 'bg-green-100 text-green-800';
        if (days > 7) return 'bg-blue-100 text-blue-800';
        if (days > 0) return 'bg-yellow-100 text-yellow-800';
        return 'bg-red-100 text-red-800';
    };

    // Di ScanMemberTab.tsx, sebelum return
    console.log('=== DEBUG SCAN ===');
    console.log('Member info exists?', !!member_info);
    console.log('Member info:', member_info);
    console.log('Is active?', member_info?.is_active);
    console.log('Is expired?', member_info?.is_expired);
    console.log(
        'Can check-in?',
        member_info?.is_active && !member_info?.is_expired,
    );

    return (
        <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
            {/* Flash Messages */}
            {scan_success && (
                <div className="rounded border border-green-400 bg-green-50 px-4 py-3 text-green-700">
                    <div className="flex items-center gap-2">
                        <CheckCircle className="h-5 w-5" />
                        <strong>{scan_success}</strong>
                    </div>
                </div>
            )}

            {scan_warning && (
                <div className="rounded border border-yellow-400 bg-yellow-50 px-4 py-3 text-yellow-700">
                    <div className="flex items-center gap-2">
                        <AlertTriangle className="h-5 w-5" />
                        <strong>{scan_warning}</strong>
                    </div>
                    {checkin_count_today > 1 && (
                        <p className="mt-2 text-sm">
                            Sudah check-in {checkin_count_today}x hari ini.
                            Pastikan ini bukan penyalahgunaan kartu!
                        </p>
                    )}
                </div>
            )}

            {scan_error && (
                <div className="rounded border border-red-400 bg-red-50 px-4 py-3 text-red-700">
                    <div className="flex items-center gap-2">
                        <XCircle className="h-5 w-5" />
                        <strong>{scan_error}</strong>
                    </div>
                </div>
            )}

            {/* Check-in Success Info */}
            {checkin_info && (
                <Card className="border-green-200 bg-green-50">
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="font-bold text-green-800">
                                    ✅ Check-in Recorded
                                </h3>
                                <p className="text-sm text-green-600">
                                    {checkin_info.member_name} -{' '}
                                    {checkin_info.time} ({checkin_info.method})
                                </p>
                            </div>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleClearScan}
                            >
                                <RefreshCw className="mr-2 h-4 w-4" />
                                Scan Baru
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            )}

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* Left Column: Scan & Validation */}
                <div className="space-y-6">
                    {/* Scan Method */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Camera className="h-5 w-5" />
                                Scan Member Card
                            </CardTitle>
                            <CardDescription>
                                Scan kartu member menggunakan QR scanner atau
                                input manual
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Tabs
                                value={scanMethod}
                                onValueChange={(v: any) => setScanMethod(v)}
                            >
                                <TabsList className="grid w-full grid-cols-2">
                                    <TabsTrigger value="manual">
                                        <CreditCard className="mr-2 h-4 w-4" />
                                        Manual Input
                                    </TabsTrigger>
                                    <TabsTrigger value="qr" disabled>
                                        <Camera className="mr-2 h-4 w-4" />
                                        QR Scanner (Coming Soon)
                                    </TabsTrigger>
                                </TabsList>

                                <TabsContent
                                    value="manual"
                                    className="space-y-4 pt-4"
                                >
                                    <form onSubmit={handleValidate}>
                                        <div className="space-y-4">
                                            <div>
                                                <Label htmlFor="card_number">
                                                    Nomor Kartu Member
                                                </Label>
                                                <Input
                                                    id="card_number"
                                                    placeholder="Masukkan nomor kartu (BG123456)"
                                                    value={
                                                        validateData.card_number
                                                    }
                                                    onChange={(e) =>
                                                        setValidateData(
                                                            'card_number',
                                                            e.target.value.toUpperCase(),
                                                        )
                                                    }
                                                    className="font-mono text-lg"
                                                    disabled={validating}
                                                />
                                            </div>
                                            <Button
                                                type="submit"
                                                disabled={validating}
                                                className="w-full"
                                            >
                                                {validating
                                                    ? 'Validating...'
                                                    : 'Validate Card'}
                                            </Button>
                                        </div>
                                    </form>
                                </TabsContent>

                                <TabsContent value="qr" className="pt-4">
                                    <div className="py-8 text-center text-gray-500">
                                        <Camera className="mx-auto mb-4 h-12 w-12 opacity-50" />
                                        <p>QR Scanner coming soon...</p>
                                        <p className="mt-2 text-sm">
                                            Gunakan manual input untuk sekarang
                                        </p>
                                    </div>
                                </TabsContent>
                            </Tabs>
                        </CardContent>
                    </Card>

                    {/* Check-in Form */}
                    {member_info && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <CheckCircle className="h-5 w-5" />
                                    Check-in Member
                                </CardTitle>
                                <CardDescription>
                                    Konfirmasi check-in untuk member yang sudah
                                    divalidasi
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={handleCheckIn}>
                                    <div className="space-y-4">
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <Label>Method</Label>
                                                <select
                                                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                                    value={
                                                        checkinData.check_in_method
                                                    }
                                                    onChange={(e) =>
                                                        setCheckinData(
                                                            'check_in_method',
                                                            e.target.value,
                                                        )
                                                    }
                                                >
                                                    <option value="manual">
                                                        Manual
                                                    </option>
                                                    <option value="scan">
                                                        Scan
                                                    </option>
                                                    <option value="qr">
                                                        QR
                                                    </option>
                                                </select>
                                            </div>
                                            <div>
                                                <Label>Card Number</Label>
                                                <Input
                                                    value={
                                                        checkinData.card_number
                                                    }
                                                    readOnly
                                                    className="bg-gray-50 font-mono"
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <Label htmlFor="notes">
                                                Catatan (Opsional)
                                            </Label>
                                            <Textarea
                                                id="notes"
                                                placeholder="Tambahkan catatan jika perlu..."
                                                value={checkinData.notes}
                                                onChange={(e) =>
                                                    setCheckinData(
                                                        'notes',
                                                        e.target.value,
                                                    )
                                                }
                                                rows={2}
                                            />
                                        </div>

                                        <input
                                            type="hidden"
                                            name="member_id"
                                            value={checkinData.member_id}
                                        />

                                        <Button
                                            type="submit"
                                            disabled={
                                                checkingIn ||
                                                !member_info?.is_active ||
                                                member_info?.is_expired
                                            }
                                            className="w-full"
                                        >
                                            {checkingIn
                                                ? 'Processing...'
                                                : '✅ Check-in Member'}
                                        </Button>

                                        {(!member_info?.is_active ||
                                            member_info?.is_expired) && (
                                            <p className="text-center text-sm text-red-500">
                                                Member tidak dapat check-in
                                                (tidak aktif atau expired)
                                            </p>
                                        )}
                                    </div>
                                </form>
                            </CardContent>
                        </Card>
                    )}
                </div>

                {/* Right Column: Member Info & Today's Check-ins */}
                <div className="space-y-6">
                    {/* Member Info Display */}
                    {member_info && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <User className="h-5 w-5" />
                                    Member Information
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <div className="flex items-start gap-4">
                                        {member_info.photo_url && (
                                            <img
                                                src={member_info.photo_url}
                                                alt={member_info.name}
                                                className="h-16 w-16 rounded-full border object-cover"
                                            />
                                        )}
                                        <div className="flex-1">
                                            <h3 className="text-lg font-bold">
                                                {member_info.name}
                                            </h3>
                                            <p className="text-sm text-gray-600">
                                                ID: {member_info.member_code} •{' '}
                                                {member_info.phone}
                                            </p>
                                            <div className="mt-2 flex gap-2">
                                                <Badge
                                                    className={getStatusColor(
                                                        member_info.status,
                                                    )}
                                                >
                                                    {member_info.status}
                                                </Badge>
                                                <Badge
                                                    className={getExpiryColor(
                                                        member_info.days_until_expiry,
                                                    )}
                                                >
                                                    {member_info.is_expired
                                                        ? 'EXPIRED'
                                                        : `${member_info.days_until_expiry} days left`}
                                                </Badge>
                                                <Badge variant="outline">
                                                    {
                                                        member_info.membership_plan_name
                                                    }
                                                </Badge>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                        <div>
                                            <p className="font-medium">
                                                Membership Expiry
                                            </p>
                                            <p>
                                                {member_info.membership_expiry_formatted ||
                                                    'N/A'}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="font-medium">
                                                Last Check-in
                                            </p>
                                            <p>
                                                {member_info.last_checkin_formatted ||
                                                    'Never'}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="font-medium">
                                                Card Number
                                            </p>
                                            <p className="font-mono">
                                                {member_info.card_number}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="font-medium">
                                                Status
                                            </p>
                                            <p>
                                                {member_info.is_active
                                                    ? '✅ Active'
                                                    : '❌ Inactive'}
                                            </p>
                                        </div>
                                    </div>

                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={handleClearScan}
                                        className="w-full"
                                    >
                                        <RefreshCw className="mr-2 h-4 w-4" />
                                        Clear & Scan Baru
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* Today's Member Check-ins */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Clock className="h-5 w-5" />
                                Today's Member Check-ins (
                                {todayMemberCheckins.length})
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {todayMemberCheckins.length > 0 ? (
                                <div className="max-h-60 space-y-2 overflow-y-auto">
                                    {todayMemberCheckins.map((checkin: any) => (
                                        <div
                                            key={checkin.id}
                                            className="flex items-center justify-between border-b pb-2 last:border-0"
                                        >
                                            <div>
                                                <p className="font-medium">
                                                    {checkin.member_name}
                                                </p>
                                                <p className="text-sm text-gray-600">
                                                    ID: {checkin.member_code} •{' '}
                                                    {checkin.method}
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-bold">
                                                    {
                                                        checkin.check_in_time_formatted
                                                    }
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                    by {checkin.staff_name}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="py-8 text-center text-gray-500">
                                    <Calendar className="mx-auto mb-4 h-12 w-12 opacity-50" />
                                    <p>Belum ada check-in member hari ini</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
