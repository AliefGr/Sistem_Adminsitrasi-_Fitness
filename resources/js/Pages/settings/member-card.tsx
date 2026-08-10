import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle, Download, QrCode } from 'lucide-react';
import { Head, usePage } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { type BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Kartu Member',
        href: '/settings/member-card',
    },
];

export default function MemberCardPage() {
    const { member } = usePage<any>().props;

    const handleDownloadCard = () => {
        window.open('/settings/member-card/download', '_blank');
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Kartu Member" />

            <SettingsLayout>
                <div className="flex flex-col space-y-8">
                    <div className="space-y-2">
                        <h2 className="text-lg font-semibold text-foreground">Kartu Member Digital</h2>
                        <p className="text-sm text-muted-foreground">Unduh kartu member Anda untuk digunakan di lokasi.</p>
                    </div>

                    <Card className="border-none shadow-none bg-transparent">
                        <CardContent className="p-0">
                            <div className="space-y-6">
                                <div className="flex justify-center">
                                    <div className="relative w-full max-w-[350px] rounded-xl overflow-hidden shadow-2xl aspect-[85.6/53.98]">
                                        <img 
                                            src="/images/member-card/front.png" 
                                            alt="Member Card" 
                                            className="absolute inset-0 w-full h-full object-cover"
                                        />
                                        <div className="relative h-full p-5 flex flex-col justify-between z-10">
                                            <div className="flex justify-between items-start">
                                                <div className="bg-black/20 backdrop-blur-sm px-2 py-1 rounded">
                                                    <p className="text-white font-bold text-[10px] tracking-widest uppercase">BANDY GYM</p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-white/90 font-bold text-[14px] drop-shadow-md uppercase truncate max-w-[180px]">{member.name}</p>
                                                    <p className="text-white/70 text-[9px] tracking-widest uppercase font-semibold">Member</p>
                                                </div>
                                            </div>
                                            
                                            <div className="flex justify-between items-end">
                                                <div>
                                                    <p className="text-white/60 text-[8px] uppercase font-bold tracking-tighter">Bergabung</p>
                                                    <p className="text-white font-mono text-[11px] font-bold">{member.join_date}</p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-white/60 text-[8px] uppercase font-bold tracking-tighter">ID Member</p>
                                                    <p className="text-white font-mono text-[12px] font-bold tracking-wider">{member.member_code}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {member.qr_code_url && (
                                    <div className="flex flex-col items-center gap-3">
                                        <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                            <QrCode className="h-3.5 w-3.5" />
                                            QR Code Check-In
                                        </div>
                                        <div className="rounded-xl border-2 border-dashed border-muted bg-white p-4 shadow-sm">
                                            <img
                                                src={member.qr_code_url}
                                                alt="QR Code"
                                                className="h-40 w-40 object-contain"
                                            />
                                        </div>
                                        <p className="text-[10px] text-muted-foreground text-center max-w-[250px]">
                                            Tunjukkan QR code ini di resepsionis untuk check-in cepat
                                        </p>
                                    </div>
                                )}

                                <Alert className="bg-orange-50 border-orange-200 text-orange-800 rounded-2xl dark:bg-orange-950/30 dark:border-orange-900 dark:text-orange-300">
                                    <CheckCircle className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                                    <AlertDescription className="text-xs">
                                        Kartu digital Anda siap digunakan. Unduh versi PDF untuk pencetakan kartu fisik yang berkualitas tinggi.
                                    </AlertDescription>
                                </Alert>

                                <div className="flex gap-3">
                                    <Button onClick={handleDownloadCard} className="flex-1 rounded-xl shadow-sm bg-orange-500 hover:bg-orange-600">
                                        <Download className="mr-2 h-4 w-4" />
                                        Unduh Kartu (PDF)
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </SettingsLayout>
        </AppLayout>
    );
}
