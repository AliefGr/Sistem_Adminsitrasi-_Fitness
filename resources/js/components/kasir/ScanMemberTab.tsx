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
import { useForm } from '@inertiajs/react';
import { Scan, UserCheck, UserX } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

interface Member {
    id: string;
    member_code: string;
    name: string;
    email: string;
    status: string;
    membership_expiry: string;
    membership_plan: {
        name: string;
    };
    trainer?: {
        name: string;
    };
}

export default function ScanMemberTab() {
    const [scanResult, setScanResult] = useState<Member | null>(null);
    const [scanning, setScanning] = useState(false);

    const { data, setData, post, processing, errors } = useForm({
        card_number: '',
        member_code: '',
    });

    const handleScan = (e: React.FormEvent) => {
        e.preventDefault();
        setScanning(true);

        post('/members/scan', {
            preserveScroll: true,
            onSuccess: (page) => {
                setScanResult(page.props.member);
                setScanning(false);
            },
            onError: () => {
                toast.error('Member tidak ditemukan');
                setScanning(false);
            },
        });
    };

    const handleCheckIn = (memberId: string) => {
        post(`/members/${memberId}/check-in`, {
            onSuccess: () => {
                toast.success('Check-in berhasil!');
                setScanResult(null);
                setData('card_number', '');
                setData('member_code', '');
            },
            onError: () => {
                toast.error('Check-in gagal');
            },
        });
    };

    const isMemberActive = (member: Member) => {
        return (
            member.status === 'active' &&
            new Date(member.membership_expiry) > new Date()
        );
    };

    const daysUntilExpiry = (expiryDate: string) => {
        return Math.ceil(
            (new Date(expiryDate).getTime() - new Date().getTime()) /
                (1000 * 60 * 60 * 24),
        );
    };

    return (
        <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
            {/* Scan Input */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Scan className="h-5 w-5" />
                        Scan Member Card
                    </CardTitle>
                    <CardDescription>
                        Scan barcode atau input member code manual
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleScan} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="scanInput">
                                Card Number / Member Code
                            </Label>
                            <Input
                                id="scanInput"
                                value={data.card_number || data.member_code}
                                onChange={(e) => {
                                    setData('card_number', e.target.value);
                                    setData('member_code', e.target.value);
                                }}
                                placeholder="Scan kartu atau input member code..."
                                className="py-3 text-center text-lg"
                                autoFocus
                                disabled={processing}
                            />
                            {errors.card_number && (
                                <p className="text-sm text-red-600">
                                    {errors.card_number}
                                </p>
                            )}
                        </div>

                        <Button
                            type="submit"
                            className="w-full"
                            disabled={processing || scanning}
                            size="lg"
                        >
                            {scanning ? (
                                <>🔍 Scanning...</>
                            ) : processing ? (
                                <>⏳ Processing...</>
                            ) : (
                                <>📱 Scan Member Card</>
                            )}
                        </Button>
                    </form>
                </CardContent>
            </Card>

            {/* Scan Result */}
            {scanResult && (
                <Card
                    className={
                        isMemberActive(scanResult)
                            ? 'border-green-200 bg-green-50'
                            : 'border-red-200 bg-red-50'
                    }
                >
                    <CardContent className="pt-6">
                        <div className="flex items-start gap-4">
                            <div
                                className={`rounded-full p-3 ${
                                    isMemberActive(scanResult)
                                        ? 'bg-green-100 text-green-600'
                                        : 'bg-red-100 text-red-600'
                                }`}
                            >
                                {isMemberActive(scanResult) ? (
                                    <UserCheck className="h-6 w-6" />
                                ) : (
                                    <UserX className="h-6 w-6" />
                                )}
                            </div>

                            <div className="flex-1">
                                <div className="mb-3 flex items-center gap-2">
                                    <h3 className="text-lg font-bold">
                                        {scanResult.name}
                                    </h3>
                                    <Badge
                                        variant={
                                            isMemberActive(scanResult)
                                                ? 'default'
                                                : 'destructive'
                                        }
                                    >
                                        {isMemberActive(scanResult)
                                            ? 'ACTIVE'
                                            : 'INACTIVE'}
                                    </Badge>
                                </div>

                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <span className="text-gray-600">
                                            Member ID:
                                        </span>
                                        <p className="font-medium">
                                            {scanResult.member_code}
                                        </p>
                                    </div>
                                    <div>
                                        <span className="text-gray-600">
                                            Plan:
                                        </span>
                                        <p className="font-medium">
                                            {scanResult.membership_plan.name}
                                        </p>
                                    </div>
                                    <div>
                                        <span className="text-gray-600">
                                            Expiry:
                                        </span>
                                        <p className="font-medium">
                                            {new Date(
                                                scanResult.membership_expiry,
                                            ).toLocaleDateString('id-ID')}
                                        </p>
                                    </div>
                                    <div>
                                        <span className="text-gray-600">
                                            Days Left:
                                        </span>
                                        <p
                                            className={`font-medium ${
                                                daysUntilExpiry(
                                                    scanResult.membership_expiry,
                                                ) <= 7
                                                    ? 'text-red-600'
                                                    : ''
                                            }`}
                                        >
                                            {daysUntilExpiry(
                                                scanResult.membership_expiry,
                                            )}
                                        </p>
                                    </div>
                                </div>

                                {scanResult.trainer && (
                                    <div className="mt-2">
                                        <span className="text-gray-600">
                                            Trainer:
                                        </span>
                                        <p className="font-medium">
                                            {scanResult.trainer.name}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="mt-6 flex gap-3">
                            {isMemberActive(scanResult) ? (
                                <Button
                                    onClick={() => handleCheckIn(scanResult.id)}
                                    className="flex-1"
                                    disabled={processing}
                                    size="lg"
                                >
                                    ✅ Check-in Member
                                </Button>
                            ) : (
                                <Button
                                    onClick={() =>
                                        (window.location.href = `/kasir?tab=renew&member_id=${scanResult.id}`)
                                    }
                                    className="flex-1 bg-red-600 hover:bg-red-700"
                                    size="lg"
                                >
                                    💳 Renew Membership
                                </Button>
                            )}

                            <Button
                                variant="outline"
                                onClick={() =>
                                    (window.location.href = `/members/${scanResult.id}`)
                                }
                                size="lg"
                            >
                                👤 View Profile
                            </Button>
                        </div>

                        {!isMemberActive(scanResult) && (
                            <div className="mt-4 rounded-lg border border-red-200 bg-red-100 p-3">
                                <p className="text-center text-sm text-red-800">
                                    ⚠️ Membership telah berakhir. Silakan renew
                                    untuk mengaktifkan kembali.
                                </p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            )}

            {/* Quick Tips */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-sm">Tips Cepat</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm text-muted-foreground">
                    <p>
                        • <strong>Fokuskan kursor</strong> di input field untuk
                        scan cepat
                    </p>
                    <p>
                        • Gunakan <strong>barcode scanner</strong> untuk input
                        otomatis
                    </p>
                    <p>
                        • Member bisa input <strong>member code</strong> jika
                        lupa bawa kartu
                    </p>
                    <p>
                        • Tekan <strong>Enter</strong> untuk scan setelah input
                        manual
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}
