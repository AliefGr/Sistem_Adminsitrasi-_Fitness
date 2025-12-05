// resources/js/components/kasir/DailyVisitorTab.tsx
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
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useForm } from '@inertiajs/react';
import { Calendar, DollarSign, Users } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

export default function DailyVisitorTab() {
    const [visitorData, setVisitorData] = useState({
        name: '',
        phone: '',
        payment_method: 'cash',
    });

    const { post, processing } = useForm();

    const handleCheckIn = () => {
        if (!visitorData.name.trim()) {
            toast.error('Harap masukkan nama visitor');
            return;
        }

        post('/daily-visitors/checkin', {
            data: {
                ...visitorData,
                payment_amount: 50000,
                visit_date: new Date().toISOString().split('T')[0],
            },
            onSuccess: () => {
                toast.success('Daily visitor check-in berhasil!');
                setVisitorData({
                    name: '',
                    phone: '',
                    payment_method: 'cash',
                });
            },
            onError: () => {
                toast.error('Check-in gagal');
            },
        });
    };

    return (
        <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
            {/* Visitor Information */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Users className="h-5 w-5" />
                        Daily Visitor Information
                    </CardTitle>
                    <CardDescription>
                        Input data visitor (optional) untuk daily pass
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="visitorName">
                            Nama Visitor (Optional)
                        </Label>
                        <Input
                            id="visitorName"
                            value={visitorData.name}
                            onChange={(e) =>
                                setVisitorData({
                                    ...visitorData,
                                    name: e.target.value,
                                })
                            }
                            placeholder="Nama visitor..."
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="visitorPhone">
                            Nomor HP (Optional)
                        </Label>
                        <Input
                            id="visitorPhone"
                            value={visitorData.phone}
                            onChange={(e) =>
                                setVisitorData({
                                    ...visitorData,
                                    phone: e.target.value,
                                })
                            }
                            placeholder="081234567890"
                        />
                    </div>
                </CardContent>
            </Card>

            {/* Payment Information */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <DollarSign className="h-5 w-5" />
                        Payment Details
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="rounded-lg border border-orange-200 bg-orange-50 p-4">
                        <div className="text-center">
                            <p className="text-2xl font-bold text-orange-800">
                                Rp 50,000
                            </p>
                            <p className="text-orange-700">Daily Pass</p>
                            <p className="mt-1 text-sm text-orange-600">
                                Akses harian, semua fasilitas
                            </p>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <Label>Payment Method</Label>
                        <RadioGroup
                            value={visitorData.payment_method}
                            onValueChange={(value) =>
                                setVisitorData({
                                    ...visitorData,
                                    payment_method: value,
                                })
                            }
                            className="flex gap-4"
                        >
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem value="cash" id="cash" />
                                <Label
                                    htmlFor="cash"
                                    className="cursor-pointer"
                                >
                                    Cash
                                </Label>
                            </div>
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem
                                    value="transfer"
                                    id="transfer"
                                />
                                <Label
                                    htmlFor="transfer"
                                    className="cursor-pointer"
                                >
                                    Transfer
                                </Label>
                            </div>
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem value="e_money" id="e_money" />
                                <Label
                                    htmlFor="e_money"
                                    className="cursor-pointer"
                                >
                                    E-money
                                </Label>
                            </div>
                        </RadioGroup>
                    </div>
                </CardContent>
            </Card>

            {/* Action Button */}
            <Button
                onClick={handleCheckIn}
                disabled={processing}
                className="w-full"
                size="lg"
            >
                {processing ? (
                    <>⏳ Processing...</>
                ) : (
                    <>🎫 Process Daily Pass - Rp 50,000</>
                )}
            </Button>

            {/* Information */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-sm">
                        <Calendar className="h-4 w-4" />
                        Daily Visitor Info
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm text-muted-foreground">
                    <p>
                        • <strong>Daily Pass</strong> berlaku untuk 1 hari
                    </p>
                    <p>
                        • Visitor <strong>tidak dapat kartu member</strong>
                    </p>
                    <p>
                        • Data visitor <strong>disimpan sementara</strong>
                    </p>
                    <p>
                        • Untuk akses berikutnya, <strong>bayar lagi</strong>
                    </p>
                    <p>
                        • Bisa <strong>upgrade ke member</strong> kapan saja
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}
