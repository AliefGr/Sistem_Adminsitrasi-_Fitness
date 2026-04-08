// resources/js/Pages/Member/MemberCard.tsx
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import axios from 'axios';
import { CheckCircle, Download, QrCode } from 'lucide-react';
import { useEffect, useState } from 'react';

interface MemberCardProps {
    member: {
        name: string;
        member_code: string;
        join_date: string;
        membership_expiry?: string;
        photo_url?: string;
    };
}

export default function MemberCard({ member }: MemberCardProps) {
    const [qrCode, setQrCode] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        axios
            .get('/member/card-data')
            .then((res) => {
                if (res.data.success) {
                    setQrCode(res.data.qr_code);
                }
            })
            .catch((err) => console.error('Failed to load card data:', err))
            .finally(() => setLoading(false));
    }, []);

    const handleDownloadCard = () => {
        window.open('/member/profile/download-card', '_blank');
    };

    if (loading) {
        return (
            <Card>
                <CardContent className="p-6">
                    <Skeleton className="aspect-[1.586/1] w-full rounded-xl" />
                    <div className="mt-4">
                        <Skeleton className="h-10 w-full" />
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <QrCode className="h-5 w-5" />
                    Digital Member Card
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-6">
                    {/* Preview Kartu Member */}
                    <div className="relative mx-auto max-w-[400px] overflow-hidden rounded-xl shadow-2xl">
                        {/* Front Card */}
                        <div className="relative aspect-[1.586/1] bg-gradient-to-br from-yellow-400 to-yellow-600">
                            <div className="absolute inset-0 p-4 text-white">
                                <div className="flex h-full flex-col justify-between">
                                    <div className="text-right">
                                        <h3 className="text-lg font-bold uppercase">
                                            {member.name}
                                        </h3>
                                    </div>
                                    <div className="flex items-end justify-between">
                                        <div>
                                            <p className="text-xs opacity-80">
                                                Member Since
                                            </p>
                                            <p className="font-bold">
                                                {member.join_date}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-xs opacity-80">
                                                Code
                                            </p>
                                            <p className="font-mono font-bold">
                                                {member.member_code}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Back Card */}
                        <div className="relative aspect-[1.586/1] bg-gradient-to-br from-gray-800 to-gray-900">
                            <div className="absolute inset-0 p-4 text-white">
                                <div className="flex h-full flex-col justify-between">
                                    <div className="text-right">
                                        <h3 className="text-lg font-bold text-yellow-400">
                                            {member.name}
                                        </h3>
                                    </div>
                                    <div className="flex items-end justify-between">
                                        <div>
                                            <p className="text-xs opacity-80">
                                                Valid Until
                                            </p>
                                            <p className="font-bold text-yellow-400">
                                                {member.membership_expiry ||
                                                    'Lifetime'}
                                            </p>
                                        </div>
                                        <div className="h-16 w-16 rounded-lg bg-white p-1">
                                            {qrCode ? (
                                                <img
                                                    src={qrCode}
                                                    alt="QR Code"
                                                    className="h-full w-full"
                                                />
                                            ) : (
                                                <div className="h-full w-full bg-gray-300"></div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Info Card */}
                    <Alert>
                        <CheckCircle className="h-4 w-4" />
                        <AlertDescription>
                            Your digital member card is ready. Download the PDF
                            version for physical printing.
                        </AlertDescription>
                    </Alert>

                    {/* Action Buttons */}
                    <div className="flex gap-3">
                        <Button onClick={handleDownloadCard} className="flex-1">
                            <Download className="mr-2 h-4 w-4" />
                            Download PDF Card
                        </Button>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
