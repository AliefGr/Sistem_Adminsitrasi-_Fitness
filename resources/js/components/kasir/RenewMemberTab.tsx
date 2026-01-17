// resources/js/components/kasir/RenewalTab.tsx
import { router, useForm, usePage } from '@inertiajs/react';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { route } from 'ziggy-js';

// Shadcn Components
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';

// Icons
import {
    AlertTriangle,
    ArrowRight,
    Banknote,
    CheckCircle,
    Copy,
    CreditCard,
    Download,
    Gem,
    Loader2,
    Printer,
    QrCode,
    Receipt,
    RefreshCw,
    Scan,
    Search,
    Smartphone,
    SmartphoneCharging,
    Sparkles,
    Zap,
} from 'lucide-react';

// BRAND COLOR
const BRAND_COLOR = '#d3d622';

interface PageProps {
    membership_plans?: any[];
    renewal_success?: string;
    renewal_error?: string;
    invoice_data?: any;
    member_info?: any;
    scan_success?: string;
    scan_error?: string;
    scan_warning?: string;
    checkin_count_today?: number;
    flash?: any;
}

interface MemberInfo {
    id: number;
    name: string;
    member_code: string;
    card_number: string;
    current_expiry: string | null;
    current_expiry_formatted: string;
    current_plan: string;
    status: string;
    is_expired: boolean;
    days_until_expiry: number;
    is_active: boolean;
    photo_url?: string;
}

interface CalculationResult {
    plan: {
        name: string;
        price: number;
        price_formatted: string;
        duration_days: number;
        duration_formatted: string;
    };
    member: {
        name: string;
        current_expiry: string;
        new_expiry: string;
        days_added: number;
    };
    calculation: {
        subtotal: number;
        tax: number;
        total: number;
        total_formatted: string;
    };
}

export default function RenewalTab() {
    const page = usePage<PageProps>();
    const props = page.props;

    // State management
    const [step, setStep] = useState<number>(1);
    const [searchMethod, setSearchMethod] = useState<'scan' | 'manual'>(
        'manual',
    );
    const [memberInfo, setMemberInfo] = useState<MemberInfo | null>(null);
    const [searchResults, setSearchResults] = useState<MemberInfo[]>([]);
    const [selectedPlan, setSelectedPlan] = useState<any | null>(null);
    const [calculation, setCalculation] = useState<CalculationResult | null>(
        null,
    );
    const [isLoading, setIsLoading] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState<
        'cash' | 'qris' | 'transfer'
    >('cash');
    const [showQRCode, setShowQRCode] = useState(false);

    // Form untuk member search
    const {
        data: searchData,
        setData: setSearchData,
        post: searchPost,
        processing: searching,
        reset: resetSearch,
    } = useForm({
        card_number: '',
    });

    // Form untuk renewal
    const {
        data: renewalData,
        setData: setRenewalData,
        post: renewPost,
        processing: renewProcessing,
        reset: resetRenewal,
    } = useForm({
        member_id: '',
        plan_id: '',
        payment_method: 'cash',
        notes: '',
    });

    // Initialize plans dari props
    useEffect(() => {
        if (
            props.membership_plans &&
            props.membership_plans.length > 0 &&
            !selectedPlan
        ) {
            setSelectedPlan(props.membership_plans[0]);
            setRenewalData('plan_id', props.membership_plans[0].id.toString());
        }
    }, [props.membership_plans]);

    // Handle success/error messages dari Inertia
    useEffect(() => {
        if (props.renewal_success) {
            toast.success(props.renewal_success);
            setStep(4);
        }

        if (props.renewal_error) {
            toast.error(props.renewal_error);
        }
    }, [props.renewal_success, props.renewal_error]);

    // Handle scan tab redirect
    const handleScanRedirect = () => {
        // Redirect ke scan tab dengan parameter
        router.visit(route('kasir.index', { tab: 'scan' }), {
            preserveScroll: true,
            onSuccess: () => {
                toast.info('Gunakan tab Scan untuk scan kartu member');
            },
        });
    };

    const handleSelectMember = (m: MemberInfo) => {
        setMemberInfo(m);
        setRenewalData('member_id', m.id.toString());
        setStep(2);
        toast.success(`Member dipilih: ${m.name}`);
        if (props.membership_plans && props.membership_plans.length > 0) {
            calculateRenewal(m.id, props.membership_plans[0].id);
        }
    };

    // Search member dengan INERTIA
    const handleSearchMember = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!searchData.card_number.trim()) {
            toast.error('Masukkan nomor kartu atau nama member');
            return;
        }

        setSearchData('card_number', searchData.card_number.trim());

        searchPost(route('renewal.search'), {
            preserveScroll: true,
            onSuccess: (page) => {
                const pageProps = page.props as any;
                if (pageProps.member_info) {
                    const memberData = pageProps.member_info;

                    setMemberInfo({
                        id: memberData.id,
                        name: memberData.name,
                        member_code: memberData.member_code,
                        card_number: memberData.card_number,
                        current_expiry: memberData.membership_expiry,
                        current_expiry_formatted:
                            memberData.membership_expiry_formatted ||
                            'Tidak aktif',
                        current_plan:
                            memberData.membership_plan_name ||
                            'Tidak ada paket',
                        status: memberData.status,
                        is_expired: memberData.is_expired,
                        days_until_expiry: memberData.days_until_expiry,
                        is_active: memberData.is_active,
                        photo_url: memberData.photo_url,
                    });

                    setRenewalData('member_id', memberData.id.toString());
                    setStep(2);
                    toast.success('Member ditemukan!');

                    // Auto-calculate dengan first plan
                    if (
                        props.membership_plans &&
                        props.membership_plans.length > 0
                    ) {
                        calculateRenewal(
                            memberData.id,
                            props.membership_plans[0].id,
                        );
                    }
                } else if (pageProps.scan_error) {
                    toast.error(pageProps.renewal_error);
                } else if (
                    Array.isArray(pageProps.renewal_search_results) &&
                    pageProps.renewal_search_results.length > 0
                ) {
                    const results: MemberInfo[] =
                        pageProps.renewal_search_results.map((m: any) => ({
                            id: m.id,
                            name: m.name,
                            member_code: m.member_code,
                            card_number: m.card_number,
                            current_expiry: m.membership_expiry,
                            current_expiry_formatted:
                                m.membership_expiry_formatted || 'Tidak aktif',
                            current_plan:
                                m.membership_plan_name || 'Tidak ada paket',
                            status: m.status,
                            is_expired: m.is_expired,
                            days_until_expiry: m.days_until_expiry,
                            is_active: m.is_active,
                            photo_url: m.photo_url,
                        }));
                    setSearchResults(results);
                    setMemberInfo(null);
                    toast.info(
                        `Ditemukan ${results.length} member, silakan pilih salah satu`,
                    );
                }
            },
            onError: (errors) => {
                console.error('Search errors:', errors);
                toast.error('Gagal mencari member');
            },
        });
    };

    // Calculate renewal
    const calculateRenewal = async (memberId: number, planId: number) => {
        const plan = props.membership_plans?.find((p) => p.id === planId);
        if (!plan || !memberInfo) return;

        try {
            // Calculate new expiry
            let currentExpiry = memberInfo.current_expiry
                ? new Date(memberInfo.current_expiry)
                : new Date();
            if (currentExpiry < new Date()) {
                currentExpiry = new Date(); // Reset jika expired
            }

            const newExpiry = new Date(currentExpiry);
            newExpiry.setDate(newExpiry.getDate() + plan.duration_days);

            setCalculation({
                plan: {
                    name: plan.name,
                    price: plan.price,
                    price_formatted: plan.price_formatted,
                    duration_days: plan.duration_days,
                    duration_formatted: plan.duration_formatted,
                },
                member: {
                    name: memberInfo.name,
                    current_expiry: memberInfo.current_expiry_formatted,
                    new_expiry: newExpiry.toLocaleDateString('id-ID', {
                        weekday: 'long',
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                    }),
                    days_added: plan.duration_days,
                },
                calculation: {
                    subtotal: plan.price,
                    tax: 0,
                    total: plan.price,
                    total_formatted: plan.price_formatted,
                },
            });

            // Update renewal form
            setRenewalData({
                ...renewalData,
                plan_id: planId.toString(),
            });
        } catch (error) {
            console.error('Calculation error:', error);
            toast.error('Gagal menghitung renewal');
        }
    };

    // Handle plan selection
    const handleSelectPlan = (plan: any) => {
        setSelectedPlan(plan);
        if (memberInfo) {
            calculateRenewal(memberInfo.id, plan.id);
        }
    };

    // Process renewal dengan INERTIA
    const handleRenew = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!memberInfo || !selectedPlan) {
            toast.error('Pilih member dan paket terlebih dahulu');
            return;
        }

        // Validasi akhir
        if (!memberInfo.is_active && memberInfo.status !== 'inactive') {
            toast.error(`Member tidak aktif (Status: ${memberInfo.status})`);
            return;
        }

        renewPost(route('renewal.process'), {
            preserveScroll: true,
            onSuccess: () => {
                // Success dihandle oleh useEffect
                resetRenewal();
            },
            onError: (errors) => {
                console.error('Renewal errors:', errors);
                toast.error('Gagal memproses perpanjangan');
            },
        });
    };

    // Reset form
    const handleReset = () => {
        setStep(1);
        setMemberInfo(null);
        setSelectedPlan(null);
        setCalculation(null);
        setPaymentMethod('cash');
        setShowQRCode(false);
        resetSearch();
        resetRenewal();

        // Clear flash messages
        router.visit(route('kasir.index', { tab: 'renew' }), {
            preserveScroll: true,
            preserveState: false,
            data: { clear_flash: true },
        });
    };

    // Format currency
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(amount);
    };

    // Render step 1: Member Search
    const renderStep1 = () => (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
        >
            <div className="text-center">
                <div className="mb-4 inline-flex items-center justify-center rounded-full bg-gradient-to-r from-yellow-100 to-yellow-50 p-4">
                    <RefreshCw
                        className="h-10 w-10"
                        style={{ color: BRAND_COLOR }}
                    />
                </div>
                <h2 className="text-2xl font-bold text-gray-800">
                    Perpanjang Membership
                </h2>
                <p className="mt-2 text-gray-600">
                    Cari member yang ingin memperpanjang keanggotaan
                </p>
            </div>

            <Card className="border-2 border-gray-200 shadow-sm">
                <CardHeader className="pb-4">
                    <CardTitle className="flex items-center gap-2">
                        <Search className="h-5 w-5" />
                        Cari Member
                    </CardTitle>
                    <CardDescription>
                        Pilih metode pencarian member
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Tabs
                        value={searchMethod}
                        onValueChange={(v: any) => setSearchMethod(v)}
                        className="w-full"
                    >
                        <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="manual" className="gap-2">
                                <Smartphone className="h-4 w-4" />
                                Manual Input
                            </TabsTrigger>
                            <TabsTrigger value="scan" className="gap-2">
                                <QrCode className="h-4 w-4" />
                                Scan Kartu
                            </TabsTrigger>
                        </TabsList>

                        <TabsContent value="manual" className="space-y-4 pt-6">
                            <form onSubmit={handleSearchMember}>
                                <div className="space-y-4">
                                    <div>
                                        <Label
                                            htmlFor="search_query"
                                            className="mb-2 flex items-center gap-2"
                                        >
                                            <CreditCard className="h-4 w-4" />
                                            Nomor Kartu / Nama Member
                                        </Label>
                                        <Input
                                            id="search_query"
                                            placeholder="Contoh: BG25010012 atau Nama Member"
                                            value={searchData.card_number}
                                            onChange={(e) =>
                                                setSearchData(
                                                    'card_number',
                                                    e.target.value.toUpperCase(),
                                                )
                                            }
                                            className="h-12 border-2 text-lg"
                                            autoFocus
                                            disabled={searching}
                                        />
                                        <p className="mt-2 text-sm text-gray-500">
                                            Tekan Enter untuk mencari
                                        </p>
                                    </div>

                                    <Button
                                        type="submit"
                                        disabled={
                                            searching ||
                                            !searchData.card_number.trim()
                                        }
                                        className="h-12 w-full gap-2 text-lg"
                                        style={{
                                            backgroundColor: BRAND_COLOR,
                                            color: 'white',
                                            borderColor: BRAND_COLOR,
                                        }}
                                    >
                                        {searching ? (
                                            <>
                                                <Loader2 className="h-4 w-4 animate-spin" />
                                                Mencari...
                                            </>
                                        ) : (
                                            <>
                                                <Search className="h-4 w-4" />
                                                Cari Member
                                            </>
                                        )}
                                    </Button>
                                </div>
                            </form>
                        </TabsContent>

                        <TabsContent value="scan" className="pt-6">
                            <div className="py-8 text-center">
                                <div className="mb-6 inline-flex items-center justify-center rounded-full bg-blue-100 p-6">
                                    <Scan className="h-12 w-12 text-blue-600" />
                                </div>
                                <h3 className="mb-3 text-xl font-semibold text-gray-800">
                                    Scan Kartu Member
                                </h3>
                                <p className="mb-6 text-gray-600">
                                    Gunakan scanner di tab "Scan Member" untuk
                                    scan kartu member
                                </p>
                                <Button
                                    onClick={handleScanRedirect}
                                    className="h-12 gap-2 px-8"
                                    style={{
                                        backgroundColor: BRAND_COLOR,
                                        color: 'white',
                                    }}
                                >
                                    <ArrowRight className="h-4 w-4" />
                                    Buka Tab Scan
                                </Button>
                                <p className="mt-4 text-sm text-gray-500">
                                    Setelah scan berhasil, kembali ke tab ini
                                    untuk melanjutkan
                                </p>
                            </div>
                        </TabsContent>
                    </Tabs>
                </CardContent>
            </Card>

            {searchResults.length > 1 && (
                <Card className="border-2 border-blue-200">
                    <CardHeader className="pb-2">
                        <CardTitle>Hasil Pencarian</CardTitle>
                        <CardDescription>
                            Pilih member yang sesuai
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        {searchResults.map((m) => (
                            <div
                                key={m.id}
                                className="flex items-center justify-between rounded-md border p-3"
                            >
                                <div>
                                    <div className="font-semibold">
                                        {m.name}
                                    </div>
                                    <div className="text-sm text-gray-600">
                                        Kode: {m.member_code} • Kartu:{' '}
                                        {m.card_number}
                                    </div>
                                    <div className="text-xs text-gray-500">
                                        Paket: {m.current_plan} • Exp:{' '}
                                        {m.current_expiry_formatted || '-'}
                                    </div>
                                </div>
                                <Button
                                    onClick={() => handleSelectMember(m)}
                                    className="gap-2"
                                >
                                    <CheckCircle className="h-4 w-4" /> Pilih
                                </Button>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            )}

            {/* Quick Stats */}
            <div className="grid grid-cols-3 gap-4">
                <Card
                    className="border-l-4"
                    style={{ borderLeftColor: BRAND_COLOR }}
                >
                    <CardContent className="pt-6">
                        <div className="text-center">
                            <div
                                className="text-2xl font-bold"
                                style={{ color: BRAND_COLOR }}
                            >
                                0
                            </div>
                            <div className="text-sm text-gray-600">
                                Renewal Hari Ini
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6">
                        <div className="text-center">
                            <div className="text-2xl font-bold text-blue-600">
                                0
                            </div>
                            <div className="text-sm text-gray-600">Pending</div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6">
                        <div className="text-center">
                            <div className="text-2xl font-bold text-green-600">
                                Rp 0
                            </div>
                            <div className="text-sm text-gray-600">Revenue</div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </motion.div>
    );

    // Render step 2: Plan Selection
    const renderStep2 = () => (
        <motion.div
            key="step-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
        >
            {/* Member Info Card */}
            {memberInfo && (
                <Card className="border-2 border-gray-200 shadow-sm">
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <Avatar
                                    className="h-16 w-16 border-2"
                                    style={{ borderColor: BRAND_COLOR }}
                                >
                                    <AvatarImage src={memberInfo.photo_url} />
                                    <AvatarFallback
                                        className="text-lg font-bold"
                                        style={{
                                            backgroundColor: BRAND_COLOR,
                                            color: 'white',
                                        }}
                                    >
                                        {memberInfo.name.charAt(0)}
                                    </AvatarFallback>
                                </Avatar>
                                <div>
                                    <CardTitle className="text-xl">
                                        {memberInfo.name}
                                    </CardTitle>
                                    <CardDescription className="mt-1 flex items-center gap-2">
                                        <span className="font-mono">
                                            {memberInfo.member_code}
                                        </span>
                                        <Badge
                                            variant={
                                                memberInfo.is_active
                                                    ? 'default'
                                                    : 'destructive'
                                            }
                                            className={
                                                memberInfo.is_active ? '' : ''
                                            }
                                            style={
                                                memberInfo.is_active
                                                    ? {
                                                          backgroundColor:
                                                              BRAND_COLOR,
                                                      }
                                                    : {}
                                            }
                                        >
                                            {memberInfo.is_active
                                                ? 'AKTIF'
                                                : 'TIDAK AKTIF'}
                                        </Badge>
                                    </CardDescription>
                                </div>
                            </div>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                    setStep(1);
                                    setMemberInfo(null);
                                }}
                                className="text-gray-600"
                            >
                                <RefreshCw className="mr-2 h-4 w-4" />
                                Ganti Member
                            </Button>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                            <div>
                                <p className="text-sm font-medium text-gray-500">
                                    Kartu
                                </p>
                                <p className="font-mono font-semibold">
                                    {memberInfo.card_number}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-500">
                                    Paket Saat Ini
                                </p>
                                <p className="font-semibold">
                                    {memberInfo.current_plan}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-500">
                                    Expiry
                                </p>
                                <p
                                    className={`font-semibold ${memberInfo.is_expired ? 'text-red-600' : 'text-gray-800'}`}
                                >
                                    {memberInfo.current_expiry_formatted}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-500">
                                    Sisa Hari
                                </p>
                                <p
                                    className={`font-semibold ${memberInfo.days_until_expiry <= 7 ? 'text-amber-600' : 'text-green-600'}`}
                                >
                                    {memberInfo.days_until_expiry > 0
                                        ? `${memberInfo.days_until_expiry} hari`
                                        : 'EXPIRED'}
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Plan Selection */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Gem
                            className="h-5 w-5"
                            style={{ color: BRAND_COLOR }}
                        />
                        Pilih Paket Membership
                    </CardTitle>
                    <CardDescription>
                        Pilih paket yang ingin diperpanjang
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {!props.membership_plans ||
                    props.membership_plans.length === 0 ? (
                        <Alert className="border-amber-200 bg-amber-50">
                            <AlertTriangle className="h-4 w-4 text-amber-600" />
                            <AlertTitle>Tidak ada paket tersedia</AlertTitle>
                            <AlertDescription>
                                Silakan tambah paket membership terlebih dahulu
                                di panel admin.
                            </AlertDescription>
                        </Alert>
                    ) : (
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                            {props.membership_plans.map((plan) => (
                                <motion.div
                                    key={plan.id}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                >
                                    <Card
                                        className={`h-full cursor-pointer border-2 transition-all ${
                                            selectedPlan?.id === plan.id
                                                ? 'border-yellow-400 shadow-lg'
                                                : 'border-gray-200 hover:border-yellow-300'
                                        }`}
                                        onClick={() => handleSelectPlan(plan)}
                                    >
                                        <CardHeader className="pb-3">
                                            <CardTitle className="text-lg">
                                                {plan.name}
                                            </CardTitle>
                                            <CardDescription>
                                                {plan.duration_formatted}
                                            </CardDescription>
                                        </CardHeader>
                                        <CardContent className="pb-3">
                                            <div
                                                className="mb-2 text-2xl font-bold"
                                                style={{ color: BRAND_COLOR }}
                                            >
                                                {plan.price_formatted}
                                            </div>
                                            <p className="line-clamp-2 text-sm text-gray-600">
                                                {plan.description}
                                            </p>
                                        </CardContent>
                                        <CardFooter>
                                            <Button
                                                variant={
                                                    selectedPlan?.id === plan.id
                                                        ? 'default'
                                                        : 'outline'
                                                }
                                                className="w-full"
                                                style={
                                                    selectedPlan?.id === plan.id
                                                        ? {
                                                              backgroundColor:
                                                                  BRAND_COLOR,
                                                              color: 'white',
                                                              borderColor:
                                                                  BRAND_COLOR,
                                                          }
                                                        : {}
                                                }
                                            >
                                                {selectedPlan?.id ===
                                                plan.id ? (
                                                    <>
                                                        <CheckCircle className="mr-2 h-4 w-4" />
                                                        Terpilih
                                                    </>
                                                ) : (
                                                    'Pilih Paket'
                                                )}
                                            </Button>
                                        </CardFooter>
                                    </Card>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Calculation Preview */}
            {calculation && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <Card className="border-2 bg-gradient-to-r from-gray-50 to-white">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Receipt className="h-5 w-5" />
                                Ringkasan Pembayaran
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-sm font-medium text-gray-500">
                                            Paket Dipilih
                                        </p>
                                        <p className="font-semibold">
                                            {calculation.plan.name}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-500">
                                            Durasi
                                        </p>
                                        <p className="font-semibold">
                                            {
                                                calculation.plan
                                                    .duration_formatted
                                            }
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-500">
                                            Expiry Saat Ini
                                        </p>
                                        <p className="font-semibold">
                                            {calculation.member.current_expiry}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-500">
                                            Expiry Baru
                                        </p>
                                        <p className="font-semibold text-green-600">
                                            {calculation.member.new_expiry}
                                        </p>
                                    </div>
                                </div>

                                <Separator />

                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <span>Harga Paket</span>
                                        <span className="font-semibold">
                                            {
                                                calculation.calculation
                                                    .total_formatted
                                            }
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Pajak (0%)</span>
                                        <span>Rp 0</span>
                                    </div>
                                    <Separator />
                                    <div className="flex justify-between text-lg font-bold">
                                        <span>Total Pembayaran</span>
                                        <span style={{ color: BRAND_COLOR }}>
                                            {
                                                calculation.calculation
                                                    .total_formatted
                                            }
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                        <CardFooter>
                            <Button
                                onClick={() => setStep(3)}
                                disabled={!selectedPlan}
                                className="h-12 w-full gap-2"
                                style={{
                                    backgroundColor: BRAND_COLOR,
                                    color: 'white',
                                }}
                            >
                                Lanjut ke Pembayaran
                                <ArrowRight className="h-4 w-4" />
                            </Button>
                        </CardFooter>
                    </Card>
                </motion.div>
            )}

            {/* Navigation */}
            <div className="flex justify-between">
                <Button
                    variant="outline"
                    onClick={() => setStep(1)}
                    className="gap-2"
                >
                    ← Kembali
                </Button>
                {calculation && (
                    <Button
                        onClick={() => setStep(3)}
                        disabled={!selectedPlan}
                        className="gap-2"
                        style={{
                            backgroundColor: BRAND_COLOR,
                            color: 'white',
                        }}
                    >
                        Lanjut ke Pembayaran
                        <Zap className="h-4 w-4" />
                    </Button>
                )}
            </div>
        </motion.div>
    );

    // Render step 3: Payment
    const renderStep3 = () => (
        <motion.div
            key="step-3"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
        >
            <Card className="border-2 border-gray-200 shadow-sm">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <CreditCard className="h-5 w-5" />
                        Metode Pembayaran
                    </CardTitle>
                    <CardDescription>
                        Pilih metode pembayaran untuk perpanjangan
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleRenew}>
                        <div className="space-y-6">
                            {/* Payment Method Selection */}
                            <div>
                                <Label className="mb-4 block text-lg font-medium">
                                    Pilih Metode Pembayaran
                                </Label>
                                <RadioGroup
                                    value={paymentMethod}
                                    onValueChange={(
                                        value: 'cash' | 'qris' | 'transfer',
                                    ) => {
                                        setPaymentMethod(value);
                                        setRenewalData('payment_method', value);
                                        if (value === 'qris') {
                                            setShowQRCode(true);
                                        } else {
                                            setShowQRCode(false);
                                        }
                                    }}
                                    className="grid grid-cols-1 gap-4 md:grid-cols-3"
                                >
                                    <div>
                                        <RadioGroupItem
                                            value="cash"
                                            id="cash"
                                            className="peer sr-only"
                                        />
                                        <Label
                                            htmlFor="cash"
                                            className="flex cursor-pointer flex-col items-center justify-between rounded-md border-2 border-gray-200 bg-white p-4 peer-data-[state=checked]:border-yellow-500 peer-data-[state=checked]:bg-yellow-50 hover:bg-gray-50 hover:text-gray-900 [&:has([data-state=checked])]:border-yellow-500 [&:has([data-state=checked])]:bg-yellow-50"
                                            style={
                                                paymentMethod === 'cash'
                                                    ? {
                                                          borderColor:
                                                              BRAND_COLOR,
                                                      }
                                                    : {}
                                            }
                                        >
                                            <Banknote className="mb-2 h-8 w-8" />
                                            <span className="font-semibold">
                                                Cash
                                            </span>
                                            <span className="text-sm text-gray-500">
                                                Bayar tunai di kasir
                                            </span>
                                        </Label>
                                    </div>

                                    <div>
                                        <RadioGroupItem
                                            value="qris"
                                            id="qris"
                                            className="peer sr-only"
                                        />
                                        <Label
                                            htmlFor="qris"
                                            className="flex cursor-pointer flex-col items-center justify-between rounded-md border-2 border-gray-200 bg-white p-4 peer-data-[state=checked]:border-yellow-500 peer-data-[state=checked]:bg-yellow-50 hover:bg-gray-50 hover:text-gray-900 [&:has([data-state=checked])]:border-yellow-500 [&:has([data-state=checked])]:bg-yellow-50"
                                            style={
                                                paymentMethod === 'qris'
                                                    ? {
                                                          borderColor:
                                                              BRAND_COLOR,
                                                      }
                                                    : {}
                                            }
                                        >
                                            <SmartphoneCharging className="mb-2 h-8 w-8" />
                                            <span className="font-semibold">
                                                QRIS
                                            </span>
                                            <span className="text-sm text-gray-500">
                                                Scan QR Code
                                            </span>
                                        </Label>
                                    </div>

                                    <div>
                                        <RadioGroupItem
                                            value="transfer"
                                            id="transfer"
                                            className="peer sr-only"
                                        />
                                        <Label
                                            htmlFor="transfer"
                                            className="flex cursor-pointer flex-col items-center justify-between rounded-md border-2 border-gray-200 bg-white p-4 peer-data-[state=checked]:border-yellow-500 peer-data-[state=checked]:bg-yellow-50 hover:bg-gray-50 hover:text-gray-900 [&:has([data-state=checked])]:border-yellow-500 [&:has([data-state=checked])]:bg-yellow-50"
                                            style={
                                                paymentMethod === 'transfer'
                                                    ? {
                                                          borderColor:
                                                              BRAND_COLOR,
                                                      }
                                                    : {}
                                            }
                                        >
                                            <RefreshCw className="mb-2 h-8 w-8" />
                                            <span className="font-semibold">
                                                Transfer
                                            </span>
                                            <span className="text-sm text-gray-500">
                                                Bank Transfer
                                            </span>
                                        </Label>
                                    </div>
                                </RadioGroup>
                            </div>

                            {/* QR Code Display */}
                            {showQRCode &&
                                paymentMethod === 'qris' &&
                                calculation && (
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        className="rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 p-6 text-center"
                                    >
                                        <div className="mb-4">
                                            <div className="inline-flex h-48 w-48 items-center justify-center rounded-lg border-4 border-gray-300 bg-white">
                                                {/* Fake QR Code */}
                                                <div className="grid grid-cols-8 gap-1">
                                                    {Array.from({
                                                        length: 64,
                                                    }).map((_, i) => (
                                                        <div
                                                            key={i}
                                                            className="h-4 w-4 rounded-sm bg-black"
                                                            style={{
                                                                opacity:
                                                                    Math.random() >
                                                                    0.3
                                                                        ? 1
                                                                        : 0,
                                                            }}
                                                        />
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                        <p className="mb-2 text-sm text-gray-600">
                                            Scan QR Code di atas untuk
                                            pembayaran
                                        </p>
                                        <p
                                            className="text-lg font-bold"
                                            style={{ color: BRAND_COLOR }}
                                        >
                                            {
                                                calculation.calculation
                                                    .total_formatted
                                            }
                                        </p>
                                        <p className="mt-2 text-xs text-gray-500">
                                            QR Code akan expired dalam 24 jam
                                        </p>
                                    </motion.div>
                                )}

                            {/* Transfer Instructions */}
                            {paymentMethod === 'transfer' && (
                                <Alert className="border-blue-200 bg-blue-50">
                                    <Banknote className="h-4 w-4 text-blue-600" />
                                    <AlertTitle>Instruksi Transfer</AlertTitle>
                                    <AlertDescription className="space-y-2">
                                        <p>Transfer ke rekening berikut:</p>
                                        <div className="rounded border bg-white p-3">
                                            <p className="font-mono font-bold">
                                                BRI: 1234-5678-9012-3456
                                            </p>
                                            <p className="text-sm">
                                                a.n. Bandy Gym Indonesia
                                            </p>
                                        </div>
                                        <p className="mt-2 text-sm">
                                            Setelah transfer, konfirmasi ke
                                            kasir dengan menunjukkan bukti
                                            transfer.
                                        </p>
                                    </AlertDescription>
                                </Alert>
                            )}

                            {/* Notes */}
                            <div>
                                <Label
                                    htmlFor="notes"
                                    className="mb-2 flex items-center gap-2"
                                >
                                    <Receipt className="h-4 w-4" />
                                    Catatan (Opsional)
                                </Label>
                                <Textarea
                                    id="notes"
                                    value={renewalData.notes}
                                    onChange={(e) =>
                                        setRenewalData('notes', e.target.value)
                                    }
                                    placeholder="Tambahkan catatan khusus untuk transaksi ini..."
                                    className="min-h-[100px] resize-none border-2"
                                    rows={3}
                                />
                            </div>

                            {/* Summary */}
                            {calculation && (
                                <Card className="bg-gradient-to-r from-gray-50 to-white">
                                    <CardContent className="pt-6">
                                        <div className="space-y-3">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <p className="font-medium text-gray-700">
                                                        Total Pembayaran
                                                    </p>
                                                    <p className="text-sm text-gray-500">
                                                        {memberInfo?.name}
                                                    </p>
                                                </div>
                                                <div className="text-right">
                                                    <p
                                                        className="text-3xl font-bold"
                                                        style={{
                                                            color: BRAND_COLOR,
                                                        }}
                                                    >
                                                        {
                                                            calculation
                                                                .calculation
                                                                .total_formatted
                                                        }
                                                    </p>
                                                    <p className="text-sm text-gray-500">
                                                        Via{' '}
                                                        {paymentMethod.toUpperCase()}
                                                    </p>
                                                </div>
                                            </div>
                                            <Separator />
                                            <div className="grid grid-cols-2 gap-2 text-sm">
                                                <div>
                                                    <p className="text-gray-500">
                                                        Paket
                                                    </p>
                                                    <p className="font-medium">
                                                        {calculation.plan.name}
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-gray-500">
                                                        Expiry Baru
                                                    </p>
                                                    <p className="font-medium text-green-600">
                                                        {
                                                            calculation.member
                                                                .new_expiry
                                                        }
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            )}

                            {/* Action Buttons */}
                            <div className="flex gap-3">
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="h-12 flex-1"
                                    onClick={() => setStep(2)}
                                >
                                    ← Kembali
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={renewProcessing}
                                    className="h-12 flex-1 gap-2 text-lg"
                                    style={{
                                        backgroundColor: BRAND_COLOR,
                                        color: 'white',
                                    }}
                                >
                                    {renewProcessing ? (
                                        <>
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                            Memproses...
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircle className="h-4 w-4" />
                                            Konfirmasi Pembayaran
                                        </>
                                    )}
                                </Button>
                            </div>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </motion.div>
    );

    // Render step 4: Success
    const renderStep4 = () => {
        if (!props.invoice_data) {
            return (
                <div className="py-12 text-center">
                    <Loader2 className="mx-auto h-12 w-12 animate-spin text-gray-400" />
                    <p className="mt-4 text-gray-600">Memuat data invoice...</p>
                </div>
            );
        }

        const invoice = props.invoice_data;

        return (
            <motion.div
                key="step-4"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-6"
            >
                <Card className="border-2 border-green-200 bg-gradient-to-br from-green-50 to-white shadow-lg">
                    <CardContent className="pt-12 pb-12 text-center">
                        <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-r from-green-500 to-emerald-600 shadow-lg">
                            <CheckCircle className="h-12 w-12 text-white" />
                        </div>

                        <h2 className="mb-3 text-3xl font-bold text-green-800">
                            ✅ Perpanjangan Berhasil!
                        </h2>

                        <p className="mx-auto mb-8 max-w-2xl text-lg text-green-700">
                            Membership{' '}
                            <span className="font-bold">
                                {invoice.member_name}
                            </span>{' '}
                            telah diperpanjang sampai{' '}
                            <span className="font-bold text-green-800">
                                {invoice.new_expiry}
                            </span>
                        </p>

                        <div className="mx-auto max-w-md space-y-6">
                            <Card className="border-2 border-gray-200 shadow-sm">
                                <CardContent className="pt-6">
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-sm font-medium text-gray-500">
                                                    Invoice Number
                                                </p>
                                                <p className="font-mono text-lg font-bold">
                                                    {invoice.invoice_number}
                                                </p>
                                            </div>
                                            <Badge
                                                className="px-3 py-1"
                                                style={{
                                                    backgroundColor:
                                                        BRAND_COLOR,
                                                }}
                                            >
                                                {invoice.payment_method.toUpperCase()}
                                            </Badge>
                                        </div>

                                        <Separator />

                                        <div className="space-y-2">
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">
                                                    Member
                                                </span>
                                                <span className="font-medium">
                                                    {invoice.member_name}
                                                </span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">
                                                    Kode
                                                </span>
                                                <span className="font-mono font-medium">
                                                    {invoice.member_code}
                                                </span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">
                                                    Paket
                                                </span>
                                                <span className="font-medium">
                                                    {invoice.plan_name}
                                                </span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">
                                                    Durasi
                                                </span>
                                                <span className="font-medium">
                                                    {invoice.duration}
                                                </span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">
                                                    Tanggal
                                                </span>
                                                <span className="font-medium">
                                                    {invoice.transaction_date}
                                                </span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">
                                                    Kasir
                                                </span>
                                                <span className="font-medium">
                                                    {invoice.staff_name}
                                                </span>
                                            </div>
                                        </div>

                                        <Separator />

                                        <div className="flex items-center justify-between pt-2">
                                            <span className="text-lg font-bold text-gray-800">
                                                Total
                                            </span>
                                            <span
                                                className="text-3xl font-bold"
                                                style={{ color: BRAND_COLOR }}
                                            >
                                                {invoice.total_formatted}
                                            </span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            <div className="flex flex-col gap-3 sm:flex-row">
                                <Button
                                    variant="outline"
                                    className="h-12 flex-1 gap-2"
                                    onClick={() => {
                                        // Print invoice
                                        window.print();
                                    }}
                                >
                                    <Printer className="h-4 w-4" />
                                    Print Invoice
                                </Button>
                                <Button
                                    variant="outline"
                                    className="h-12 flex-1 gap-2"
                                    onClick={() => {
                                        // Copy invoice number
                                        navigator.clipboard.writeText(
                                            invoice.invoice_number,
                                        );
                                        toast.success(
                                            'Invoice number copied to clipboard!',
                                        );
                                    }}
                                >
                                    <Copy className="h-4 w-4" />
                                    Copy Invoice No
                                </Button>
                                <Button
                                    className="h-12 flex-1 gap-2"
                                    style={{
                                        backgroundColor: BRAND_COLOR,
                                        color: 'white',
                                    }}
                                    onClick={() => {
                                        // Download invoice as PDF
                                        toast.info(
                                            'Fitur download PDF akan segera tersedia',
                                        );
                                    }}
                                >
                                    <Download className="h-4 w-4" />
                                    Download PDF
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Button
                        variant="outline"
                        onClick={handleReset}
                        className="h-12 gap-2"
                    >
                        <RefreshCw className="h-4 w-4" />
                        Perpanjang Member Lain
                    </Button>
                    <Button
                        onClick={() => {
                            router.visit(route('kasir.index'));
                        }}
                        className="h-12 gap-2"
                        style={{
                            backgroundColor: BRAND_COLOR,
                            color: 'white',
                        }}
                    >
                        <Sparkles className="h-4 w-4" />
                        Kembali ke Dashboard Kasir
                    </Button>
                </div>
            </motion.div>
        );
    };

    // Main render
    return (
        <div className="flex h-full flex-1 flex-col gap-6 rounded-xl p-4">
            {/* Progress Bar */}
            <div className="space-y-2">
                <div className="flex justify-between text-sm">
                    <span className="font-medium">Langkah {step} dari 4</span>
                    <span>{step * 25}%</span>
                </div>
                <Progress value={step * 25} className="h-2" />
                <div className="flex justify-between text-xs text-gray-500">
                    <span className={step >= 1 ? 'font-bold' : ''}>
                        Cari Member
                    </span>
                    <span className={step >= 2 ? 'font-bold' : ''}>
                        Pilih Paket
                    </span>
                    <span className={step >= 3 ? 'font-bold' : ''}>
                        Pembayaran
                    </span>
                    <span className={step >= 4 ? 'font-bold' : ''}>
                        Selesai
                    </span>
                </div>
            </div>

            {/* Main Content */}
            <AnimatePresence mode="wait">
                {step === 1 && renderStep1()}
                {step === 2 && renderStep2()}
                {step === 3 && renderStep3()}
                {step === 4 && renderStep4()}
            </AnimatePresence>

            {/* Debug Info (Development only) */}
            {process.env.NODE_ENV === 'development' && (
                <div className="mt-8 rounded-lg bg-gray-100/5 p-4 text-xs">
                    <p className="font-bold">Debug Info:</p>
                    <p>Step: {step}</p>
                    <p>Member: {memberInfo?.name || 'None'}</p>
                    <p>Plan: {selectedPlan?.name || 'None'}</p>
                    <p>Payment: {paymentMethod}</p>
                </div>
            )}
        </div>
    );
}
