// resources/js/components/kasir/RenewalTab.tsx
import { router, useForm, usePage } from '@inertiajs/react';
import axios from 'axios';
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
    Calendar,
    CheckCircle,
    Clock,
    Copy,
    CreditCard,
    DollarSign,
    Gem,
    Loader2,
    Mail,
    Printer,
    QrCode,
    Receipt,
    RefreshCw,
    Scan,
    Search,
    SmartphoneCharging,
    Sparkles,
    TrendingUp,
    User,
    Zap,
} from 'lucide-react';

// BRAND COLOR
const BRAND_COLOR = '#d3d622';

interface PageProps {
    membership_plans?: any[];
    flash?: any;
    auth?: any;
}

interface MemberInfo {
    id: number;
    name: string;
    email: string;
    phone: string;
    member_code: string;
    card_number: string;
    member_type: string;
    photo_url?: string;
    status: string;
    is_active: boolean;
    current_plan: string;
    current_expiry: string | null;
    current_expiry_formatted: string;
    is_expired: boolean;
    days_until_expiry: number;
    days_until_expiry_formatted: string;
}

interface PlanInfo {
    id: number;
    name: string;
    description: string;
    duration_days: number;
    duration_formatted: string;
    price: number;
    price_formatted: string;
}

interface CalculationResult {
    member: MemberInfo;
    plan: PlanInfo;
    dates: {
        current_expiry: string | null;
        current_expiry_formatted: string;
        start_date: string;
        new_expiry: string;
        new_expiry_formatted: string;
        days_added: number;
    };
    pricing: {
        subtotal: number;
        subtotal_formatted: string;
        tax: number;
        tax_formatted: string;
        discount: number;
        discount_formatted: string;
        discount_reason: string;
        total: number;
        total_formatted: string;
    };
}

interface RecentRenewal {
    id: number;
    invoice_number: string;
    member_name: string;
    plan_name: string;
    amount_formatted: string;
    payment_method: string;
    date: string;
    staff_name: string;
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
    const [selectedPlan, setSelectedPlan] = useState<PlanInfo | null>(null);
    const [calculation, setCalculation] = useState<CalculationResult | null>(
        null,
    );
    const [isLoading, setIsLoading] = useState({
        search: false,
        calculate: false,
        renew: false,
        recent: false,
    });
    const [paymentMethod, setPaymentMethod] = useState<
        'cash' | 'qris' | 'transfer' | 'online'
    >('cash');
    const [showQRCode, setShowQRCode] = useState(false);
    const [recentRenewals, setRecentRenewals] = useState<RecentRenewal[]>([]);
    const [stats, setStats] = useState({
        today: 0,
        pending: 0,
        revenue: 0,
    });

    // Form untuk member search
    const { data: searchData, setData: setSearchData } = useForm({
        card_number: '',
    });

    // Form untuk renewal
    const {
        data: renewalData,
        setData: setRenewalData,
        post: renewPost,
        processing: renewProcessing,
    } = useForm({
        member_id: '',
        plan_id: '',
        payment_method: 'cash',
        notes: '',
    });

    // Initialize plans dan load data
    useEffect(() => {
        if (props.membership_plans?.length && !selectedPlan) {
            const firstPlan = props.membership_plans[0];
            setSelectedPlan(firstPlan);
            setRenewalData('plan_id', firstPlan.id.toString());
        }

        loadRecentRenewals();
        loadStats();

        // Handle flash messages
        if (props.flash?.renewal_success) {
            toast.success(props.flash.renewal_success);
            setStep(4);

            // Load updated recent renewals
            setTimeout(() => {
                loadRecentRenewals();
                loadStats();
            }, 1000);
        }

        if (props.flash?.renewal_error) {
            toast.error(props.flash.renewal_error);
        }

        if (props.flash?.invoice_data) {
            // Already handled by step 4
        }
    }, [props]);

    // Load recent renewals
    const loadRecentRenewals = async () => {
        try {
            setIsLoading((prev) => ({ ...prev, recent: true }));
            const response = await axios.get(route('renewal.recent'));
            if (response.data.success) {
                setRecentRenewals(response.data.recent_renewals);
            }
        } catch (error) {
            console.error('Failed to load recent renewals:', error);
        } finally {
            setIsLoading((prev) => ({ ...prev, recent: false }));
        }
    };

    // Load stats
    const loadStats = async () => {
        try {
            const response = await axios.get(route('renewal.stats'));
            if (response.data.success) {
                setStats(response.data.stats);
            }
        } catch (error) {
            console.error('Failed to load stats:', error);
        }
    };

    // Handle scan redirect
    const handleScanRedirect = () => {
        router.visit(route('kasir.index', { tab: 'scan' }), {
            preserveScroll: true,
            onSuccess: () => {
                toast.info('Gunakan tab Scan untuk scan kartu member');
            },
        });
    };

    // Search member via API
    const handleSearchMember = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!searchData.card_number.trim()) {
            toast.error('Masukkan nomor kartu atau nama member');
            return;
        }

        setIsLoading((prev) => ({ ...prev, search: true }));

        try {
            const response = await axios.post(route('renewal.search'), {
                card_number: searchData.card_number.trim(),
            });

            if (response.data.success) {
                if (response.data.member) {
                    const member = response.data.member;
                    setMemberInfo(member);
                    setRenewalData('member_id', member.id.toString());

                    // Check if member is expired
                    if (member.is_expired) {
                        toast.warning('Member telah EXPIRED!', {
                            description:
                                'Silakan perpanjang membership terlebih dahulu.',
                            duration: 5000,
                        });
                    }

                    setStep(2);
                    toast.success('Member ditemukan!');

                    // Auto-calculate with first plan
                    if (props.membership_plans?.length) {
                        calculateRenewal(
                            member.id,
                            props.membership_plans[0].id,
                        );
                    }
                } else if (response.data.results?.length) {
                    setSearchResults(response.data.results);
                    toast.info(
                        `Ditemukan ${response.data.results.length} member, silakan pilih`,
                    );
                }
            } else {
                toast.error(response.data.message || 'Member tidak ditemukan');
            }
        } catch (error: any) {
            console.error('Search error:', error);
            toast.error(error.response?.data?.message || 'Terjadi kesalahan');
        } finally {
            setIsLoading((prev) => ({ ...prev, search: false }));
        }
    };

    // Calculate renewal
    const calculateRenewal = async (memberId: number, planId: number) => {
        setIsLoading((prev) => ({ ...prev, calculate: true }));

        try {
            const response = await axios.post(route('renewal.calculate'), {
                member_id: memberId,
                plan_id: planId,
            });

            if (response.data.success) {
                setCalculation(response.data.calculation);
                setSelectedPlan(response.data.calculation.plan);
                setRenewalData('plan_id', planId.toString());
            } else {
                toast.error(
                    response.data.message || 'Gagal menghitung renewal',
                );
            }
        } catch (error: any) {
            console.error('Calculate error:', error);
            toast.error(error.response?.data?.message || 'Terjadi kesalahan');
        } finally {
            setIsLoading((prev) => ({ ...prev, calculate: false }));
        }
    };

    // Handle plan selection
    const handleSelectPlan = (plan: PlanInfo) => {
        setSelectedPlan(plan);
        if (memberInfo) {
            calculateRenewal(memberInfo.id, plan.id);
        }
    };

    // Process renewal
    // Di RenewalTab.tsx, update handleRenew:
    const handleRenew = async (e: React.FormEvent) => {
        e.preventDefault();

        // Prevent multiple submissions
        if (renewProcessing) {
            toast.warning('Please wait, processing...');
            return;
        }

        console.log('Submitting renewal with:', {
            member_id: renewalData.member_id,
            plan_id: renewalData.plan_id,
            payment_method: renewalData.payment_method,
        });

        // Pastikan semua data ada
        if (!renewalData.member_id || !renewalData.plan_id) {
            toast.error('Please select member and plan first');
            return;
        }

        // Proceed with POST request
        renewPost(route('renewal.process'), {
            preserveScroll: true,
            preserveState: true,
            onSuccess: (page) => {
                console.log('Renewal success response:', page);

                // ⭐⭐ HANDLE REDIRECT BERDASARKAN PAYMENT METHOD ⭐⭐
                if (renewalData.payment_method === 'online') {
                    // Untuk online payment, Inertia akan render Payment/Checkout page
                    // Tidak perlu redirect manual di sini
                    toast.info('Mengarahkan ke halaman pembayaran...');
                } else {
                    // Untuk cash/qris/transfer, tetap di success page
                    toast.success('Perpanjangan berhasil diproses!');
                    setStep(4);

                    // Refresh recent renewals
                    setTimeout(() => {
                        loadRecentRenewals();
                        loadStats();
                    }, 1000);
                }
            },
            onError: (errors) => {
                console.error('Renewal errors:', errors);

                // Show specific error messages
                if (errors.payment_method) {
                    toast.error(
                        `Metode pembayaran error: ${errors.payment_method}`,
                    );
                } else if (errors.member_id) {
                    toast.error(`Member error: ${errors.member_id}`);
                } else if (errors.plan_id) {
                    toast.error(`Plan error: ${errors.plan_id}`);
                } else {
                    toast.error(
                        'Gagal memproses perpanjangan. Silakan coba lagi.',
                    );
                }
            },
            onFinish: () => {
                console.log('Renewal request finished');
            },
        });
    };
    // Reset form
    const handleReset = () => {
        setStep(1);
        setMemberInfo(null);
        setSelectedPlan(null);
        setCalculation(null);
        setSearchResults([]);
        setPaymentMethod('cash');
        setShowQRCode(false);
        setSearchData('card_number', '');
        setRenewalData({
            member_id: '',
            plan_id: props.membership_plans?.[0]?.id.toString() || '',
            payment_method: 'cash',
            notes: '',
        });

        toast.info('Form telah direset');
    };

    // Format currency
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(amount);
    };

    // Get member type badge color
    const getMemberTypeColor = (type: string) => {
        switch (type) {
            case 'student':
                return 'bg-blue-100 text-blue-800';
            case 'corporate':
                return 'bg-purple-100 text-purple-800';
            case 'vip':
                return 'bg-yellow-100 text-yellow-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    // Get status badge color
    const getStatusColor = (status: string) => {
        switch (status) {
            case 'active':
                return 'bg-green-100 text-green-800';
            case 'inactive':
                return 'bg-gray-100 text-gray-800';
            case 'suspended':
                return 'bg-red-100 text-red-800';
            case 'expired':
                return 'bg-orange-100 text-orange-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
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

            {/* Quick Stats */}
            <div className="grid grid-cols-3 gap-4">
                <Card
                    className="border-l-4"
                    style={{ borderLeftColor: BRAND_COLOR }}
                >
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-3">
                            <div className="rounded-full bg-yellow-100 p-2">
                                <Clock
                                    className="h-4 w-4"
                                    style={{ color: BRAND_COLOR }}
                                />
                            </div>
                            <div>
                                <div
                                    className="text-2xl font-bold"
                                    style={{ color: BRAND_COLOR }}
                                >
                                    {stats?.today?.count ?? 0}
                                </div>
                                <div className="text-sm text-gray-600">
                                    Renewal Hari Ini
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="border-l-4 border-blue-500">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-3">
                            <div className="rounded-full bg-blue-100 p-2">
                                <AlertTriangle className="h-4 w-4 text-blue-600" />
                            </div>
                            <div>
                                <div className="text-2xl font-bold text-blue-600">
                                    {stats?.pending ?? 0}
                                </div>
                                <div className="text-sm text-gray-600">
                                    Pending
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="border-l-4 border-green-500">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-3">
                            <div className="rounded-full bg-green-100 p-2">
                                <DollarSign className="h-4 w-4 text-green-600" />
                            </div>
                            <div>
                                <div className="text-2xl font-bold text-green-600">
                                    {stats?.today?.revenue_formatted ?? 'Rp 0'}
                                </div>
                                <div className="text-sm text-gray-600">
                                    Revenue
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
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
                                <User className="h-4 w-4" />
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
                                            disabled={isLoading.search}
                                        />
                                        <p className="mt-2 text-sm text-gray-500">
                                            Tekan Enter untuk mencari
                                        </p>
                                    </div>

                                    <Button
                                        type="submit"
                                        disabled={
                                            isLoading.search ||
                                            !searchData.card_number.trim()
                                        }
                                        className="h-12 w-full gap-2 text-lg"
                                        style={{
                                            backgroundColor: BRAND_COLOR,
                                            color: 'white',
                                        }}
                                    >
                                        {isLoading.search ? (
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

            {/* Search Results */}
            {searchResults.length > 0 && (
                <Card className="border-2 border-blue-200">
                    <CardHeader className="pb-2">
                        <CardTitle>
                            Hasil Pencarian ({searchResults.length})
                        </CardTitle>
                        <CardDescription>
                            Pilih member yang sesuai
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        {searchResults.map((m) => (
                            <div
                                key={m.id}
                                className="flex cursor-pointer items-center justify-between rounded-lg border p-4 hover:bg-gray-50"
                                onClick={() => {
                                    setMemberInfo(m);
                                    setRenewalData(
                                        'member_id',
                                        m.id.toString(),
                                    );
                                    setStep(2);
                                    toast.success(`Member dipilih: ${m.name}`);

                                    if (props.membership_plans?.length) {
                                        calculateRenewal(
                                            m.id,
                                            props.membership_plans[0].id,
                                        );
                                    }
                                }}
                            >
                                <div className="flex items-center gap-3">
                                    <Avatar className="h-10 w-10">
                                        <AvatarImage src={m.photo_url} />
                                        <AvatarFallback className="text-sm">
                                            {m.name.charAt(0)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <div className="font-semibold">
                                            {m.name}
                                        </div>
                                        <div className="text-sm text-gray-600">
                                            Kode: {m.member_code} • Kartu:{' '}
                                            {m.card_number}
                                        </div>
                                        <div className="mt-1 flex items-center gap-2">
                                            <Badge
                                                variant="outline"
                                                className={getMemberTypeColor(
                                                    m.member_type,
                                                )}
                                            >
                                                {m.member_type}
                                            </Badge>
                                            <Badge
                                                variant="outline"
                                                className={getStatusColor(
                                                    m.status,
                                                )}
                                            >
                                                {m.status}
                                            </Badge>
                                        </div>
                                    </div>
                                </div>
                                <Button size="sm" className="gap-2">
                                    <CheckCircle className="h-4 w-4" />
                                    Pilih
                                </Button>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            )}

            {/* Recent Renewals */}
            {recentRenewals.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <TrendingUp className="h-5 w-5" />
                            Renewal Terbaru
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-3">
                            {recentRenewals.map((renewal) => (
                                <div
                                    key={renewal.id}
                                    className="flex items-center justify-between rounded-lg border p-3 hover:bg-gray-50/5"
                                >
                                    <div>
                                        <div className="font-medium">
                                            {renewal.member_name}
                                        </div>
                                        <div className="text-sm text-gray-600">
                                            {renewal.plan_name} • {renewal.date}
                                        </div>
                                        <div className="mt-1 flex items-center gap-2">
                                            <Badge variant="outline">
                                                {renewal.payment_method}
                                            </Badge>
                                            <Badge
                                                variant="outline"
                                                className={
                                                    renewal.status_color ||
                                                    (renewal.status ===
                                                    'completed'
                                                        ? 'bg-green-100 text-green-800'
                                                        : renewal.status ===
                                                            'pending'
                                                          ? 'bg-yellow-100 text-yellow-800'
                                                          : 'bg-red-100 text-red-800')
                                                }
                                            >
                                                {renewal.status?.toUpperCase() ||
                                                    'UNKNOWN'}
                                            </Badge>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="font-semibold">
                                            {renewal.amount_formatted}
                                        </div>
                                        <div className="mt-1 text-xs text-gray-500">
                                            {renewal.staff_name}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            )}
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
                                            className={getMemberTypeColor(
                                                memberInfo.member_type,
                                            )}
                                        >
                                            {memberInfo.member_type.toUpperCase()}
                                        </Badge>
                                        <Badge
                                            className={getStatusColor(
                                                memberInfo.status,
                                            )}
                                        >
                                            {memberInfo.status.toUpperCase()}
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
                                    setCalculation(null);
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
                                    Status
                                </p>
                                <p
                                    className={`font-semibold ${memberInfo.is_expired ? 'text-red-600' : memberInfo.days_until_expiry <= 7 ? 'text-amber-600' : 'text-green-600'}`}
                                >
                                    {memberInfo.days_until_expiry_formatted}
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
                    <Card className="border-2 bg-gradient-to-r">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Calendar className="h-5 w-5" />
                                Ringkasan Perpanjangan
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-6">
                                {/* Dates */}
                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <p className="text-sm font-medium text-gray-500">
                                            Expiry Saat Ini
                                        </p>
                                        <p className="text-lg font-semibold">
                                            {
                                                calculation.dates
                                                    .current_expiry_formatted
                                            }
                                        </p>
                                    </div>
                                    <div className="space-y-2">
                                        <p className="text-sm font-medium text-gray-500">
                                            Expiry Baru
                                        </p>
                                        <p className="text-lg font-semibold text-green-600">
                                            {
                                                calculation.dates
                                                    .new_expiry_formatted
                                            }
                                        </p>
                                    </div>
                                </div>

                                <Separator />

                                {/* Pricing Details */}
                                <div className="space-y-3">
                                    <div className="flex justify-between">
                                        <span>Harga Paket</span>
                                        <span className="font-semibold">
                                            {
                                                calculation.pricing
                                                    .subtotal_formatted
                                            }
                                        </span>
                                    </div>

                                    {calculation.pricing.discount > 0 && (
                                        <div className="flex justify-between text-green-600">
                                            <span>
                                                Diskon{' '}
                                                {
                                                    calculation.pricing
                                                        .discount_reason
                                                }
                                            </span>
                                            <span className="font-semibold">
                                                -
                                                {
                                                    calculation.pricing
                                                        .discount_formatted
                                                }
                                            </span>
                                        </div>
                                    )}

                                    <div className="flex justify-between">
                                        <span>Pajak (0%)</span>
                                        <span>
                                            {calculation.pricing.tax_formatted}
                                        </span>
                                    </div>

                                    <Separator />

                                    <div className="flex justify-between text-xl font-bold">
                                        <span>Total Pembayaran</span>
                                        <span style={{ color: BRAND_COLOR }}>
                                            {
                                                calculation.pricing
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
                                disabled={isLoading.calculate || !selectedPlan}
                                className="h-12 w-full gap-2"
                                style={{
                                    backgroundColor: BRAND_COLOR,
                                    color: 'white',
                                }}
                            >
                                {isLoading.calculate ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                        Menghitung...
                                    </>
                                ) : (
                                    <>
                                        Lanjut ke Pembayaran
                                        <ArrowRight className="h-4 w-4" />
                                    </>
                                )}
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
                        disabled={isLoading.calculate || !selectedPlan}
                        className="gap-2"
                        style={{ backgroundColor: BRAND_COLOR, color: 'white' }}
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
                                        value:
                                            | 'cash'
                                            | 'qris'
                                            | 'transfer'
                                            | 'online',
                                    ) => {
                                        setPaymentMethod(value);
                                        setRenewalData('payment_method', value);
                                        setShowQRCode(value === 'qris');
                                    }}
                                    className="grid grid-cols-1 gap-4 md:grid-cols-4"
                                >
                                    {[
                                        {
                                            id: 'cash',
                                            label: 'Cash',
                                            icon: Banknote,
                                            description: 'Bayar tunai di kasir',
                                        },
                                        {
                                            id: 'qris',
                                            label: 'QRIS',
                                            icon: SmartphoneCharging,
                                            description: 'Scan QR Code',
                                        },
                                        {
                                            id: 'transfer',
                                            label: 'Transfer',
                                            icon: RefreshCw,
                                            description: 'Bank Transfer',
                                        },
                                        {
                                            id: 'online',
                                            label: 'Online',
                                            icon: CreditCard,
                                            description: 'Credit/Debit Card',
                                        },
                                    ].map((method) => (
                                        <div key={method.id}>
                                            <RadioGroupItem
                                                value={method.id}
                                                id={method.id}
                                                className="peer sr-only"
                                            />
                                            <Label
                                                htmlFor={method.id}
                                                className={`flex cursor-pointer flex-col items-center justify-between rounded-md border-2 p-4 transition-all ${
                                                    paymentMethod === method.id
                                                        ? 'border-yellow-500'
                                                        : 'border-gray-200 hover:border-yellow-300'
                                                }`}
                                                style={
                                                    paymentMethod === method.id
                                                        ? {
                                                              borderColor:
                                                                  BRAND_COLOR,
                                                          }
                                                        : {}
                                                }
                                            >
                                                <method.icon className="mb-2 h-8 w-8" />
                                                <span className="font-semibold">
                                                    {method.label}
                                                </span>
                                                <span className="text-sm text-gray-500">
                                                    {method.description}
                                                </span>
                                            </Label>
                                        </div>
                                    ))}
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
                                                <div className="text-center">
                                                    <QrCode className="mx-auto h-32 w-32 text-gray-400" />
                                                    <p className="mt-2 text-sm text-gray-500">
                                                        QR Code Generator
                                                    </p>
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
                                                calculation.pricing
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

                            {/* Online Payment Warning */}
                            {paymentMethod === 'online' && (
                                <Alert className="border-purple-200">
                                    <CreditCard className="h-4 w-4 text-purple-600" />
                                    <AlertTitle>Pembayaran Online</AlertTitle>
                                    <AlertDescription>
                                        Anda akan diarahkan ke halaman
                                        pembayaran Midtrans. Setelah pembayaran
                                        berhasil, membership akan otomatis
                                        diperpanjang.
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
                                <Card className="bg-gradient-to-r">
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
                                                            calculation.pricing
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
                                                            calculation.dates
                                                                .new_expiry_formatted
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
                                    disabled={isLoading.renew}
                                >
                                    ← Kembali
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={
                                        isLoading.renew || renewProcessing
                                    }
                                    className="h-12 flex-1 gap-2 text-lg"
                                    style={{
                                        backgroundColor: BRAND_COLOR,
                                        color: 'white',
                                    }}
                                >
                                    {isLoading.renew || renewProcessing ? (
                                        <>
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                            Memproses...
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircle className="h-4 w-4" />
                                            {paymentMethod === 'online'
                                                ? 'Lanjut ke Pembayaran'
                                                : 'Konfirmasi Pembayaran'}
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
        const invoice = props.flash?.invoice_data;

        if (!invoice) {
            return (
                <div className="py-12 text-center">
                    <Loader2 className="mx-auto h-12 w-12 animate-spin text-gray-400" />
                    <p className="mt-4 text-gray-600">Memuat data invoice...</p>
                </div>
            );
        }

        const handlePrintInvoice = () => {
            const printWindow = window.open('', '_blank');
            if (!printWindow) return;

            printWindow.document.write(`
                <!DOCTYPE html>
                <html>
                <head>
                    <title>Invoice ${invoice.invoice_number}</title>
                    <style>
                        body { font-family: Arial, sans-serif; padding: 20px; max-width: 800px; margin: 0 auto; }
                        .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #d3d622; padding-bottom: 20px; }
                        .company-name { font-size: 24px; font-weight: bold; color: #d3d622; margin-bottom: 5px; }
                        .invoice-title { font-size: 20px; margin-bottom: 10px; }
                        .details { margin: 30px 0; }
                        .detail-row { display: flex; justify-content: space-between; margin-bottom: 8px; }
                        .total { font-size: 24px; font-weight: bold; text-align: right; margin-top: 20px; color: #d3d622; }
                        .footer { margin-top: 50px; text-align: center; font-size: 12px; color: #666; }
                    </style>
                </head>
                <body>
                    <div class="header">
                        <div class="company-name">BANDY GYM</div>
                        <div class="invoice-title">INVOICE</div>
                        <div>${invoice.invoice_number}</div>
                    </div>
                    <div class="details">
                        <div class="detail-row">
                            <span>Member:</span>
                            <span>${invoice.member_name}</span>
                        </div>
                        <div class="detail-row">
                            <span>Tanggal:</span>
                            <span>${invoice.transaction_date}</span>
                        </div>
                        <div class="detail-row">
                            <span>Paket:</span>
                            <span>${invoice.plan_name}</span>
                        </div>
                        <div class="detail-row">
                            <span>Durasi:</span>
                            <span>${invoice.duration}</span>
                        </div>
                        <div class="detail-row">
                            <span>Expiry Baru:</span>
                            <span>${invoice.new_expiry}</span>
                        </div>
                        <div class="detail-row">
                            <span>Metode Bayar:</span>
                            <span>${invoice.payment_method_formatted}</span>
                        </div>
                        <div class="detail-row">
                            <span>Kasir:</span>
                            <span>${invoice.staff_name}</span>
                        </div>
                    </div>
                    <div class="total">
                        Total: ${invoice.total_formatted}
                    </div>
                    <div class="footer">
                        Terima kasih telah memperpanjang membership di Bandy Gym
                    </div>
                </body>
                </html>
            `);
            printWindow.document.close();
            printWindow.print();
        };

        const handleCopyInvoice = () => {
            navigator.clipboard.writeText(invoice.invoice_number);
            toast.success('Invoice number copied to clipboard!');
        };

        const handleSendEmail = async () => {
            toast.info('Fitur email akan segera tersedia');
        };

        return (
            <motion.div
                key="step-4"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-6"
            >
                <Card className="border-2 border-green-200 bg-gradient-to-br shadow-lg">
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
                                                {
                                                    invoice.payment_method_formatted
                                                }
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

                                        <div className="space-y-2 pt-2">
                                            {invoice.discount > 0 && (
                                                <div className="flex justify-between text-green-600">
                                                    <span>Diskon</span>
                                                    <span className="font-medium">
                                                        -
                                                        {
                                                            invoice.discount_formatted
                                                        }
                                                    </span>
                                                </div>
                                            )}
                                            <div className="flex justify-between">
                                                <span className="text-lg font-bold text-gray-800">
                                                    Total
                                                </span>
                                                <span
                                                    className="text-2xl font-bold"
                                                    style={{
                                                        color: BRAND_COLOR,
                                                    }}
                                                >
                                                    {invoice.total_formatted}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            <div className="flex flex-col gap-3 sm:flex-row">
                                <Button
                                    variant="outline"
                                    className="h-12 flex-1 gap-2"
                                    onClick={handlePrintInvoice}
                                >
                                    <Printer className="h-4 w-4" />
                                    Print Invoice
                                </Button>
                                <Button
                                    variant="outline"
                                    className="h-12 flex-1 gap-2"
                                    onClick={handleCopyInvoice}
                                >
                                    <Copy className="h-4 w-4" />
                                    Copy Invoice
                                </Button>
                                <Button
                                    variant="outline"
                                    className="h-12 flex-1 gap-2"
                                    onClick={handleSendEmail}
                                >
                                    <Mail className="h-4 w-4" />
                                    Kirim Email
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
                        onClick={() => router.visit(route('kasir.index'))}
                        className="h-12 gap-2"
                        style={{ backgroundColor: BRAND_COLOR, color: 'white' }}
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
        </div>
    );
}
