// resources/js/components/kasir/ScanMemberTab.tsx
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'; // 🔥 NEW: Dialog/Modal
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { TooltipProvider } from '@/components/ui/tooltip';
import { router, useForm, usePage } from '@inertiajs/react';
import { AnimatePresence, motion } from 'framer-motion';
import {
    Activity,
    Camera,
    CameraOff,
    CheckCircle,
    CheckSquare,
    CreditCard,
    Info,
    Loader2,
    QrCode,
    RefreshCw,
    Scan,
    ScanLine,
    UserCheck,
    XCircle,
    Zap,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { route } from 'ziggy-js';

// ZXing for QR
import { BrowserMultiFormatReader, Result } from '@zxing/library';
import Webcam from 'react-webcam';

interface PageProps {
    todayMemberCheckins?: any[];
    member_info?: any;
    checkin_info?: any;
    scan_success?: string;
    scan_error?: string;
    scan_warning?: string;
    checkin_count_today?: number;
    flash?: any;
}

// 🔥 BRAND COLOR CONSTANTS
const BRAND_COLORS = {
    primary: '#d3d622',
    primaryDark: '#b3b31a',
    primaryLight: '#f3f36a',
    secondary: '#4f46e5',
    success: '#10b981',
    warning: '#f59e0b',
    error: '#ef4444',
    background: '#fafafa',
};

export default function ScanMemberTab() {
    const page = usePage<PageProps>();
    const props = page.props;

    const [isScanning, setIsScanning] = useState(false);
    const [scanMethod, setScanMethod] = useState<'manual' | 'qr'>('manual');
    const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');
    const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
    const [lastScannedCode, setLastScannedCode] = useState<string>('');
    const [lastScanTime, setLastScanTime] = useState<number>(0);
    const [scanProgress, setScanProgress] = useState(0);
    const [pulseEffect, setPulseEffect] = useState(false);
    const [showMemberModal, setShowMemberModal] = useState(false); // 🔥 NEW: Modal state
    const [scanResult, setScanResult] = useState<any>(null); // 🔥 NEW: Store scan result

    const inputRef = useRef<HTMLInputElement>(null);
    const webcamRef = useRef<Webcam>(null);
    const codeReaderRef = useRef<BrowserMultiFormatReader | null>(null);

    // Form untuk validate card
    const {
        data: validateData,
        setData: setValidateData,
        post: validatePost,
        processing: validating,
        reset: resetValidate,
    } = useForm({
        card_number: '',
    });

    // Form untuk check-in
    const {
        data: checkinData,
        setData: setCheckinData,
        post: checkinPost,
        processing: checkingIn,
        reset: resetCheckin,
    } = useForm({
        member_id: props.member_info?.id || '',
        card_number: props.member_info?.card_number || '',
        check_in_method: 'manual',
        notes: '',
    });

    // 🔥 Handle QR Scan dengan Modal Popup
    const handleQRScan = async (qrDataRaw: string) => {
        const now = Date.now();

        // Debounce
        if (qrDataRaw === lastScannedCode && now - lastScanTime < 3000) {
            return;
        }

        setLastScannedCode(qrDataRaw);
        setLastScanTime(now);

        let cardNumber = qrDataRaw.trim();

        // Try to parse as JSON
        try {
            const qrData = JSON.parse(qrDataRaw);
            cardNumber = qrData.card_number || qrData.member_code || qrDataRaw;
        } catch {
            // Not JSON, use as is
        }

        // Stop scanner untuk efek visual
        stopQRScanner();

        // Tampilkan toast dengan animasi
        toast.custom((t) => (
            <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center gap-3 rounded-lg bg-gradient-to-r from-green-500 to-emerald-600 p-4 text-white shadow-xl"
            >
                <div className="animate-pulse">
                    <Scan className="h-6 w-6" />
                </div>
                <div>
                    <p className="font-bold">✅ QR Code Terdeteksi!</p>
                    <p className="text-sm opacity-90">
                        Memproses data member...
                    </p>
                </div>
            </motion.div>
        ));

        // Validasi ke backend
        setValidateData('card_number', cardNumber);

        validatePost(route('scan.validate'), {
            preserveScroll: true,
            onSuccess: (page) => {
                const { props: pageProps } = page as any;

                if (pageProps.member_info) {
                    // Simpan result dan tampilkan modal
                    setScanResult(pageProps.member_info);
                    setShowMemberModal(true);

                    // Update form checkin
                    setCheckinData({
                        member_id: pageProps.member_info.id,
                        card_number: pageProps.member_info.card_number,
                        check_in_method: 'qr',
                        notes: '',
                    });
                } else if (pageProps.scan_error) {
                    toast.error(pageProps.scan_error);
                }
            },
            onError: () => {
                toast.error('Gagal memvalidasi QR Code');
            },
        });
    };

    // 🔥 Enhanced Scanner dengan animasi keren
    const startQRScanner = () => {
        if (!codeReaderRef.current) {
            codeReaderRef.current = new BrowserMultiFormatReader();
        }

        if (webcamRef.current?.video && selectedDeviceId) {
            codeReaderRef.current.decodeFromVideoDevice(
                selectedDeviceId,
                webcamRef.current.video,
                (result: Result | null, err: Error | null) => {
                    if (result) {
                        handleQRScan(result.getText());
                    }
                },
            );

            setIsScanning(true);
            toast.success('Scanner aktif! Arahkan QR code ke kamera');
        }
    };

    const stopQRScanner = () => {
        if (codeReaderRef.current) {
            codeReaderRef.current.reset();
            codeReaderRef.current = null;
        }
        setIsScanning(false);
    };

    // 🔥 Get cameras
    useEffect(() => {
        const getCameras = async () => {
            if (!navigator.mediaDevices?.enumerateDevices) {
                return;
            }

            try {
                const stream = await navigator.mediaDevices.getUserMedia({
                    video: { facingMode: 'environment' },
                });
                stream.getTracks().forEach((track) => track.stop());

                const allDevices =
                    await navigator.mediaDevices.enumerateDevices();
                const videoDevices = allDevices.filter(
                    (device) => device.kind === 'videoinput',
                );
                setDevices(videoDevices);

                if (videoDevices.length > 0 && !selectedDeviceId) {
                    const backCamera =
                        videoDevices.find(
                            (d) =>
                                d.label.toLowerCase().includes('back') ||
                                d.label.toLowerCase().includes('environment'),
                        ) || videoDevices[0];
                    setSelectedDeviceId(backCamera.deviceId);
                }
            } catch (err: any) {
                console.error('Camera error:', err);
            }
        };

        getCameras();
    }, []);

    // 🔥 Auto-start scanner ketika tab QR dipilih
    useEffect(() => {
        if (scanMethod === 'qr' && selectedDeviceId) {
            const timer = setTimeout(() => {
                startQRScanner();
            }, 500);

            return () => clearTimeout(timer);
        }
    }, [scanMethod, selectedDeviceId]);

    // Auto-focus input
    useEffect(() => {
        if (!props.member_info && inputRef.current) {
            inputRef.current.focus();
        }
    }, [props.member_info]);

    // Update checkin form
    useEffect(() => {
        if (props.member_info) {
            setCheckinData({
                member_id: props.member_info.id,
                card_number: props.member_info.card_number,
                check_in_method: 'manual',
                notes: '',
            });
        }
    }, [props.member_info]);

    const handleValidate = (e: React.FormEvent) => {
        e.preventDefault();
        if (!validateData.card_number.trim()) {
            toast.error('Masukkan nomor kartu');
            return;
        }

        validatePost(route('scan.validate'), {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Validasi berhasil!');
                resetValidate();
                inputRef.current?.focus();
            },
            onError: () => {
                toast.error('Validasi gagal');
            },
        });
    };

    const handleCheckIn = (e?: React.FormEvent) => {
        if (e) e.preventDefault();

        if (!checkinData.member_id) {
            toast.error('Tidak ada member yang divalidasi');
            return;
        }

        checkinPost(route('scan.checkin'), {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Check-in berhasil!');
                setShowMemberModal(false); // 🔥 Tutup modal setelah check-in
            },
            onError: () => {
                toast.error('Check-in gagal');
            },
        });
    };

    const handleClearScan = () => {
        router.post(
            route('scan.clear'),
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    resetValidate();
                    resetCheckin();
                    setScanResult(null);
                    setShowMemberModal(false);
                    toast.info('Scan data cleared');
                    inputRef.current?.focus();
                },
            },
        );
    };

    // 🔥 Color helpers dengan brand color
    const getStatusColor = (status: string) => {
        switch (status) {
            case 'active':
                return `bg-[${BRAND_COLORS.primary}] text-white`;
            case 'inactive':
                return 'bg-gray-100 text-gray-800';
            case 'suspended':
                return 'bg-red-100 text-red-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    const getExpiryColor = (days: number) => {
        if (days === null || days === undefined)
            return 'bg-gray-100 text-gray-800';
        if (days > 30) return `bg-[${BRAND_COLORS.primary}] text-white`;
        if (days > 7) return 'bg-blue-100 text-blue-800';
        if (days > 0) return 'bg-amber-100 text-amber-800';
        return 'bg-red-100 text-red-800';
    };

    // 🔥 Member Modal Component
    const MemberModal = () => (
        <Dialog open={showMemberModal} onOpenChange={setShowMemberModal}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <UserCheck className="h-5 w-5" />
                        Member Ditemukan!
                    </DialogTitle>
                    <DialogDescription>
                        Konfirmasi check-in untuk member berikut
                    </DialogDescription>
                </DialogHeader>

                {scanResult && (
                    <div className="space-y-4">
                        {/* Member Info */}
                        <div className="flex items-center gap-4">
                            <Avatar className="h-16 w-16">
                                <AvatarImage src={scanResult.photo_url} />
                                <AvatarFallback
                                    className="text-lg"
                                    style={{
                                        backgroundColor: BRAND_COLORS.primary,
                                    }}
                                >
                                    {scanResult.name?.charAt(0)}
                                </AvatarFallback>
                            </Avatar>
                            <div>
                                <h3 className="text-xl font-bold">
                                    {scanResult.name}
                                </h3>
                                <p className="text-sm text-muted-foreground">
                                    {scanResult.member_code}
                                </p>
                                <div className="mt-2 flex gap-2">
                                    <Badge
                                        className={getStatusColor(
                                            scanResult.status,
                                        )}
                                    >
                                        {scanResult.status.toUpperCase()}
                                    </Badge>
                                    <Badge
                                        className={getExpiryColor(
                                            scanResult.days_until_expiry,
                                        )}
                                    >
                                        {scanResult.is_expired
                                            ? 'EXPIRED'
                                            : `${scanResult.days_until_expiry} hari`}
                                    </Badge>
                                </div>
                            </div>
                        </div>

                        {/* Details Grid */}
                        <div className="grid grid-cols-2 gap-4 rounded-lg bg-muted p-4">
                            <div>
                                <p className="text-xs font-medium text-muted-foreground">
                                    Expiry Date
                                </p>
                                <p className="font-semibold">
                                    {scanResult.membership_expiry_formatted ||
                                        'N/A'}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs font-medium text-muted-foreground">
                                    Last Check-in
                                </p>
                                <p className="font-semibold">
                                    {scanResult.last_checkin_formatted ||
                                        'Never'}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs font-medium text-muted-foreground">
                                    Card Number
                                </p>
                                <p className="font-mono font-semibold">
                                    {scanResult.card_number}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs font-medium text-muted-foreground">
                                    Plan
                                </p>
                                <p className="font-semibold">
                                    {scanResult.membership_plan_name}
                                </p>
                            </div>
                        </div>

                        {/* Notes Input */}
                        <div>
                            <Label htmlFor="modal-notes">
                                Catatan Check-in (Opsional)
                            </Label>
                            <Textarea
                                id="modal-notes"
                                value={checkinData.notes}
                                onChange={(e) =>
                                    setCheckinData('notes', e.target.value)
                                }
                                placeholder="Tambahkan catatan khusus..."
                                className="mt-1"
                                rows={2}
                            />
                        </div>
                    </div>
                )}

                <DialogFooter className="flex gap-2 sm:justify-between">
                    <Button
                        variant="outline"
                        onClick={() => {
                            setShowMemberModal(false);
                            startQRScanner(); // Lanjut scanning
                        }}
                    >
                        <Scan className="mr-2 h-4 w-4" />
                        Scan Lagi
                    </Button>
                    <Button
                        onClick={handleCheckIn}
                        disabled={
                            checkingIn ||
                            (scanResult &&
                                (!scanResult.is_active ||
                                    scanResult.is_expired))
                        }
                        className="gap-2"
                        style={{
                            backgroundColor: BRAND_COLORS.primary,
                            color: 'white',
                        }}
                    >
                        {checkingIn ? (
                            <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                Processing...
                            </>
                        ) : (
                            <>
                                <CheckCircle className="h-4 w-4" />
                                Check-in Sekarang
                            </>
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );

    return (
        <TooltipProvider>
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                {/* 🔥 Brand Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-xl p-6 shadow-lg"
                    style={{
                        background: `linear-gradient(135deg, ${BRAND_COLORS.primary}, ${BRAND_COLORS.primaryDark})`,
                    }}
                >
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="rounded-lg bg-white/20 p-3 backdrop-blur-sm">
                                <ScanLine className="h-6 w-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-white">
                                    Member Check-in System
                                </h1>
                                <p className="text-white/90">
                                    Bandy Gym - Scan & Check-in dengan QR Code
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="text-center">
                                <div className="text-2xl font-bold text-white">
                                    {props.todayMemberCheckins?.length || 0}
                                </div>
                                <div className="text-sm text-white/80">
                                    Hari Ini
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Messages */}
                <AnimatePresence>
                    {props.scan_success && (
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                        >
                            <Alert className="border-green-400 bg-green-50">
                                <CheckCircle className="h-4 w-4 text-green-600" />
                                <AlertTitle>Berhasil!</AlertTitle>
                                <AlertDescription>
                                    {props.scan_success}
                                </AlertDescription>
                            </Alert>
                        </motion.div>
                    )}

                    {props.scan_error && (
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                        >
                            <Alert className="border-red-400 bg-red-50">
                                <XCircle className="h-4 w-4 text-red-600" />
                                <AlertTitle>Error</AlertTitle>
                                <AlertDescription>
                                    {props.scan_error}
                                </AlertDescription>
                            </Alert>
                        </motion.div>
                    )}
                </AnimatePresence>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    {/* Left: Scanner Section */}
                    <div className="space-y-6 lg:col-span-2">
                        <Card className="border-2">
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div
                                            className="rounded-lg p-2"
                                            style={{
                                                backgroundColor:
                                                    BRAND_COLORS.primary,
                                            }}
                                        >
                                            <Camera className="h-5 w-5 text-white" />
                                        </div>
                                        <div>
                                            <CardTitle>
                                                Scan Kartu Member
                                            </CardTitle>
                                            <CardDescription>
                                                Gunakan QR Scanner untuk
                                                check-in cepat
                                            </CardDescription>
                                        </div>
                                    </div>
                                    <Badge
                                        variant="secondary"
                                        className="gap-1"
                                    >
                                        {isScanning ? (
                                            <>
                                                <div className="h-2 w-2 animate-pulse rounded-full bg-green-500"></div>
                                                Live Scanning
                                            </>
                                        ) : (
                                            'Ready'
                                        )}
                                    </Badge>
                                </div>
                            </CardHeader>

                            <CardContent className="pt-2">
                                <Tabs
                                    value={scanMethod}
                                    onValueChange={(v: any) => setScanMethod(v)}
                                >
                                    <TabsList className="grid w-full grid-cols-2">
                                        <TabsTrigger
                                            value="manual"
                                            className="gap-2"
                                        >
                                            <CreditCard className="h-4 w-4" />
                                            Manual Input
                                        </TabsTrigger>
                                        <TabsTrigger
                                            value="qr"
                                            className="gap-2"
                                            style={{
                                                backgroundColor:
                                                    scanMethod === 'qr'
                                                        ? BRAND_COLORS.primary
                                                        : '',
                                                color:
                                                    scanMethod === 'qr'
                                                        ? 'white'
                                                        : '',
                                            }}
                                        >
                                            <QrCode className="h-4 w-4" />
                                            QR Scanner
                                        </TabsTrigger>
                                    </TabsList>

                                    {/* Manual Input */}
                                    <TabsContent
                                        value="manual"
                                        className="space-y-6 pt-6"
                                    >
                                        <div className="space-y-4">
                                            <div>
                                                <Label htmlFor="card_number">
                                                    Nomor Kartu Member
                                                </Label>
                                                <Input
                                                    ref={inputRef}
                                                    id="card_number"
                                                    placeholder="Contoh: BG25010012"
                                                    value={
                                                        validateData.card_number
                                                    }
                                                    onChange={(e) =>
                                                        setValidateData(
                                                            'card_number',
                                                            e.target.value.toUpperCase(),
                                                        )
                                                    }
                                                    className="h-12 font-mono text-lg"
                                                    disabled={validating}
                                                    autoComplete="off"
                                                />
                                            </div>

                                            <Button
                                                onClick={handleValidate}
                                                disabled={
                                                    validating ||
                                                    !validateData.card_number.trim()
                                                }
                                                size="lg"
                                                className="w-full gap-2"
                                                style={{
                                                    backgroundColor:
                                                        BRAND_COLORS.primary,
                                                    color: 'white',
                                                }}
                                            >
                                                {validating ? (
                                                    <>
                                                        <Loader2 className="h-4 w-4 animate-spin" />
                                                        Memvalidasi...
                                                    </>
                                                ) : (
                                                    <>
                                                        <UserCheck className="h-4 w-4" />
                                                        Validasi Kartu
                                                    </>
                                                )}
                                            </Button>
                                        </div>
                                    </TabsContent>

                                    {/* 🔥 QR Scanner dengan Animasi Keren */}
                                    <TabsContent
                                        value="qr"
                                        className="space-y-6 pt-6"
                                    >
                                        <AnimatePresence mode="wait">
                                            {selectedDeviceId ? (
                                                <motion.div
                                                    key="scanner"
                                                    initial={{
                                                        opacity: 0,
                                                        scale: 0.95,
                                                    }}
                                                    animate={{
                                                        opacity: 1,
                                                        scale: 1,
                                                    }}
                                                    exit={{
                                                        opacity: 0,
                                                        scale: 0.95,
                                                    }}
                                                    className="space-y-4"
                                                >
                                                    {/* Camera Selection */}
                                                    {devices.length > 1 && (
                                                        <div>
                                                            <Label>
                                                                Pilih Kamera
                                                            </Label>
                                                            <select
                                                                value={
                                                                    selectedDeviceId
                                                                }
                                                                onChange={(
                                                                    e,
                                                                ) => {
                                                                    setSelectedDeviceId(
                                                                        e.target
                                                                            .value,
                                                                    );
                                                                    if (
                                                                        isScanning
                                                                    ) {
                                                                        stopQRScanner();
                                                                        setTimeout(
                                                                            startQRScanner,
                                                                            100,
                                                                        );
                                                                    }
                                                                }}
                                                                className="w-full rounded-md border px-3 py-2"
                                                                disabled={
                                                                    isScanning
                                                                }
                                                            >
                                                                {devices.map(
                                                                    (
                                                                        device,
                                                                        index,
                                                                    ) => (
                                                                        <option
                                                                            key={
                                                                                device.deviceId
                                                                            }
                                                                            value={
                                                                                device.deviceId
                                                                            }
                                                                        >
                                                                            {device.label ||
                                                                                `Kamera ${index + 1}`}
                                                                        </option>
                                                                    ),
                                                                )}
                                                            </select>
                                                        </div>
                                                    )}

                                                    {/* 🔥 Scanner Preview dengan Animasi Keren */}
                                                    <div className="relative overflow-hidden rounded-2xl border-4 border-gray-800 bg-black">
                                                        <Webcam
                                                            ref={webcamRef}
                                                            audio={false}
                                                            videoConstraints={{
                                                                deviceId:
                                                                    selectedDeviceId,
                                                                facingMode:
                                                                    'environment',
                                                                width: {
                                                                    ideal: 1280,
                                                                },
                                                                height: {
                                                                    ideal: 720,
                                                                },
                                                            }}
                                                            className="h-64 w-full object-cover md:h-80"
                                                            mirrored={false}
                                                        />

                                                        {/* 🔥 ANIMASI SCAN LINE YANG KEREN */}
                                                        {isScanning && (
                                                            <>
                                                                {/* Animated Scan Line - Horizontal */}
                                                                <motion.div
                                                                    animate={{
                                                                        y: [
                                                                            '0%',
                                                                            '100%',
                                                                            '0%',
                                                                        ],
                                                                        opacity:
                                                                            [
                                                                                1,
                                                                                0.5,
                                                                                1,
                                                                            ],
                                                                    }}
                                                                    transition={{
                                                                        duration: 2,
                                                                        repeat: Infinity,
                                                                        ease: 'easeInOut',
                                                                    }}
                                                                    className="absolute right-0 left-0 h-1 bg-gradient-to-r from-transparent via-green-500 to-transparent"
                                                                />

                                                                {/* Scanner Frame dengan Corner Effects */}
                                                                <div className="absolute top-1/2 left-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2">
                                                                    {/* Corner Effects - Keren */}
                                                                    <div className="absolute -top-2 -left-2 h-8 w-8 rounded-tl-lg border-t-4 border-l-4 border-green-500"></div>
                                                                    <div className="absolute -top-2 -right-2 h-8 w-8 rounded-tr-lg border-t-4 border-r-4 border-green-500"></div>
                                                                    <div className="absolute -bottom-2 -left-2 h-8 w-8 rounded-bl-lg border-b-4 border-l-4 border-green-500"></div>
                                                                    <div className="absolute -right-2 -bottom-2 h-8 w-8 rounded-br-lg border-r-4 border-b-4 border-green-500"></div>

                                                                    {/* Pulsing Border */}
                                                                    <div
                                                                        className={`absolute inset-0 rounded-lg border-2 ${pulseEffect ? 'border-green-500' : 'border-green-300'} transition-all duration-300`}
                                                                    ></div>
                                                                </div>

                                                                {/* Scanning Dots Animation */}
                                                                <div className="absolute bottom-6 left-1/2 -translate-x-1/2">
                                                                    <div className="flex items-center gap-2">
                                                                        <div className="flex gap-1">
                                                                            {[
                                                                                1,
                                                                                2,
                                                                                3,
                                                                            ].map(
                                                                                (
                                                                                    i,
                                                                                ) => (
                                                                                    <motion.div
                                                                                        key={
                                                                                            i
                                                                                        }
                                                                                        animate={{
                                                                                            scale: [
                                                                                                1,
                                                                                                1.2,
                                                                                                1,
                                                                                            ],
                                                                                            opacity:
                                                                                                [
                                                                                                    0.5,
                                                                                                    1,
                                                                                                    0.5,
                                                                                                ],
                                                                                        }}
                                                                                        transition={{
                                                                                            duration: 1,
                                                                                            repeat: Infinity,
                                                                                            delay:
                                                                                                i *
                                                                                                0.2,
                                                                                        }}
                                                                                        className="h-2 w-2 rounded-full bg-green-500"
                                                                                    />
                                                                                ),
                                                                            )}
                                                                        </div>
                                                                        <span className="text-sm font-medium text-white">
                                                                            Scanning
                                                                            QR
                                                                            Code...
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                            </>
                                                        )}

                                                        {!isScanning && (
                                                            <div className="absolute inset-0 flex items-center justify-center bg-black/70">
                                                                <div className="text-center text-white">
                                                                    <CameraOff className="mx-auto mb-4 h-16 w-16 text-gray-400" />
                                                                    <p className="text-xl font-semibold">
                                                                        Scanner
                                                                        Dimatikan
                                                                    </p>
                                                                    <p className="mt-2 text-gray-300">
                                                                        Klik
                                                                        "Start
                                                                        Scanner"
                                                                        untuk
                                                                        memulai
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        )}

                                                        {/* Grid Overlay untuk efek profesional */}
                                                        <div className="absolute inset-0 opacity-20">
                                                            <div className="h-full w-full bg-[linear-gradient(90deg,transparent_49%,rgba(255,255,255,0.1)_50%),linear-gradient(transparent_49%,rgba(255,255,255,0.1)_50%)] bg-[size:50px_50px]"></div>
                                                        </div>
                                                    </div>

                                                    {/* Scanner Controls */}
                                                    <div className="grid grid-cols-2 gap-3">
                                                        {!isScanning ? (
                                                            <Button
                                                                onClick={
                                                                    startQRScanner
                                                                }
                                                                size="lg"
                                                                className="gap-2"
                                                                style={{
                                                                    backgroundColor:
                                                                        BRAND_COLORS.primary,
                                                                    color: 'white',
                                                                }}
                                                            >
                                                                <Zap className="h-4 w-4" />
                                                                Start Scanner
                                                            </Button>
                                                        ) : (
                                                            <Button
                                                                onClick={
                                                                    stopQRScanner
                                                                }
                                                                size="lg"
                                                                variant="destructive"
                                                                className="gap-2"
                                                            >
                                                                <CameraOff className="h-4 w-4" />
                                                                Stop Scanner
                                                            </Button>
                                                        )}

                                                        <Button
                                                            variant="outline"
                                                            size="lg"
                                                            onClick={() =>
                                                                setScanMethod(
                                                                    'manual',
                                                                )
                                                            }
                                                            className="gap-2"
                                                        >
                                                            <CreditCard className="h-4 w-4" />
                                                            Switch ke Manual
                                                        </Button>
                                                    </div>

                                                    {/* Instructions */}
                                                    <Alert>
                                                        <Info className="h-4 w-4" />
                                                        <AlertTitle>
                                                            Cara Menggunakan
                                                        </AlertTitle>
                                                        <AlertDescription>
                                                            Arahkan QR code ke
                                                            dalam frame scanner.
                                                            Sistem akan otomatis
                                                            mendeteksi dan
                                                            menampilkan data
                                                            member.
                                                        </AlertDescription>
                                                    </Alert>
                                                </motion.div>
                                            ) : (
                                                <motion.div
                                                    key="no-camera"
                                                    initial={{ opacity: 0 }}
                                                    animate={{ opacity: 1 }}
                                                    className="rounded-xl border-2 border-dashed border-gray-300 bg-gradient-to-br from-gray-50 to-white p-8 text-center"
                                                >
                                                    <Camera className="mx-auto mb-4 h-16 w-16 text-gray-400" />
                                                    <h3 className="mb-2 text-lg font-semibold text-gray-700">
                                                        Kamera Tidak Tersedia
                                                    </h3>
                                                    <p className="mb-6 text-gray-600">
                                                        Pastikan kamera
                                                        terhubung dan izin
                                                        diberikan
                                                    </p>
                                                    <Button
                                                        onClick={() =>
                                                            setScanMethod(
                                                                'manual',
                                                            )
                                                        }
                                                        className="gap-2"
                                                    >
                                                        <CreditCard className="h-4 w-4" />
                                                        Gunakan Input Manual
                                                    </Button>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </TabsContent>
                                </Tabs>
                            </CardContent>
                        </Card>

                        {/* Regular Check-in Form (jika tidak pakai modal) */}
                        {props.member_info && !showMemberModal && (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                            >
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <CheckSquare className="h-5 w-5" />
                                            Konfirmasi Check-in
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <form onSubmit={handleCheckIn}>
                                            <div className="space-y-4">
                                                <div>
                                                    <Label>
                                                        Catatan (Opsional)
                                                    </Label>
                                                    <Textarea
                                                        value={
                                                            checkinData.notes
                                                        }
                                                        onChange={(e) =>
                                                            setCheckinData(
                                                                'notes',
                                                                e.target.value,
                                                            )
                                                        }
                                                        rows={2}
                                                    />
                                                </div>

                                                <Button
                                                    type="submit"
                                                    disabled={
                                                        checkingIn ||
                                                        !props.member_info
                                                            ?.is_active ||
                                                        props.member_info
                                                            ?.is_expired
                                                    }
                                                    size="lg"
                                                    className="w-full gap-2"
                                                    style={{
                                                        backgroundColor:
                                                            BRAND_COLORS.primary,
                                                        color: 'white',
                                                    }}
                                                >
                                                    {checkingIn ? (
                                                        <>
                                                            <Loader2 className="h-4 w-4 animate-spin" />
                                                            Memproses...
                                                        </>
                                                    ) : (
                                                        <>
                                                            <UserCheck className="h-4 w-4" />
                                                            Check-in Member
                                                        </>
                                                    )}
                                                </Button>
                                            </div>
                                        </form>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        )}
                    </div>

                    {/* Right: Today's Stats */}
                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Activity className="h-5 w-5" />
                                    Aktivitas Hari Ini
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p
                                                className="text-3xl font-bold"
                                                style={{
                                                    color: BRAND_COLORS.primary,
                                                }}
                                            >
                                                {props.todayMemberCheckins
                                                    ?.length || 0}
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                                Total Check-in
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-2xl font-bold text-green-600">
                                                {scanResult ? 1 : 0}
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                                Terdeteksi
                                            </p>
                                        </div>
                                    </div>

                                    <Separator />

                                    <ScrollArea className="h-64">
                                        <div className="space-y-3">
                                            <h4 className="text-sm font-medium">
                                                Check-in Terbaru
                                            </h4>
                                            {props.todayMemberCheckins &&
                                            props.todayMemberCheckins.length >
                                                0 ? (
                                                props.todayMemberCheckins
                                                    .slice(0, 8)
                                                    .map((checkin: any) => (
                                                        <div
                                                            key={checkin.id}
                                                            className="flex items-center justify-between rounded-lg border p-3 hover:bg-muted/50"
                                                        >
                                                            <div>
                                                                <p className="font-medium">
                                                                    {
                                                                        checkin.member_name
                                                                    }
                                                                </p>
                                                                <p className="text-xs text-muted-foreground">
                                                                    {
                                                                        checkin.method
                                                                    }
                                                                </p>
                                                            </div>
                                                            <div className="text-right">
                                                                <p className="font-bold">
                                                                    {
                                                                        checkin.check_in_time
                                                                    }
                                                                </p>
                                                                <p className="text-xs text-muted-foreground">
                                                                    by{' '}
                                                                    {
                                                                        checkin.staff_name
                                                                    }
                                                                </p>
                                                            </div>
                                                        </div>
                                                    ))
                                            ) : (
                                                <div className="py-8 text-center">
                                                    <p className="text-muted-foreground">
                                                        Belum ada check-in hari
                                                        ini
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    </ScrollArea>

                                    {/* Quick Action */}
                                    <Button
                                        onClick={handleClearScan}
                                        variant="outline"
                                        className="w-full gap-2"
                                    >
                                        <RefreshCw className="h-4 w-4" />
                                        Reset Scanner
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Scanner Status */}
                        <Card>
                            <CardContent className="pt-6">
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm font-medium">
                                            Scanner Status
                                        </span>
                                        <Badge
                                            variant={
                                                isScanning
                                                    ? 'default'
                                                    : 'secondary'
                                            }
                                        >
                                            {isScanning ? 'Aktif' : 'Nonaktif'}
                                        </Badge>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm font-medium">
                                            Mode
                                        </span>
                                        <Badge variant="outline">
                                            {scanMethod === 'qr'
                                                ? 'QR Scanner'
                                                : 'Manual Input'}
                                        </Badge>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm font-medium">
                                            Kamera
                                        </span>
                                        <span className="text-sm text-muted-foreground">
                                            {devices.length > 0
                                                ? `${devices.length} tersedia`
                                                : 'Tidak ada'}
                                        </span>
                                    </div>
                                    <Separator />
                                    <div className="text-center">
                                        <p className="text-xs text-muted-foreground">
                                            Bandy Gym Check-in System v1.0
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* 🔥 Member Modal Popup */}
                <MemberModal />
            </div>
        </TooltipProvider>
    );
}
