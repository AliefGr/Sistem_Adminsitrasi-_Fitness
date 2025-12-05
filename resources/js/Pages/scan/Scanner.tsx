// resources/js/components/scan/Scanner.tsx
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
import { useForm } from '@inertiajs/react';
import { Scan, UserCheck, UserX } from 'lucide-react';
import { useRef, useState } from 'react';
import { toast } from 'sonner';

export default function MemberScanner() {
    const [scanResult, setScanResult] = useState(null);
    const [scanning, setScanning] = useState(false);
    const inputRef = useRef(null);

    const { data, setData, post, processing, errors } = useForm({
        card_number: '',
        qr_code: '',
    });

    const handleScan = (e: React.FormEvent) => {
        e.preventDefault();
        setScanning(true);

        post('/members/scan', {
            onSuccess: (page) => {
                setScanResult(page.props.member);
                setScanning(false);
            },
            onError: () => {
                toast.error('Member not found');
                setScanning(false);
            },
        });
    };

    const handleCheckIn = (memberId: number) => {
        post(`/members/${memberId}/check-in`, {
            onSuccess: () => {
                toast.success('Check-in successful!');
                setScanResult(null);
                setData('card_number', '');
                setData('qr_code', '');
                inputRef.current?.focus();
            },
            onError: () => {
                toast.error('Check-in failed');
            },
        });
    };

    const isMemberActive = (member: any) => {
        return (
            member.status === 'active' &&
            new Date(member.membership_expiry) > new Date()
        );
    };

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Scan className="h-5 w-5" />
                        Member Scanner
                    </CardTitle>
                    <CardDescription>
                        Scan member card or enter card number manually
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleScan} className="space-y-4">
                        <div className="space-y-2">
                            <Input
                                ref={inputRef}
                                type="text"
                                value={data.card_number || data.qr_code}
                                onChange={(e) => {
                                    setData('card_number', e.target.value);
                                    setData('qr_code', e.target.value);
                                }}
                                placeholder="Scan card or enter member ID..."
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
                        >
                            {scanning ? (
                                <>🔍 Scanning...</>
                            ) : processing ? (
                                <>⏳ Processing...</>
                            ) : (
                                <>📱 Scan Member</>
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
                                <div className="mb-2 flex items-center gap-2">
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
                                            ).toLocaleDateString()}
                                        </p>
                                    </div>
                                    <div>
                                        <span className="text-gray-600">
                                            Days Left:
                                        </span>
                                        <p className="font-medium">
                                            {Math.ceil(
                                                (new Date(
                                                    scanResult.membership_expiry,
                                                ).getTime() -
                                                    new Date().getTime()) /
                                                    (1000 * 60 * 60 * 24),
                                            )}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="mt-4 flex gap-3">
                            {isMemberActive(scanResult) ? (
                                <Button
                                    onClick={() => handleCheckIn(scanResult.id)}
                                    className="flex-1"
                                    disabled={processing}
                                >
                                    ✅ Check-in Member
                                </Button>
                            ) : (
                                <Button
                                    onClick={() =>
                                        (window.location.href = `/payments/create?member_id=${scanResult.id}`)
                                    }
                                    className="flex-1 bg-red-600 hover:bg-red-700"
                                >
                                    💳 Renew Membership
                                </Button>
                            )}

                            <Button
                                variant="outline"
                                onClick={() =>
                                    (window.location.href = `/members/${scanResult.id}`)
                                }
                            >
                                👤 View Profile
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
