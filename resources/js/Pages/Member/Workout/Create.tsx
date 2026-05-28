// resources/js/Pages/Member/Workout/Create.tsx
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { Head, useForm } from '@inertiajs/react';
import {
    Activity,
    Brain,
    Calendar,
    ChevronRight,
    Dumbbell,
    Flame,
    Heart,
    Info,
    Loader2,
    Scale,
    Sparkles,
    Target,
    TrendingUp,
    User,
    Zap,
} from 'lucide-react';

interface Props {
    existing_profile?: {
        tujuan: string;
        level: string;
        usia: number;
        berat_badan: number;
        tinggi_badan: number;
        hari_tersedia: number;
    } | null;
    breadcrumbs: { title: string; href: string }[];
}

const TUJUAN_OPTIONS = [
    {
        value: 'turun_bb',
        label: 'Turun Berat Badan',
        desc: 'Membakar lemak & membentuk tubuh lebih ideal',
        icon: Flame,
        color: 'from-orange-500 to-red-500',
        bg: 'border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-950/30',
        selected: 'border-orange-500 bg-orange-50 ring-2 ring-orange-500/30 dark:bg-orange-950/50',
    },
    {
        value: 'naik_otot',
        label: 'Naik Otot',
        desc: 'Membangun massa otot & kekuatan fisik',
        icon: Dumbbell,
        color: 'from-blue-500 to-indigo-600',
        bg: 'border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950/30',
        selected: 'border-blue-500 bg-blue-50 ring-2 ring-blue-500/30 dark:bg-blue-950/50',
    },
    {
        value: 'jaga_kebugaran',
        label: 'Jaga Kebugaran',
        desc: 'Mempertahankan kesehatan & stamina tubuh',
        icon: Heart,
        color: 'from-emerald-500 to-teal-600',
        bg: 'border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/30',
        selected: 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-500/30 dark:bg-emerald-950/50',
    },
];

const LEVEL_OPTIONS = [
    {
        value: 'pemula',
        label: 'Pemula',
        desc: 'Baru mulai berolahraga atau < 6 bulan pengalaman',
        icon: '🌱',
        color: 'green',
    },
    {
        value: 'menengah',
        label: 'Menengah',
        desc: '6 bulan – 2 tahun pengalaman latihan rutin',
        icon: '💪',
        color: 'blue',
    },
    {
        value: 'mahir',
        label: 'Mahir',
        desc: '2+ tahun pengalaman & latihan intens',
        icon: '🔥',
        color: 'orange',
    },
];

export default function WorkoutCreate({ existing_profile, breadcrumbs }: Props) {
    const { data, setData, post, processing, errors: rawErrors } = useForm({
        tujuan: existing_profile?.tujuan ?? '',
        level: existing_profile?.level ?? '',
        usia: existing_profile?.usia ?? '',
        berat_badan: existing_profile?.berat_badan ?? '',
        tinggi_badan: existing_profile?.tinggi_badan ?? '',
        hari_tersedia: existing_profile?.hari_tersedia ?? 3,
    });

    // Cast to allow flexible error keys from server
    const errors = rawErrors as Record<string, string | undefined>;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('member.workout.store'));
    };

    const bmi =
        data.tinggi_badan && data.berat_badan
            ? (Number(data.berat_badan) / Math.pow(Number(data.tinggi_badan) / 100, 2)).toFixed(1)
            : null;

    const bmiLabel = bmi
        ? Number(bmi) < 18.5
            ? { text: 'Kurus', color: 'text-blue-500' }
            : Number(bmi) < 25
              ? { text: 'Normal', color: 'text-emerald-500' }
              : Number(bmi) < 30
                ? { text: 'Berlebih', color: 'text-yellow-500' }
                : { text: 'Obesitas', color: 'text-red-500' }
        : null;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Buat Program Latihan" />

            <div className="mx-auto max-w-3xl space-y-6 p-4 md:p-6">
                {/* Header */}
                <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 shadow-lg">
                        <Brain className="h-6 w-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold tracking-tight">Buat Program Latihan</h1>
                        <p className="mt-0.5 text-sm text-muted-foreground">
                            Isi profil fitness kamu — sistem akan merekomendasikan program terbaik
                            menggunakan metode <span className="font-semibold text-violet-600">Forward Chaining</span>.
                        </p>
                    </div>
                </div>

                {/* Info banner jika punya program aktif */}
                {existing_profile && (
                    <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950/30">
                        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                        <p className="text-sm text-amber-800 dark:text-amber-300">
                            Kamu sudah memiliki profil fitness. Mengubah dan menyimpan form ini akan
                            <strong> mengganti program aktif</strong> dengan program baru.
                        </p>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Step 1: Tujuan */}
                    <div className="rounded-2xl border bg-card p-5 shadow-sm">
                        <div className="mb-4 flex items-center gap-2">
                            <Target className="h-4 w-4 text-muted-foreground" />
                            <h2 className="text-sm font-semibold">1. Tujuan Latihan</h2>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-3">
                            {TUJUAN_OPTIONS.map((opt) => {
                                const Icon = opt.icon;
                                const isSelected = data.tujuan === opt.value;
                                return (
                                    <button
                                        key={opt.value}
                                        type="button"
                                        onClick={() => setData('tujuan', opt.value)}
                                        className={`group relative flex flex-col gap-2 rounded-xl border-2 p-4 text-left transition-all duration-150 ${
                                            isSelected ? opt.selected : opt.bg + ' hover:shadow-sm'
                                        }`}
                                    >
                                        <div
                                            className={`flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br ${opt.color} shadow`}
                                        >
                                            <Icon className="h-4 w-4 text-white" />
                                        </div>
                                        <p className="text-sm font-semibold">{opt.label}</p>
                                        <p className="text-xs text-muted-foreground">{opt.desc}</p>
                                        {isSelected && (
                                            <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-current text-white text-[10px]">
                                                ✓
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                        {errors.tujuan && (
                            <p className="mt-2 text-xs text-destructive">{errors.tujuan}</p>
                        )}
                    </div>

                    {/* Step 2: Level */}
                    <div className="rounded-2xl border bg-card p-5 shadow-sm">
                        <div className="mb-4 flex items-center gap-2">
                            <Activity className="h-4 w-4 text-muted-foreground" />
                            <h2 className="text-sm font-semibold">2. Level Kebugaran</h2>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-3">
                            {LEVEL_OPTIONS.map((opt) => {
                                const isSelected = data.level === opt.value;
                                return (
                                    <button
                                        key={opt.value}
                                        type="button"
                                        onClick={() => setData('level', opt.value)}
                                        className={`flex flex-col gap-2 rounded-xl border-2 p-4 text-left transition-all duration-150 ${
                                            isSelected
                                                ? 'border-violet-500 bg-violet-50 ring-2 ring-violet-500/30 dark:bg-violet-950/40'
                                                : 'border-border bg-card hover:border-violet-300'
                                        }`}
                                    >
                                        <span className="text-2xl">{opt.icon}</span>
                                        <p className="text-sm font-semibold">{opt.label}</p>
                                        <p className="text-xs text-muted-foreground">{opt.desc}</p>
                                    </button>
                                );
                            })}
                        </div>
                        {errors.level && (
                            <p className="mt-2 text-xs text-destructive">{errors.level}</p>
                        )}
                    </div>

                    {/* Step 3: Data Fisik */}
                    <div className="rounded-2xl border bg-card p-5 shadow-sm">
                        <div className="mb-4 flex items-center gap-2">
                            <Scale className="h-4 w-4 text-muted-foreground" />
                            <h2 className="text-sm font-semibold">3. Data Fisik</h2>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-3">
                            {/* Usia */}
                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                                    Usia (tahun)
                                </label>
                                <div className="relative">
                                    <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <input
                                        type="number"
                                        value={data.usia}
                                        onChange={(e) => setData('usia', e.target.value as any)}
                                        min={10}
                                        max={100}
                                        placeholder="25"
                                        className="w-full rounded-xl border bg-background py-2.5 pl-9 pr-3 text-sm outline-none ring-offset-background focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500"
                                    />
                                </div>
                                {errors.usia && (
                                    <p className="mt-1 text-xs text-destructive">{errors.usia}</p>
                                )}
                            </div>

                            {/* Berat Badan */}
                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                                    Berat Badan (kg)
                                </label>
                                <div className="relative">
                                    <Scale className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <input
                                        type="number"
                                        value={data.berat_badan}
                                        onChange={(e) => setData('berat_badan', e.target.value as any)}
                                        min={30}
                                        max={300}
                                        step={0.1}
                                        placeholder="65"
                                        className="w-full rounded-xl border bg-background py-2.5 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500"
                                    />
                                </div>
                                {errors.berat_badan && (
                                    <p className="mt-1 text-xs text-destructive">{errors.berat_badan}</p>
                                )}
                            </div>

                            {/* Tinggi Badan */}
                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                                    Tinggi Badan (cm)
                                </label>
                                <div className="relative">
                                    <TrendingUp className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <input
                                        type="number"
                                        value={data.tinggi_badan}
                                        onChange={(e) => setData('tinggi_badan', e.target.value as any)}
                                        min={100}
                                        max={250}
                                        step={0.1}
                                        placeholder="170"
                                        className="w-full rounded-xl border bg-background py-2.5 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500"
                                    />
                                </div>
                                {errors.tinggi_badan && (
                                    <p className="mt-1 text-xs text-destructive">{errors.tinggi_badan}</p>
                                )}
                            </div>
                        </div>

                        {/* BMI Preview */}
                        {bmi && bmiLabel && (
                            <div className="mt-4 flex items-center gap-2 rounded-xl bg-muted/50 p-3">
                                <Info className="h-4 w-4 text-muted-foreground" />
                                <p className="text-sm">
                                    BMI kamu:{' '}
                                    <span className={`font-bold ${bmiLabel.color}`}>
                                        {bmi} ({bmiLabel.text})
                                    </span>
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Step 4: Hari Tersedia */}
                    <div className="rounded-2xl border bg-card p-5 shadow-sm">
                        <div className="mb-4 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Calendar className="h-4 w-4 text-muted-foreground" />
                                <h2 className="text-sm font-semibold">4. Hari Latihan per Minggu</h2>
                            </div>
                            <span className="rounded-lg bg-violet-100 px-3 py-1 text-sm font-bold text-violet-700 dark:bg-violet-900/50 dark:text-violet-300">
                                {data.hari_tersedia} hari
                            </span>
                        </div>
                        <input
                            type="range"
                            min={2}
                            max={5}
                            step={1}
                            value={data.hari_tersedia}
                            onChange={(e) => setData('hari_tersedia', Number(e.target.value))}
                            className="h-2 w-full cursor-pointer appearance-none rounded-full bg-muted accent-violet-600"
                        />
                        <div className="mt-2 flex justify-between text-xs text-muted-foreground">
                            <span>2 hari</span>
                            <span>3 hari</span>
                            <span>4 hari</span>
                            <span>5 hari</span>
                        </div>
                        <p className="mt-3 text-xs text-muted-foreground">
                            💡 Pilih jumlah hari yang realistis dan bisa kamu konsisten lakukan setiap minggu.
                        </p>
                        {errors.hari_tersedia && (
                            <p className="mt-2 text-xs text-destructive">{errors.hari_tersedia}</p>
                        )}
                    </div>

                    {/* Preview Profil */}
                    {data.tujuan && data.level && (
                        <div className="rounded-2xl border border-violet-200 bg-violet-50 p-5 shadow-sm dark:border-violet-800 dark:bg-violet-950/20">
                            <div className="mb-3 flex items-center gap-2">
                                <Sparkles className="h-4 w-4 text-violet-600" />
                                <h3 className="text-sm font-semibold text-violet-900 dark:text-violet-200">
                                    Preview Inferensi Forward Chaining
                                </h3>
                            </div>
                            <div className="grid gap-2 text-xs sm:grid-cols-2">
                                <div className="flex items-center gap-2">
                                    <ChevronRight className="h-3 w-3 text-violet-500" />
                                    <span className="text-muted-foreground">IF Tujuan =</span>
                                    <span className="font-semibold text-violet-700 dark:text-violet-300">
                                        {TUJUAN_OPTIONS.find((o) => o.value === data.tujuan)?.label}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <ChevronRight className="h-3 w-3 text-violet-500" />
                                    <span className="text-muted-foreground">AND Level =</span>
                                    <span className="font-semibold text-violet-700 dark:text-violet-300">
                                        {LEVEL_OPTIONS.find((o) => o.value === data.level)?.label}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <ChevronRight className="h-3 w-3 text-violet-500" />
                                    <span className="text-muted-foreground">AND Hari =</span>
                                    <span className="font-semibold text-violet-700 dark:text-violet-300">
                                        {data.hari_tersedia} hari/minggu
                                    </span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Zap className="h-3 w-3 text-violet-500" />
                                    <span className="text-muted-foreground">THEN Program =</span>
                                    <span className="font-semibold text-violet-700 dark:text-violet-300">
                                        (ditentukan sistem)
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Error global */}
                    {errors.general && (
                        <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
                            {errors.general}
                        </div>
                    )}

                    {/* Submit */}
                    <Button
                        type="submit"
                        disabled={processing || !data.tujuan || !data.level}
                        className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 py-2.5 text-white shadow-md hover:from-violet-700 hover:to-purple-700 disabled:opacity-50"
                    >
                        {processing ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Menganalisis & membuat jadwal...
                            </>
                        ) : (
                            <>
                                <Sparkles className="mr-2 h-4 w-4" />
                                Buat Program Latihan Saya
                            </>
                        )}
                    </Button>
                </form>
            </div>
        </AppLayout>
    );
}
