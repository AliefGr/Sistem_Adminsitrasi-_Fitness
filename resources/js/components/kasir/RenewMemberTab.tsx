// resources/js/components/kasir/RenewalTab.tsx
import { router, useForm, usePage } from '@inertiajs/react';
import axios from 'axios';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { route } from 'ziggy-js';

// Shadcn Components
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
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
import { BRAND } from '@/lib/brand';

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

// Use shared brand constant
const BRAND_COLOR = BRAND.primary;

interface PageProps {
    membership_plans?: any[];
    flash?: any;
    auth?: any;
    [key: string]: any;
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
    status?: string;
    status_color?: string;
}

interface RenewalTabProps {
    prefillCardNumber?: string;
    onPrefillConsumed?: () => void;
}

export default function RenewalTab({ prefillCardNumber, onPrefillConsumed }: RenewalTabProps = {}) {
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
    const [paymentMethod, setPaymentMethod] = useState<'cash' | 'online'>('cash');
    const [showQRCode, setShowQRCode] = useState(false);
    const [recentRenewals, setRecentRenewals] = useState<RecentRenewal[]>([]);
    const [stats, setStats] = useState({
        today: 0,
        month: 0,
        revenue: 0,
    });
    // State untuk konfirmasi dialog sebelum proses renewal
    const [showRenewConfirm, setShowRenewConfirm] = useState(false);
    // Daftar member expired / akan expired
    const [expiredMembersList, setExpiredMembersList] = useState<any[]>([]);
    const [isLoadingExpired, setIsLoadingExpired] = useState(false);
    // Toggle lihat semua untuk membatasi scroll
    const [showAllExpired, setShowAllExpired] = useState(false);
    const [showAllRenewals, setShowAllRenewals] = useState(false);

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
        loadExpiredMembers();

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

    // Auto-search saat prefill card number tersedia (dari tap Scan → Perpanjang Sekarang)
    useEffect(() => {
        if (!prefillCardNumber?.trim()) return;
        setSearchData('card_number', prefillCardNumber);
        const timer = setTimeout(async () => {
            setIsLoading((prev) => ({ ...prev, search: true }));
            try {
                const response = await axios.post(route('renewal.search'), {
                    card_number: prefillCardNumber.trim(),
                });
                if (response.data.success && response.data.member) {
                    const member = response.data.member;
                    setMemberInfo(member);
                    setRenewalData('member_id', member.id.toString());
                    setStep(2);
                    toast.success(`✅ Member ditemukan: ${member.name}`);
                    if (props.membership_plans?.length) {
                        calculateRenewal(member.id, props.membership_plans[0].id);
                    }
                } else if (response.data.results?.length) {
                    setSearchResults(response.data.results);
                    toast.info(`Ditemukan ${response.data.results.length} member`);
                } else {
                    toast.error('Member tidak ditemukan');
                }
            } catch {
                toast.error('Gagal mencari member');
            } finally {
                setIsLoading((prev) => ({ ...prev, search: false }));
                onPrefillConsumed?.();
            }
        }, 300);
        return () => clearTimeout(timer);
    }, [prefillCardNumber]);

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

    // Load expired members
    const loadExpiredMembers = async () => {
        setIsLoadingExpired(true);
        try {
            const res = await axios.get(route('renewal.expired-members'));
            if (res.data.success) setExpiredMembersList(res.data.members);
        } catch {
            // silent
        } finally {
            setIsLoadingExpired(false);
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

    // Buka dialog konfirmasi sebelum proses
    const handleRenewClick = (e: React.FormEvent) => {
        e.preventDefault();
        if (isLoading.renew) {
            toast.warning('Sedang memproses, harap tunggu...');
            return;
        }
        if (!renewalData.member_id || !renewalData.plan_id) {
            toast.error('Pilih member dan paket terlebih dahulu');
            return;
        }
        setShowRenewConfirm(true);
    };

    // Eksekusi renewal setelah konfirmasi
    const handleRenew = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        setShowRenewConfirm(false);

        if (isLoading.renew) {
            toast.warning('Sedang memproses, harap tunggu...');
            return;
        }

        if (!renewalData.member_id || !renewalData.plan_id) {
            toast.error('Pilih member dan paket terlebih dahulu');
            return;
        }

        setIsLoading((prev) => ({ ...prev, renew: true }));

        try {
            const response = await axios.post(
                route('renewal.process'),
                {
                    member_id: renewalData.member_id,
                    plan_id: renewalData.plan_id,
                    payment_method: renewalData.payment_method,
                    notes: renewalData.notes,
                },
                {
                    headers: {
                        'X-Requested-With': 'XMLHttpRequest',
                        Accept: 'application/json',
                    },
                },
            );

            if (response.data.success) {
                if (renewalData.payment_method === 'online' && response.data.redirect_url) {
                    toast.info('Mengarahkan ke halaman pembayaran...');
                    window.location.href = response.data.redirect_url;
                } else if (response.data.redirect_url) {
                    toast.success('✅ Perpanjangan berhasil diproses!');
                    window.location.href = response.data.redirect_url;
                } else {
                    toast.success('✅ Perpanjangan berhasil diproses!');
                    setStep(4);
                    loadRecentRenewals();
                    loadStats();
                }
            } else {
                toast.error('❌ ' + (response.data.message || 'Gagal memproses perpanjangan'));
            }
        } catch (error: any) {
            const status = error.response?.status;
            const data = error.response?.data;

            if (status === 422) {
                const message = data?.message || data?.errors ? Object.values(data.errors || {})[0] : null;
                toast.error('❌ ' + (message || 'Data tidak valid, coba lagi'));
            } else {
                toast.error('❌ ' + (data?.message || 'Terjadi kesalahan sistem'));
                console.error('Renewal error:', error);
            }
        } finally {
            setIsLoading((prev) => ({ ...prev, renew: false }));
        }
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
                return 'bg-emerald-100 text-emerald-800';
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
                                    {stats?.today ?? 0}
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
                                    {stats?.month ?? 0}
                                </div>
                                <div className="text-sm text-gray-600">
                                    Pending
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="border-l-4 border-orange-500">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-3">
                            <div className="rounded-full bg-orange-100 p-2">
                                <DollarSign className="h-4 w-4 text-orange-600" />
                            </div>
                            <div>
                                <div className="text-2xl font-bold text-orange-600">
                                    {'Rp ' + (stats?.revenue ?? 0).toLocaleString('id-ID')}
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
                                            <Search className="h-4 w-4" />
                                            Cari Member
                                        </Label>
                                        <Input
                                            id="search_query"
                                            placeholder="Nama / Nomor Kartu / Nomor HP..."
                                            value={searchData.card_number}
                                            onChange={(e) =>
                                                setSearchData(
                                                    'card_number',
                                                    e.target.value,
                                                )
                                            }
                                            className="h-12 border-2 text-lg"
                                            autoFocus
                                            disabled={isLoading.search}
                                        />
                                        <p className="mt-2 text-xs text-muted-foreground">
                                            Masukkan nama, nomor kartu, atau nomor HP • Tekan Enter untuk mencari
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
                    <CardContent className="space-y-2">
                        {searchResults.map((m) => (
                            <div
                                key={m.id}
                                className="flex cursor-pointer items-center justify-between rounded-lg border p-3 transition-colors hover:border-primary hover:bg-accent"
                                onClick={() => {
                                    setMemberInfo(m);
                                    setRenewalData('member_id', m.id.toString());
                                    setStep(2);
                                    toast.success(`Member dipilih: ${m.name}`);
                                    if (props.membership_plans?.length) {
                                        calculateRenewal(m.id, props.membership_plans[0].id);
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
                                        <div className="font-semibold">{m.name}</div>
                                        <div className="text-sm text-muted-foreground">
                                            {m.member_code} • {m.card_number}
                                        </div>
                                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                            <Badge variant="outline" className={getMemberTypeColor(m.member_type)}>
                                                {m.member_type}
                                            </Badge>
                                            <Badge variant="outline" className={getStatusColor(m.status)}>
                                                {m.status}
                                            </Badge>
                                            {/* Expiry info badge */}
                                            {m.is_expired ? (
                                                <Badge variant="destructive" className="gap-1">
                                                    ⚠️ EXPIRED{' '}
                                                    {m.days_until_expiry !== undefined && m.days_until_expiry !== null
                                                        ? `${Math.round(Math.abs(m.days_until_expiry))} hari lalu`
                                                        : ''}
                                                </Badge>
                                            ) : m.days_until_expiry !== null && m.days_until_expiry !== undefined ? (
                                                <Badge
                                                    variant="outline"
                                                    className={m.days_until_expiry <= 7
                                                        ? 'border-orange-400 bg-orange-50 text-orange-700'
                                                        : 'border-orange-400 bg-orange-50 text-orange-700'
                                                    }
                                                >
                                                    {m.days_until_expiry <= 7 ? '⏳' : '✅'}{' '}
                                                    {Math.round(m.days_until_expiry)} hari lagi
                                                </Badge>
                                            ) : null}
                                        </div>
                                    </div>
                                </div>
                                <Button size="sm" variant="outline" className="gap-1 shrink-0">
                                    <CheckCircle className="h-4 w-4" />
                                    Pilih
                                </Button>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            )}

            {/* ===== DAFTAR MEMBER EXPIRED / AKAN EXPIRED ===== */}
            {step === 1 && (
                <Card className="border-orange-200">
                    <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                            <CardTitle className="flex items-center gap-2 text-base">
                                <AlertTriangle className="h-4 w-4 text-orange-500" />
                                Member Perlu Renewal
                                {expiredMembersList.length > 0 && (
                                    <span className="ml-1 rounded-full bg-red-500 px-1.5 py-0.5 text-xs font-bold text-white">
                                        {expiredMembersList.length}
                                    </span>
                                )}
                            </CardTitle>
                            <button
                                onClick={loadExpiredMembers}
                                className="text-xs text-muted-foreground underline hover:text-foreground"
                            >
                                Refresh
                            </button>
                        </div>
                        <CardDescription>Member yang sudah expired atau akan expired dalam 7 hari</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {isLoadingExpired ? (
                            <div className="flex items-center gap-2 py-4 text-sm text-muted-foreground">
                                <Loader2 className="h-4 w-4 animate-spin" /> Memuat daftar...
                            </div>
                        ) : expiredMembersList.length === 0 ? (
                            <div className="py-4 text-center text-sm text-muted-foreground">
                                ✅ Tidak ada member yang perlu renewal saat ini
                            </div>
                        ) : (
                            <>
                                <div className="max-h-[320px] space-y-2 overflow-y-auto pr-1">
                                    {(showAllExpired ? expiredMembersList : expiredMembersList.slice(0, 5)).map((m) => (
                                        <div
                                            key={m.id}
                                            className="flex cursor-pointer items-center justify-between rounded-lg border p-3 transition-colors hover:border-primary hover:bg-accent"
                                            onClick={() => {
                                                setMemberInfo(m);
                                                setRenewalData('member_id', m.id.toString());
                                                setStep(2);
                                                toast.success(`Member dipilih: ${m.name}`);
                                                if (props.membership_plans?.length) {
                                                    calculateRenewal(m.id, props.membership_plans[0].id);
                                                }
                                            }}
                                        >
                                            <div className="flex items-center gap-3">
                                                <Avatar className="h-9 w-9">
                                                    <AvatarImage src={m.photo_url} />
                                                    <AvatarFallback className="text-sm">{m.name?.charAt(0)}</AvatarFallback>
                                                </Avatar>
                                                <div>
                                                    <div className="font-medium">{m.name}</div>
                                                    <div className="text-xs text-muted-foreground">
                                                        {m.card_number} • {m.membership_plan_name}
                                                    </div>
                                                    <div className="mt-1">
                                                        {m.is_expired ? (
                                                            <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700">
                                                                ⚠️ Expired {m.membership_expiry_formatted}
                                                                {m.days_until_expiry !== null ? ` · ${Math.round(Math.abs(m.days_until_expiry))} hari lalu` : ''}
                                                            </span>
                                                        ) : (
                                                            <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-2 py-0.5 text-xs font-semibold text-orange-700">
                                                                ⏳ Expired {m.membership_expiry_formatted}
                                                                {m.days_until_expiry !== null ? ` · ${Math.round(m.days_until_expiry)} hari lagi` : ''}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex shrink-0 gap-1.5">
                                                {m.phone && (
                                                    <a
                                                        href={`https://wa.me/62${m.phone.replace(/^0/, '').replace(/\D/g, '')}?text=${encodeURIComponent(`Halo ${m.name}, membership Anda di Bandy Gym telah ${m.is_expired ? 'expired' : 'akan expired'}. Segera perpanjang agar tetap bisa berolahraga. Info: hubungi kasir kami.`)}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        onClick={(e) => e.stopPropagation()}
                                                    >
                                                        <Button size="sm" variant="outline" className="gap-1 border-orange-400 text-orange-600 hover:bg-orange-50">
                                                            <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" /><path d="M12 0C5.373 0 0 5.373 0 12c0 2.123.549 4.122 1.516 5.858L.096 23.04a.75.75 0 00.937.938l5.184-1.42A11.953 11.953 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.75a9.75 9.75 0 01-4.932-1.337l-.355-.207-3.676 1.006 1.006-3.676-.207-.355A9.75 9.75 0 1112 21.75z" /></svg>
                                                            WA
                                                        </Button>
                                                    </a>
                                                )}
                                                <Button size="sm" variant="outline" className="gap-1">
                                                    Perpanjang
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                {expiredMembersList.length > 5 && (
                                    <button
                                        onClick={() => setShowAllExpired((v) => !v)}
                                        className="mt-2 w-full rounded-lg border border-dashed py-2 text-xs text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                                    >
                                        {showAllExpired
                                            ? '▲ Tampilkan lebih sedikit'
                                            : `▼ Lihat semua ${expiredMembersList.length} member`}
                                    </button>
                                )}
                            </>
                        )}
                    </CardContent>
                </Card>
            )}

            {/* Recent Renewals */}
            {recentRenewals.length > 0 && (
                <Card>
                    <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                            <CardTitle className="flex items-center gap-2 text-base">
                                <TrendingUp className="h-4 w-4" />
                                Renewal Terbaru
                                <span className="ml-1 rounded-full bg-muted px-1.5 py-0.5 text-xs font-normal text-muted-foreground">
                                    {recentRenewals.length}
                                </span>
                            </CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="max-h-[280px] space-y-2 overflow-y-auto pr-1">
                            {(showAllRenewals ? recentRenewals : recentRenewals.slice(0, 5)).map((renewal) => (
                                <div
                                    key={renewal.id}
                                    className="flex items-center justify-between rounded-lg border p-3 hover:bg-accent"
                                >
                                    <div>
                                        <div className="font-medium">
                                            {renewal.member_name}
                                        </div>
                                        <div className="text-xs text-muted-foreground">
                                            {renewal.plan_name} • {renewal.date}
                                        </div>
                                        <div className="mt-1 flex items-center gap-1.5">
                                            <Badge variant="outline" className="text-xs">
                                                {renewal.payment_method}
                                            </Badge>
                                            <Badge
                                                variant="outline"
                                                className={`text-xs ${renewal.status_color ||
                                                    (renewal.status === 'completed'
                                                        ? 'bg-emerald-100 text-emerald-800'
                                                        : renewal.status === 'pending'
                                                            ? 'bg-yellow-100 text-yellow-800'
                                                            : 'bg-red-100 text-red-800')
                                                    }`}
                                            >
                                                {renewal.status?.toUpperCase() || 'UNKNOWN'}
                                            </Badge>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="font-semibold">
                                            {renewal.amount_formatted}
                                        </div>
                                        <div className="mt-1 text-xs text-muted-foreground">
                                            {renewal.staff_name}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        {recentRenewals.length > 5 && (
                            <button
                                onClick={() => setShowAllRenewals((v) => !v)}
                                className="mt-2 w-full rounded-lg border border-dashed py-2 text-xs text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                            >
                                {showAllRenewals
                                    ? '▲ Tampilkan lebih sedikit'
                                    : `▼ Lihat semua ${recentRenewals.length} renewal`}
                            </button>
                        )}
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
                                    className={`font-semibold ${memberInfo.is_expired ? 'text-red-600' : memberInfo.days_until_expiry <= 7 ? 'text-amber-600' : 'text-orange-600'}`}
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
                                        className={`h-full cursor-pointer border-2 transition-all ${selectedPlan?.id === plan.id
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
                                        <p className="text-lg font-semibold text-orange-600">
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
                                        <div className="flex justify-between text-orange-600">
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
                    <form onSubmit={handleRenewClick}>
                        <div className="space-y-6">
                            {/* Payment Method Selection */}
                            <div>
                                <Label className="mb-4 block text-lg font-medium">
                                    Pilih Metode Pembayaran
                                </Label>
                                <RadioGroup
                                    value={paymentMethod}
                                    onValueChange={(
                                        value: 'cash' | 'online',
                                    ) => {
                                        setPaymentMethod(value);
                                        setRenewalData('payment_method', value);
                                        setShowQRCode(false);
                                    }}
                                    className="grid grid-cols-2 gap-4"
                                >
                                    {[
                                        {
                                            id: 'cash',
                                            label: 'Cash',
                                            icon: Banknote,
                                            description: 'Bayar tunai di kasir',
                                        },
                                        {
                                            id: 'online',
                                            label: 'Midtrans Online',
                                            icon: CreditCard,
                                            description: 'Bayar via Midtrans (Kartu, GoPay, dll)',
                                        },
                                    ].map((method) => (
                                        <div key={method.id}>
                                            <RadioGroupItem
                                                value={method.id}
                                                id={`renew-pay-${method.id}`}
                                                className="peer sr-only"
                                            />
                                            <Label
                                                htmlFor={`renew-pay-${method.id}`}
                                                className={`flex cursor-pointer flex-col items-center justify-between rounded-md border-2 p-4 transition-all ${paymentMethod === method.id
                                                        ? 'border-yellow-500'
                                                        : 'border-gray-200 hover:border-yellow-300'
                                                    }`}
                                                style={
                                                    paymentMethod === method.id
                                                        ? { borderColor: BRAND_COLOR }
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

                            {/* Midtrans Online Payment Info */}
                            {paymentMethod === 'online' && (
                                <Alert className="border-purple-200 bg-purple-50">
                                    <CreditCard className="h-4 w-4 text-purple-600" />
                                    <AlertTitle>Pembayaran Online via Midtrans</AlertTitle>
                                    <AlertDescription>
                                        Setelah klik "Proses Pembayaran", kamu akan diarahkan
                                        ke halaman Midtrans. Pilih metode bayar (GoPay, OVO,
                                        Kartu Kredit, dll). Membership otomatis diperpanjang
                                        setelah pembayaran berhasil.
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
                                                    <p className="font-medium text-orange-600">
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

        // Jika tidak ada invoice data (misal redirect dari midtrans), tampilkan fallback
        // bukan infinite loading
        if (!invoice) {
            return (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-6 py-12 text-center"
                >
                    <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-orange-400 to-orange-600 shadow-lg">
                        <CheckCircle className="h-12 w-12 text-white" />
                    </div>
                    <div>
                        <h2 className="mb-2 text-2xl font-bold text-orange-800">
                            Perpanjangan Berhasil!
                        </h2>
                        <p className="text-gray-600">
                            {memberInfo?.name
                                ? `Membership ${memberInfo.name} telah diperbarui.`
                                : 'Transaksi telah diproses.'}
                        </p>
                        {selectedPlan && (
                            <p className="mt-1 text-sm text-gray-500">
                                Paket: <strong>{selectedPlan.name}</strong> ·{' '}
                                {selectedPlan.price_formatted}
                            </p>
                        )}
                    </div>
                    <div className="flex justify-center gap-3">
                        <Button
                            variant="outline"
                            onClick={handleReset}
                        >
                            ← Renewal Lagi
                        </Button>
                        <Button
                            style={{ backgroundColor: BRAND_COLOR, color: 'white' }}
                            onClick={() => (window.location.href = '/kasir')}
                        >
                            Kembali ke Kasir
                        </Button>
                    </div>
                </motion.div>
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
                        .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #f97316; padding-bottom: 20px; }
                        .company-name { font-size: 24px; font-weight: bold; color: #f97316; margin-bottom: 5px; }
                        .invoice-title { font-size: 20px; margin-bottom: 10px; }
                        .details { margin: 30px 0; }
                        .detail-row { display: flex; justify-content: space-between; margin-bottom: 8px; }
                        .total { font-size: 24px; font-weight: bold; text-align: right; margin-top: 20px; color: #f97316; }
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
                <Card className="border-2 border-orange-200 bg-gradient-to-br shadow-lg">
                    <CardContent className="pt-12 pb-12 text-center">
                        <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-r from-orange-500 to-orange-600 shadow-lg">
                            <CheckCircle className="h-12 w-12 text-white" />
                        </div>

                        <h2 className="mb-3 text-3xl font-bold text-orange-800">
                            ✅ Perpanjangan Berhasil!
                        </h2>

                        <p className="mx-auto mb-8 max-w-2xl text-lg text-orange-700">
                            Membership{' '}
                            <span className="font-bold">
                                {invoice.member_name}
                            </span>{' '}
                            telah diperpanjang sampai{' '}
                            <span className="font-bold text-orange-800">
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
                                                <div className="flex justify-between text-orange-600">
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
        <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
            {/* Brand Header — konsisten dengan tab lain */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-xl border bg-card px-5 py-4"
            >
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-50 ring-1 ring-orange-100">
                            <RefreshCw className="h-5 w-5 text-orange-500" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold">
                                Perpanjangan Membership
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                Bandy Gym · Renewal paket membership member
                            </p>
                        </div>
                    </div>
                    <div className="text-center">
                        <div className="text-xl font-bold">
                            {stats?.today ?? 0}
                        </div>
                        <div className="text-sm text-muted-foreground">Hari Ini</div>
                    </div>
                </div>
            </motion.div>

            {/* Member Info Strip — tampil saat member sudah dipilih (step >= 2) */}
            {memberInfo && step >= 2 && step < 4 && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-3 rounded-xl border px-4 py-2.5"
                    style={{ borderColor: BRAND_COLOR, backgroundColor: `${BRAND_COLOR}08` }}
                >
                    <Avatar className="h-8 w-8">
                        <AvatarImage src={memberInfo.photo_url} />
                        <AvatarFallback
                            className="text-xs font-bold"
                            style={{ backgroundColor: BRAND_COLOR, color: 'white' }}
                        >
                            {memberInfo.name?.charAt(0)}
                        </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                        <p className="truncate text-sm font-semibold">{memberInfo.name}</p>
                        <p className="text-xs text-muted-foreground">
                            {memberInfo.member_code} · {memberInfo.card_number}
                            {memberInfo.is_expired && <span className="ml-1 text-red-600 font-semibold">· EXPIRED</span>}
                        </p>
                    </div>
                    <Badge
                        variant="outline"
                        className={memberInfo.is_expired ? 'border-red-300 bg-red-50 text-red-700' : 'border-orange-300 bg-orange-50 text-orange-700'}
                    >
                        {memberInfo.is_expired ? `Expired ${Math.round(Math.abs(memberInfo.days_until_expiry))} hari lalu` : `${Math.round(memberInfo.days_until_expiry)} hari lagi`}
                    </Badge>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => { setStep(1); setMemberInfo(null); setCalculation(null); }}
                        className="text-xs text-muted-foreground"
                    >
                        Ganti
                    </Button>
                </motion.div>
            )}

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

            {/* ========== KONFIRMASI RENEWAL DIALOG ========== */}
            <AlertDialog open={showRenewConfirm} onOpenChange={setShowRenewConfirm}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle className="flex items-center gap-2">
                            <CheckCircle className="h-5 w-5 text-orange-500" />
                            Konfirmasi Perpanjangan
                        </AlertDialogTitle>
                        <AlertDialogDescription asChild>
                            <div className="space-y-3 pt-2">
                                <div className="rounded-lg border bg-gray-50 p-4 dark:bg-gray-900">
                                    <div className="grid grid-cols-2 gap-2 text-sm">
                                        <span className="text-muted-foreground">Member</span>
                                        <span className="font-semibold">{memberInfo?.name ?? '-'}</span>
                                        <span className="text-muted-foreground">Paket</span>
                                        <span className="font-semibold">{selectedPlan?.name ?? '-'}</span>
                                        <span className="text-muted-foreground">Total</span>
                                        <span className="font-bold" style={{ color: BRAND_COLOR }}>
                                            {calculation?.pricing?.total_formatted ?? selectedPlan?.price_formatted ?? '-'}
                                        </span>
                                        <span className="text-muted-foreground">Pembayaran</span>
                                        <span className="font-semibold capitalize">
                                            {paymentMethod === 'online' ? 'Midtrans Online' : 'Cash'}
                                        </span>
                                        <span className="text-muted-foreground">Berlaku s/d</span>
                                        <span className="font-semibold text-orange-700">
                                            {calculation?.dates?.new_expiry_formatted ?? '-'}
                                        </span>
                                    </div>
                                </div>
                                <p className="text-sm text-muted-foreground">
                                    {paymentMethod === 'online'
                                        ? 'Kamu akan diarahkan ke halaman Midtrans setelah konfirmasi.'
                                        : 'Pastikan pembayaran tunai sudah diterima sebelum mengkonfirmasi.'}
                                </p>
                            </div>
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Batal</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={() => handleRenew()}
                            style={{ backgroundColor: BRAND_COLOR, color: 'white' }}
                        >
                            {paymentMethod === 'online' ? 'Lanjut ke Pembayaran' : 'Ya, Proses Sekarang'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
