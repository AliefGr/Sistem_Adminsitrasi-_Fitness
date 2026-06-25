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
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { TooltipProvider } from '@/components/ui/tooltip';
import { BRAND } from '@/lib/brand';
import { router, useForm, usePage } from '@inertiajs/react';
import { BrowserMultiFormatReader, Result } from '@zxing/library';
import { AnimatePresence, motion } from 'framer-motion';
import {
    Activity,
    Camera,
    CameraOff,
    CheckCircle,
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
import Webcam from 'react-webcam';
import { toast } from 'sonner';
import { route } from 'ziggy-js';

interface ScanMemberTabProps {
    todayMemberCheckins?: any[];
    member_info?: any;
    checkin_info?: any;
    scan_success?: string;
    scan_error?: string;
    scan_warning?: string;
    checkin_count_today?: number;
    onSwitchToRenew?: (memberCode?: string) => void;
}

export default function ScanMemberTab(externalProps: ScanMemberTabProps = {}) {
    // Merge: props dari parent lebih prioritas, usePage() sebagai fallback
    const page = usePage<any>();
    const pageProps = page.props;
    const props = {
        todayMemberCheckins:
            externalProps.todayMemberCheckins ??
            pageProps.todayMemberCheckins ??
            [],
        member_info: externalProps.member_info ?? pageProps.member_info ?? null,
        checkin_info:
            externalProps.checkin_info ?? pageProps.checkin_info ?? null,
        scan_success:
            externalProps.scan_success ?? pageProps.scan_success ?? '',
        scan_error: externalProps.scan_error ?? pageProps.scan_error ?? '',
        scan_warning:
            externalProps.scan_warning ?? pageProps.scan_warning ?? '',
        checkin_count_today:
            externalProps.checkin_count_today ??
            pageProps.checkin_count_today ??
            0,
    };

    const [isScanning, setIsScanning] = useState(false);
    const [scanMethod, setScanMethod] = useState<'manual' | 'qr'>('qr');
    const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');
    const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
    const [lastScannedCode, setLastScannedCode] = useState<string>('');
    const [lastScanTime, setLastScanTime] = useState<number>(0);
    const [pulseEffect, setPulseEffect] = useState(false);
    const [showMemberModal, setShowMemberModal] = useState(false);
    const [scanResult, setScanResult] = useState<any>(null);
    const [isValidating, setIsValidating] = useState(false);
    const [suggestions, setSuggestions] = useState<any[]>([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [isSearchingSuggestions, setIsSearchingSuggestions] = useState(false);

    const inputRef = useRef<HTMLInputElement>(null);
    const webcamRef = useRef<Webcam>(null);
    const codeReaderRef = useRef<BrowserMultiFormatReader | null>(null);
    // Guard: mencegah multiple scan dalam waktu bersamaan (fix: modal muncul berkali-kali)
    const isProcessingRef = useRef<boolean>(false);

    const {
        data: validateData,
        setData: setValidateData,
        post: validatePost,
        processing: validating,
        reset: resetValidate,
    } = useForm({ card_number: '' });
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

    // Fetch suggestions based on manual input (debounced)
    useEffect(() => {
        const q = validateData.card_number.trim();
        if (q.length < 2) {
            setSuggestions([]);
            setShowSuggestions(false);
            return;
        }

        const delayDebounceFn = setTimeout(async () => {
            setIsSearchingSuggestions(true);
            try {
                const response = await fetch(route('scan.search-members', { query: q }));
                const data = await response.json();
                setSuggestions(data);
                setShowSuggestions(data.length > 0);
            } catch (err) {
                console.error(err);
            } finally {
                setIsSearchingSuggestions(false);
            }
        }, 300);

        return () => clearTimeout(delayDebounceFn);
    }, [validateData.card_number]);

    // Close suggestions dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (showSuggestions && !(event.target as HTMLElement).closest('.suggestions-container')) {
                setShowSuggestions(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [showSuggestions]);

    const handleQRScan = async (qrDataRaw: string) => {
        // Guard 1: sedang diproses — abaikan scan berikutnya
        if (isProcessingRef.current) return;
        // Guard 2: QR sama dalam 3 detik terakhir
        const now = Date.now();
        if (qrDataRaw === lastScannedCode && now - lastScanTime < 3000) return;

        // Lock processing
        isProcessingRef.current = true;
        setLastScannedCode(qrDataRaw);
        setLastScanTime(now);

        let cardNumber = qrDataRaw.trim();
        try {
            const qrData = JSON.parse(qrDataRaw);
            cardNumber = qrData.card_number || qrData.member_code || qrDataRaw;
        } catch { }

        // Stop scanner SEBELUM validasi agar tidak ada callback susulan
        stopQRScanner();

        toast.custom((t) => (
            <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center gap-3 rounded-lg bg-gradient-to-r from-orange-500 to-orange-600 p-4 text-white shadow-xl"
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

        // PENTING: Gunakan router.post langsung (bukan validatePost dari useForm)
        // karena setValidateData() adalah async — validatePost akan kirim data LAMA (kosong)
        setIsValidating(true);
        router.post(
            route('scan.validate'),
            { card_number: cardNumber },
            {
                preserveScroll: true,
                onFinish: () => setIsValidating(false),
                onSuccess: (page) => {
                    const pageProps = page.props as any;
                    if (pageProps.member_info) {
                        setScanResult(pageProps.member_info);
                        setShowMemberModal(true);
                        setCheckinData({
                            member_id: pageProps.member_info.id,
                            card_number: pageProps.member_info.card_number,
                            check_in_method: 'qr',
                            notes: '',
                        });
                        if (pageProps.scan_error) {
                            toast.warning(pageProps.scan_error);
                        }
                    } else if (pageProps.scan_error) {
                        toast.error(pageProps.scan_error);
                        isProcessingRef.current = false;
                    } else {
                        toast.error('Member tidak ditemukan untuk QR ini');
                        isProcessingRef.current = false;
                    }
                },
                onError: (errors) => {
                    const firstError =
                        (Object.values(errors)[0] as string) || '';
                    toast.error(
                        firstError
                            ? `Validasi gagal: ${firstError}`
                            : 'Gagal terhubung ke server — coba input manual',
                    );
                    isProcessingRef.current = false;
                },
            },
        );
    };

    const startQRScanner = () => {
        // Reset lock setiap kali scanner dimulai ulang
        isProcessingRef.current = false;
        if (!codeReaderRef.current)
            codeReaderRef.current = new BrowserMultiFormatReader();
        if (webcamRef.current?.video && selectedDeviceId) {
            codeReaderRef.current.decodeFromVideoDevice(
                selectedDeviceId,
                webcamRef.current.video,
                (result: Result | null) => {
                    if (result) handleQRScan(result.getText());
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

    useEffect(() => {
        const getCameras = async () => {
            if (!navigator.mediaDevices?.enumerateDevices) return;
            try {
                const stream = await navigator.mediaDevices.getUserMedia({
                    video: { facingMode: 'environment' },
                });
                stream.getTracks().forEach((t) => t.stop());
                const allDevices =
                    await navigator.mediaDevices.enumerateDevices();
                const videoDevices = allDevices.filter(
                    (d) => d.kind === 'videoinput',
                );
                setDevices(videoDevices);
                if (videoDevices.length > 0 && !selectedDeviceId) {
                    const back =
                        videoDevices.find(
                            (d) =>
                                d.label.toLowerCase().includes('back') ||
                                d.label.toLowerCase().includes('environment'),
                        ) || videoDevices[0];
                    setSelectedDeviceId(back.deviceId);
                }
            } catch (err) {
                console.error('Camera error:', err);
            }
        };
        getCameras();
    }, []);

    useEffect(() => {
        // Jangan start scanner kalau modal sedang terbuka (mencegah modal berkedip)
        if (scanMethod === 'qr' && selectedDeviceId && !showMemberModal) {
            const timer = setTimeout(() => startQRScanner(), 500);
            return () => clearTimeout(timer);
        }
    }, [scanMethod, selectedDeviceId, showMemberModal]);

    useEffect(() => {
        if (!props.member_info && inputRef.current) inputRef.current.focus();
    }, [props.member_info]);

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
        const cardNumber = validateData.card_number.trim();
        if (!cardNumber) {
            toast.error('Masukkan nomor kartu atau kode member');
            return;
        }

        // Gunakan router.post langsung (sama pola dengan QR scan)
        setIsValidating(true);
        router.post(
            route('scan.validate'),
            { card_number: cardNumber },
            {
                preserveScroll: true,
                onFinish: () => setIsValidating(false),
                onSuccess: (page) => {
                    const pageProps = page.props as any;
                    if (pageProps.member_info) {
                        // Buka modal yang sama seperti QR scan
                        setScanResult(pageProps.member_info);
                        setShowMemberModal(true);
                        setCheckinData({
                            member_id: pageProps.member_info.id,
                            card_number: pageProps.member_info.card_number,
                            check_in_method: 'manual',
                            notes: '',
                        });
                        if (pageProps.scan_error) {
                            // Member found tapi ada masalah (expired/inactive) — modal tetap muncul
                            toast.warning(pageProps.scan_error);
                        }
                        resetValidate();
                    } else if (pageProps.scan_error) {
                        toast.error(pageProps.scan_error);
                    }
                },
                onError: (errors) => {
                    const msg =
                        (Object.values(errors)[0] as string) ||
                        'Validasi gagal';
                    toast.error(msg);
                },
            },
        );
    };

    const handleCheckIn = (e?: React.FormEvent) => {
        if (e) e.preventDefault();

        // Ambil langsung dari scanResult (bukan dari checkinData state yang async)
        const memberId = scanResult?.id || checkinData.member_id;
        const cardNumber = scanResult?.card_number || checkinData.card_number;
        const method = checkinData.check_in_method || 'manual';

        if (!memberId) {
            toast.error('Tidak ada member yang divalidasi');
            return;
        }

        // Konfirmasi tambahan jika member sudah check-in hari ini
        if (scanResult?.has_checked_in_today) {
            const confirmCheckin = window.confirm(
                `⚠️ Peringatan: Member "${scanResult.name}" sudah check-in hari ini pada pukul ${scanResult.last_checkin_today_time}.\n\nApakah Anda yakin ingin melakukan check-in ulang untuk member ini?`
            );
            if (!confirmCheckin) {
                return;
            }
        }

        router.post(
            route('scan.checkin'),
            {
                member_id: memberId,
                card_number: cardNumber,
                check_in_method: method,
                notes: checkinData.notes,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success(
                        `✅ Check-in berhasil: ${scanResult?.name ?? 'Member'}!`,
                    );
                    setShowMemberModal(false);
                    isProcessingRef.current = false;
                    setScanResult(null);
                    resetCheckin();
                },
                onError: (errors) => {
                    const msg =
                        (Object.values(errors)[0] as string) ||
                        'Check-in gagal';
                    toast.error(msg);
                },
            },
        );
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
                    toast.info('Data scan direset');
                    inputRef.current?.focus();
                },
            },
        );
    };

    const getStatusBadgeClass = (status: string) => {
        switch (status) {
            case 'active':
                return 'text-white';
            case 'inactive':
                return 'bg-gray-100 text-gray-800';
            case 'suspended':
                return 'bg-red-100 text-red-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <TooltipProvider>
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                {/* Brand Header — sama pola dengan tab lain */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-xl border bg-card px-5 py-4"

                >
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-50 ring-1 ring-orange-100">
                                <ScanLine className="h-5 w-5 text-orange-500" />
                            </div>
                            <div>
                                <h1 className="text-xl font-bold">
                                    Member Check-in System
                                </h1>
                                <p className="text-sm text-muted-foreground">
                                    Bandy Gym · Scan & Check-in dengan QR Code
                                </p>
                            </div>
                        </div>
                        <div className="text-center">
                            <div className="text-xl font-bold">
                                {props.todayMemberCheckins?.length || 0}
                            </div>
                            <div className="text-sm text-muted-foreground">
                                Hari Ini
                            </div>
                        </div>
                    </div>
                </motion.div>

                <AnimatePresence>
                    {props.scan_success && (
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                        >
                            <Alert className="border-emerald-200 bg-emerald-50 text-emerald-800">
                                <CheckCircle className="h-4 w-4" />
                                <AlertTitle className="font-bold">
                                    Berhasil!
                                </AlertTitle>
                                <AlertDescription className="text-sm text-muted-foreground">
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
                            <Alert className="border-red-400 bg-red-600 text-white shadow-md">
                                <XCircle className="h-4 w-4" />
                                <AlertTitle className="font-bold">
                                    Error
                                </AlertTitle>
                                <AlertDescription className="text-sm text-muted-foreground">
                                    {props.scan_error}
                                </AlertDescription>
                            </Alert>
                        </motion.div>
                    )}
                    {props.scan_warning && (
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                        >
                            <Alert className="border-amber-200 bg-amber-50 text-amber-800">
                                <Info className="h-4 w-4" />
                                <AlertTitle className="font-bold">
                                    Peringatan
                                </AlertTitle>
                                <AlertDescription className="text-sm text-muted-foreground">
                                    {props.scan_warning}
                                </AlertDescription>
                            </Alert>
                        </motion.div>
                    )}
                </AnimatePresence>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    <div className="space-y-6 lg:col-span-2">
                        <Card className="border-2">
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div
                                            className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50 ring-1 ring-orange-200"
                                        >
                                            <Camera className="h-4.5 w-4.5 text-orange-500" />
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
                                                <div className="h-2 w-2 animate-pulse rounded-full bg-orange-500"></div>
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
                                            style={
                                                scanMethod === 'qr'
                                                    ? {
                                                        backgroundColor:
                                                            BRAND.primary,
                                                        color: 'white',
                                                    }
                                                    : {}
                                            }
                                        >
                                            <QrCode className="h-4 w-4" />
                                            QR Scanner
                                        </TabsTrigger>
                                    </TabsList>
                                    <TabsContent
                                        value="manual"
                                        className="space-y-4 pt-6"
                                    >
                                        <div>
                                            <Label htmlFor="card_number">
                                                Nomor Kartu / Kode Member / Nama / Email
                                            </Label>
                                            <div className="relative suggestions-container">
                                                <Input
                                                    ref={inputRef}
                                                    id="card_number"
                                                    placeholder="Cth: Nama, Email, Kode, Kartu..."
                                                    value={validateData.card_number}
                                                    onChange={(e) =>
                                                        setValidateData(
                                                            'card_number',
                                                            e.target.value,
                                                        )
                                                    }
                                                    onFocus={() => {
                                                        if (suggestions.length > 0) {
                                                            setShowSuggestions(true);
                                                        }
                                                    }}
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter') {
                                                            setShowSuggestions(false);
                                                            handleValidate(
                                                                e as any,
                                                            );
                                                        }
                                                    }}
                                                    className="h-12 text-lg"
                                                    disabled={validating || isValidating}
                                                    autoComplete="off"
                                                />

                                                {/* Render Suggestions Dropdown */}
                                                {showSuggestions && (
                                                    <div className="absolute left-0 right-0 mt-1 z-30 rounded-lg border bg-popover text-popover-foreground shadow-lg max-h-60 overflow-y-auto">
                                                        <div className="p-1">
                                                            {suggestions.map((m: any) => (
                                                                <button
                                                                    key={m.id}
                                                                    type="button"
                                                                    onClick={() => {
                                                                        setValidateData('card_number', m.card_number || m.member_code);
                                                                        setShowSuggestions(false);

                                                                        // Trigger validation immediately
                                                                        setIsValidating(true);
                                                                        router.post(
                                                                            route('scan.validate'),
                                                                            { card_number: m.card_number || m.member_code },
                                                                            {
                                                                                preserveScroll: true,
                                                                                onFinish: () => setIsValidating(false),
                                                                                onSuccess: (page) => {
                                                                                    const pageProps = page.props as any;
                                                                                    if (pageProps.member_info) {
                                                                                        setScanResult(pageProps.member_info);
                                                                                        setShowMemberModal(true);
                                                                                        setCheckinData({
                                                                                            member_id: pageProps.member_info.id,
                                                                                            card_number: pageProps.member_info.card_number,
                                                                                            check_in_method: 'manual',
                                                                                            notes: '',
                                                                                        });
                                                                                        if (pageProps.scan_error) {
                                                                                            toast.warning(pageProps.scan_error);
                                                                                        }
                                                                                    }
                                                                                }
                                                                            }
                                                                        );
                                                                    }}
                                                                    className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm hover:bg-accent hover:text-accent-foreground transition-colors"
                                                                >
                                                                    <Avatar className="h-8 w-8 flex-shrink-0">
                                                                        <AvatarImage src={m.photo_url} />
                                                                        <AvatarFallback className="text-xs bg-orange-100 text-orange-600">
                                                                            {m.name?.charAt(0)}
                                                                        </AvatarFallback>
                                                                    </Avatar>
                                                                    <div className="min-w-0 flex-1">
                                                                        <p className="truncate font-medium">{m.name}</p>
                                                                        <p className="truncate text-xs text-muted-foreground font-mono">
                                                                            {m.member_code} · {m.email || 'No Email'}
                                                                        </p>
                                                                    </div>
                                                                    <Badge
                                                                        variant={m.status === 'active' ? 'default' : 'secondary'}
                                                                        className="text-[10px] scale-90"
                                                                    >
                                                                        {m.status.toUpperCase()}
                                                                    </Badge>
                                                                </button>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                            <p className="mt-1 text-xs text-muted-foreground">
                                                Masukkan nomor kartu, kode member, nama lengkap, atau alamat email.
                                            </p>
                                        </div>
                                        <Button
                                            onClick={handleValidate}
                                            disabled={
                                                validating ||
                                                isValidating ||
                                                !validateData.card_number.trim()
                                            }
                                            size="lg"
                                            className="w-full gap-2"
                                            style={{
                                                backgroundColor: BRAND.primary,
                                                color: 'white',
                                            }}
                                        >
                                            {validating || isValidating ? (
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
                                    </TabsContent>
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
                                                        {/* Modern scan grid overlay */}
                                                        {isScanning && (
                                                            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(249,115,22,0.02),rgba(255,255,255,0.01),rgba(249,115,22,0.02))] bg-[size:100%_4px,6px_100%] opacity-20 z-10" />
                                                        )}

                                                        {isScanning && (
                                                            <>
                                                                {/* Tech brackets and pulse rings */}
                                                                <div className="absolute top-1/2 left-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 z-10">
                                                                    <div className="absolute -top-2 -left-2 h-8 w-8 rounded-tl-xl border-t-4 border-l-4 border-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.3)]"></div>
                                                                    <div className="absolute -top-2 -right-2 h-8 w-8 rounded-tr-xl border-t-4 border-r-4 border-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.3)]"></div>
                                                                    <div className="absolute -bottom-2 -left-2 h-8 w-8 rounded-bl-xl border-b-4 border-l-4 border-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.3)]"></div>
                                                                    <div className="absolute -right-2 -bottom-2 h-8 w-8 rounded-br-xl border-r-4 border-b-4 border-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.3)]"></div>

                                                                    {/* Confinement Wrapper for the laser scan line and inside content */}
                                                                    <div className="relative h-full w-full overflow-hidden rounded-xl bg-orange-500/5">
                                                                        {/* Glowing Neon Laser scan line - Confined to the target box! */}
                                                                        <motion.div
                                                                            animate={{
                                                                                top: ['4%', '94%', '4%'],
                                                                            }}
                                                                            transition={{
                                                                                duration: 2.6,
                                                                                repeat: Infinity,
                                                                                ease: 'easeInOut',
                                                                            }}
                                                                            className="absolute left-1.5 right-1.5 z-10"
                                                                            style={{
                                                                                height: '4px',
                                                                                background: 'linear-gradient(90deg, transparent 0%, rgba(249,115,22,0) 8%, #f97316 20%, #f97316 80%, rgba(249,115,22,0) 92%, transparent 100%)',
                                                                                boxShadow: '0 0 10px 2px rgba(249,115,22,0.65)',
                                                                                clipPath: 'polygon(0% 50%, 3% 40%, 10% 30%, 20% 20%, 35% 10%, 50% 0%, 65% 10%, 80% 20%, 90% 30%, 97% 40%, 100% 50%, 97% 60%, 90% 70%, 80% 80%, 65% 90%, 50% 100%, 35% 90%, 20% 80%, 10% 70%, 3% 60%, 0% 50%)',
                                                                            }}
                                                                        />

                                                                        {/* Subtle inside pulse */}
                                                                        <motion.div
                                                                            animate={{
                                                                                scale: [0.95, 1.05, 0.95],
                                                                                opacity: [0.3, 0.7, 0.3],
                                                                            }}
                                                                            transition={{
                                                                                duration: 2,
                                                                                repeat: Infinity,
                                                                                ease: 'easeInOut',
                                                                            }}
                                                                            className="absolute inset-0 rounded-xl border border-orange-500/20"
                                                                        />
                                                                    </div>

                                                                    {/* Center target crosshair */}
                                                                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-none">
                                                                        <div className="h-1.5 w-1.5 rounded-full bg-orange-500 shadow-[0_0_6px_2px_rgba(249,115,22,0.8)]" />
                                                                    </div>
                                                                </div>
                                                                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10">
                                                                    <div className="flex items-center gap-2 rounded-full bg-black/60 px-3 py-1.5 backdrop-blur-sm">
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
                                                                                        className="h-2 w-2 rounded-full bg-orange-500"
                                                                                    />
                                                                                ),
                                                                            )}
                                                                        </div>
                                                                        <span className="text-xs font-semibold tracking-wider font-mono text-white">
                                                                            SCANNING QR CODE...
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                            </>
                                                        )}
                                                        {/* Futuristic validating HUD spinner */}
                                                        {(validating || isValidating) && (
                                                            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 backdrop-blur-sm z-20">
                                                                <div className="relative flex items-center justify-center">
                                                                    <motion.div
                                                                        animate={{ rotate: 360 }}
                                                                        transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                                                                        className="h-20 w-20 rounded-full border-t-2 border-b-2 border-orange-500 border-r-2 border-l-transparent shadow-[0_0_15px_rgba(249,115,22,0.3)]"
                                                                    />
                                                                    <motion.div
                                                                        animate={{ rotate: -360 }}
                                                                        transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                                                                        className="absolute h-14 w-14 rounded-full border-t-2 border-b-2 border-orange-300 border-l-2 border-r-transparent"
                                                                    />
                                                                    <Scan className="absolute h-6 w-6 text-orange-500 animate-pulse" />
                                                                </div>
                                                                <p className="mt-4 font-mono text-[10px] tracking-[0.2em] text-orange-400 animate-pulse">
                                                                    VALIDATING DATA...
                                                                </p>
                                                            </div>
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
                                                        <div className="absolute inset-0 opacity-20">
                                                            <div className="h-full w-full bg-[linear-gradient(90deg,transparent_49%,rgba(255,255,255,0.1)_50%),linear-gradient(transparent_49%,rgba(255,255,255,0.1)_50%)] bg-[size:50px_50px]"></div>
                                                        </div>
                                                    </div>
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
                                                                        BRAND.primary,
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
                    </div>

                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <div className="flex items-center gap-3">
                                    <div
                                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50 ring-1 ring-orange-200"
                                    >
                                        <Activity className="h-4.5 w-4.5 text-orange-500" />
                                    </div>
                                    <CardTitle>Aktivitas Hari Ini</CardTitle>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p
                                                className="text-3xl font-bold"
                                                style={{ color: BRAND.primary }}
                                            >
                                                {props.todayMemberCheckins
                                                    ?.length || 0}
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                                Total Check-in
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-2xl font-bold text-orange-600">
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
                                                    .map(
                                                        (
                                                            checkin: any,
                                                            idx: number,
                                                        ) => (
                                                            <div
                                                                key={checkin.id}
                                                                className="flex items-center gap-3 rounded-lg border p-2.5 hover:bg-muted/50"
                                                                style={{
                                                                    animationDelay: `${idx * 40}ms`,
                                                                }}
                                                            >
                                                                {/* Avatar foto member */}
                                                                <div className="relative h-9 w-9 flex-shrink-0">
                                                                    {checkin.photo_url ? (
                                                                        <img
                                                                            src={
                                                                                checkin.photo_url
                                                                            }
                                                                            alt={
                                                                                checkin.member_name
                                                                            }
                                                                            className="h-9 w-9 rounded-full object-cover ring-2 ring-muted"
                                                                            onError={(
                                                                                e,
                                                                            ) => {
                                                                                (
                                                                                    e.target as HTMLImageElement
                                                                                ).style.display =
                                                                                    'none';
                                                                            }}
                                                                        />
                                                                    ) : (
                                                                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-muted text-sm font-bold text-muted-foreground">
                                                                            {checkin.member_name
                                                                                ?.charAt(
                                                                                    0,
                                                                                )
                                                                                ?.toUpperCase() ??
                                                                                '?'}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                                <div className="min-w-0 flex-1">
                                                                    <p className="truncate text-sm font-medium">
                                                                        {
                                                                            checkin.member_name
                                                                        }
                                                                    </p>
                                                                    <div className="mt-0.5 flex items-center gap-1.5">
                                                                        <span
                                                                            className={`inline-flex items-center rounded-full px-1.5 py-0.5 text-[10px] font-medium ${checkin.method ===
                                                                                'qr'
                                                                                ? 'bg-blue-100 text-blue-700'
                                                                                : checkin.method ===
                                                                                    'scan'
                                                                                    ? 'bg-purple-100 text-purple-700'
                                                                                    : 'bg-gray-100 text-gray-600'
                                                                                }`}
                                                                        >
                                                                            {checkin.method ===
                                                                                'qr'
                                                                                ? '📷 QR'
                                                                                : checkin.method ===
                                                                                    'scan'
                                                                                    ? '🔍 Scan'
                                                                                    : '✍️ Manual'}
                                                                        </span>
                                                                        <span className="truncate text-[10px] text-muted-foreground">
                                                                            {
                                                                                checkin.card_number
                                                                            }
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                                <div className="flex-shrink-0 text-right">
                                                                    <p className="text-sm font-bold tabular-nums">
                                                                        {
                                                                            checkin.check_in_time
                                                                        }
                                                                    </p>
                                                                    <p className="text-[10px] text-muted-foreground">
                                                                        {
                                                                            checkin.staff_name
                                                                        }
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        ),
                                                    )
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
                {/* Member Modal — inline langsung, JANGAN bungkus sebagai komponen inner */}
                <Dialog
                    open={showMemberModal}
                    onOpenChange={(open) => {
                        setShowMemberModal(open);
                        if (!open) {
                            isProcessingRef.current = false;
                            setLastScannedCode('');
                        }
                    }}
                >
                    <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-md">
                        <DialogHeader className="border-b px-6 py-4">
                            <DialogTitle className="flex items-center gap-2">
                                <UserCheck
                                    className="h-5 w-5"
                                    style={{ color: BRAND.primary }}
                                />
                                Member Ditemukan!
                            </DialogTitle>
                            <DialogDescription>
                                Konfirmasi check-in untuk member berikut
                            </DialogDescription>
                        </DialogHeader>

                        <div className="flex-1 overflow-y-auto px-6 py-4">
                            {scanResult && (
                                <div className="space-y-4">
                                    <div className="flex items-center gap-4">
                                        <Avatar className="h-16 w-16 flex-shrink-0">
                                            <AvatarImage
                                                src={scanResult.photo_url}
                                            />
                                            <AvatarFallback
                                                className="text-lg"
                                                style={{
                                                    backgroundColor:
                                                        BRAND.primary,
                                                    color: 'white',
                                                }}
                                            >
                                                {scanResult.name?.charAt(0)}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div className="min-w-0 flex-1">
                                            <h3 className="truncate text-xl font-bold">
                                                {scanResult.name}
                                            </h3>
                                            <p className="text-sm text-muted-foreground">
                                                {scanResult.member_code}
                                            </p>
                                            <div className="mt-2 flex flex-wrap gap-2">
                                                <Badge
                                                    className={getStatusBadgeClass(
                                                        scanResult.status,
                                                    )}
                                                    style={
                                                        scanResult.status ===
                                                            'active'
                                                            ? {
                                                                backgroundColor:
                                                                    BRAND.primary,
                                                            }
                                                            : {}
                                                    }
                                                >
                                                    {scanResult.status.toUpperCase()}
                                                </Badge>
                                                <Badge
                                                    variant={
                                                        scanResult.is_expired
                                                            ? 'destructive'
                                                            : 'secondary'
                                                    }
                                                >
                                                    {scanResult.is_expired
                                                        ? 'EXPIRED'
                                                        : `${Math.floor(scanResult.days_until_expiry)} hari lagi`}
                                                </Badge>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3 rounded-lg bg-muted p-4">
                                        <div>
                                            <p className="text-xs font-medium text-muted-foreground">
                                                Tanggal Expired
                                            </p>
                                            <p className="text-sm font-semibold">
                                                {scanResult.membership_expiry_formatted ||
                                                    'N/A'}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-xs font-medium text-muted-foreground">
                                                Check-in Terakhir
                                            </p>
                                            <p className="text-sm font-semibold">
                                                {scanResult.last_checkin_formatted ||
                                                    'Belum pernah'}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-xs font-medium text-muted-foreground">
                                                Nomor Kartu
                                            </p>
                                            <p className="font-mono text-sm font-semibold">
                                                {scanResult.card_number}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-xs font-medium text-muted-foreground">
                                                Paket
                                            </p>
                                            <p className="text-sm font-semibold">
                                                {
                                                    scanResult.membership_plan_name
                                                }
                                            </p>
                                        </div>
                                    </div>

                                    {scanResult.is_expired && (
                                        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                                            ⚠️ Membership sudah expired — member
                                            tidak bisa check-in.
                                        </div>
                                    )}

                                    {scanResult.has_checked_in_today && (
                                        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800 flex items-start gap-2 shadow-sm">
                                            <span className="text-base mt-0.5">⚠️</span>
                                            <div>
                                                <p className="font-bold">Sudah Check-in Hari Ini</p>
                                                <p className="text-xs opacity-90 mt-0.5">
                                                    Member ini sudah melakukan check-in hari ini pada pukul <strong>{scanResult.last_checkin_today_time}</strong>.
                                                </p>
                                            </div>
                                        </div>
                                    )}

                                    {!scanResult.is_expired && (
                                        <div>
                                            <Label htmlFor="modal-notes">
                                                Catatan Check-in (Opsional)
                                            </Label>
                                            <Textarea
                                                id="modal-notes"
                                                value={checkinData.notes}
                                                onChange={(e) =>
                                                    setCheckinData(
                                                        'notes',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Tambahkan catatan khusus..."
                                                className="mt-1"
                                                rows={2}
                                            />
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        <DialogFooter className="border-t px-6 py-4">
                            <div className="flex w-full items-center justify-between gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        setShowMemberModal(false);
                                        isProcessingRef.current = false;
                                        setLastScannedCode('');
                                        startQRScanner();
                                    }}
                                >
                                    <Scan className="mr-2 h-4 w-4" />
                                    Scan Lagi
                                </Button>
                                <div className="flex gap-2">
                                    {scanResult?.is_expired &&
                                        externalProps.onSwitchToRenew && (
                                            <Button
                                                variant="destructive"
                                                size="sm"
                                                onClick={() => {
                                                    setShowMemberModal(false);
                                                    externalProps.onSwitchToRenew?.(
                                                        scanResult.card_number,
                                                    );
                                                }}
                                            >
                                                <RefreshCw className="mr-2 h-4 w-4" />
                                                Perpanjang
                                            </Button>
                                        )}
                                    <Button
                                        size="sm"
                                        onClick={handleCheckIn}
                                        disabled={
                                            checkingIn ||
                                            (scanResult &&
                                                (!scanResult.is_active ||
                                                    scanResult.is_expired))
                                        }
                                        style={
                                            scanResult?.has_checked_in_today
                                                ? {
                                                    backgroundColor: '#f59e0b', // Amber 500
                                                    color: 'white',
                                                }
                                                : {
                                                    backgroundColor: BRAND.primary,
                                                    color: 'white',
                                                }
                                        }
                                    >
                                        {checkingIn ? (
                                            <>
                                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                Memproses...
                                            </>
                                        ) : (
                                            <>
                                                <CheckCircle className="mr-2 h-4 w-4" />
                                                {scanResult?.has_checked_in_today ? 'Check-in Lagi' : 'Check-in'}
                                            </>
                                        )}
                                    </Button>
                                </div>
                            </div>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
        </TooltipProvider>
    );
}