// resources/js/Pages/Member/Workout/Index.tsx
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    Activity,
    Calendar,
    CheckCircle2,
    Dumbbell,
    Info,
    Loader2,
    Play,
    PlusCircle,
    RefreshCw,
    SkipForward,
    Timer,
    TrendingUp,
    X,
    Zap,
} from 'lucide-react';
import { useState } from 'react';

interface Exercise {
    id: number;
    exercise_id: number;
    nama: string;
    kategori: string;
    tipe: string;
    otot_target: string;
    instruksi: string | null;
    gambar_url: string | null;
    video_url: string | null;
    video_url_side: string | null;
    jumlah_set: number;
    jumlah_rep: number | null;
    durasi_detik: number | null;
    istirahat_detik: number;
    volume: string;
}

interface HariDetail {
    hari: string;
    exercises: Exercise[];
    log: { status: string; tanggal: string; catatan: string | null } | null;
}

interface Schedule {
    id: number;
    nama_program: string;
    tanggal_mulai: string;
    status: string;
    fc_rule: {
        kode_rule: string;
        tujuan: string;
        tujuan_label: string;
        level: string;
        level_label: string;
        hari_range: string;
        deskripsi: string;
    };
    details_by_hari: HariDetail[];
    total_sesi: number;
    sesi_selesai: number;
    persentase: number;
}

interface Props {
    schedule: Schedule | null;
    profile: any;
    today_hari: string;
    breadcrumbs: { title: string; href: string }[];
}

const HARI_ORDER = ['senin', 'selasa', 'rabu', 'kamis', 'jumat', 'sabtu', 'minggu'];
const HARI_LABEL: Record<string, string> = {
    senin: 'Senin', selasa: 'Selasa', rabu: 'Rabu', kamis: 'Kamis',
    jumat: 'Jumat', sabtu: 'Sabtu', minggu: 'Minggu',
};

const TIPE_COLOR: Record<string, string> = {
    strength: 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300',
    cardio: 'bg-orange-100 text-orange-700 dark:bg-orange-900/50 dark:text-orange-300',
    hiit: 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300',
    flexibility: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300',
};

// ─── Video Modal ──────────────────────────────────────────────────────────────
function VideoModal({ exercise, onClose }: { exercise: Exercise; onClose: () => void }) {
    const hasBoth = !!(exercise.video_url && exercise.video_url_side);
    const [activeTab, setActiveTab] = useState<'front' | 'side'>('front');

    const currentVideoSrc = activeTab === 'front' ? exercise.video_url : exercise.video_url_side;

    const handleBackdropClick = (e: React.MouseEvent) => {
        if (e.target === e.currentTarget) onClose();
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
            onClick={handleBackdropClick}
        >
            <div className="relative w-full max-w-2xl rounded-2xl bg-card shadow-2xl overflow-hidden">
                {/* Header */}
                <div className="flex items-start justify-between gap-3 border-b px-5 py-4">
                    <div className="min-w-0">
                        <h3 className="truncate text-base font-bold">{exercise.nama}</h3>
                        <p className="mt-0.5 text-xs text-muted-foreground">{exercise.otot_target}</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="shrink-0 flex h-8 w-8 items-center justify-center rounded-xl bg-muted hover:bg-muted/70 transition-colors"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                {/* Tab Switcher — hanya tampil jika ada kedua video */}
                {hasBoth && (
                    <div className="flex border-b">
                        <button
                            type="button"
                            onClick={() => setActiveTab('front')}
                            className={`flex flex-1 items-center justify-center gap-2 py-2.5 text-sm font-medium transition-colors ${activeTab === 'front'
                                    ? 'border-b-2 border-violet-600 text-violet-600'
                                    : 'text-muted-foreground hover:text-foreground'
                                }`}
                        >
                            <span>👁️</span> Tampak Depan
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveTab('side')}
                            className={`flex flex-1 items-center justify-center gap-2 py-2.5 text-sm font-medium transition-colors ${activeTab === 'side'
                                    ? 'border-b-2 border-violet-600 text-violet-600'
                                    : 'text-muted-foreground hover:text-foreground'
                                }`}
                        >
                            <span>↔️</span> Tampak Samping
                        </button>
                    </div>
                )}

                {/* Video Player */}
                {currentVideoSrc ? (
                    <div className="relative bg-black">
                        <video
                            key={currentVideoSrc}
                            src={currentVideoSrc}
                            controls
                            autoPlay
                            loop
                            className="w-full max-h-[48vh] object-contain"
                            poster={exercise.gambar_url ?? undefined}
                        >
                            Browser kamu tidak mendukung pemutaran video.
                        </video>
                    </div>
                ) : exercise.gambar_url ? (
                    <div className="bg-black flex items-center justify-center">
                        <img
                            src={exercise.gambar_url}
                            alt={exercise.nama}
                            className="max-h-[40vh] object-contain"
                        />
                    </div>
                ) : (
                    <div className="flex h-48 items-center justify-center bg-muted/30">
                        <div className="text-center">
                            <Dumbbell className="mx-auto h-10 w-10 text-muted-foreground/30" />
                            <p className="mt-2 text-sm text-muted-foreground">Belum ada video/gambar</p>
                        </div>
                    </div>
                )}

                {/* Info */}
                <div className="space-y-4 p-5">
                    {/* Volume & Istirahat */}
                    <div className="flex flex-wrap gap-2">
                        <span className="flex items-center gap-1.5 rounded-xl bg-violet-100 px-3 py-1.5 text-xs font-semibold text-violet-700 dark:bg-violet-900/40 dark:text-violet-300">
                            <Dumbbell className="h-3.5 w-3.5" />
                            {exercise.volume}
                        </span>
                        <span className="flex items-center gap-1.5 rounded-xl bg-muted px-3 py-1.5 text-xs font-medium text-muted-foreground">
                            <Timer className="h-3.5 w-3.5" />
                            {exercise.istirahat_detik === 0
                                ? 'Tanpa istirahat'
                                : (() => {
                                    const m = Math.floor(exercise.istirahat_detik / 60);
                                    const s = exercise.istirahat_detik % 60;
                                    if (m > 0 && s > 0) return `Istirahat ${m} menit ${s} detik`;
                                    if (m > 0) return `Istirahat ${m} menit`;
                                    return `Istirahat ${s} detik`;
                                })()
                            }
                        </span>
                        <span className={`rounded-xl px-3 py-1.5 text-xs font-semibold uppercase ${TIPE_COLOR[exercise.tipe] || 'bg-muted'}`}>
                            {exercise.tipe}
                        </span>
                    </div>

                    {/* Instruksi */}
                    {exercise.instruksi && (
                        <div className="rounded-xl bg-muted/50 p-4">
                            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                                Cara Melakukan
                            </p>
                            <p className="text-sm leading-relaxed text-foreground whitespace-pre-line">
                                {exercise.instruksi}
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

// ─── Exercise Card ────────────────────────────────────────────────────────────
function ExerciseCard({ exercise, onShowVideo }: { exercise: Exercise; onShowVideo: (ex: Exercise) => void }) {
    const hasMedia = exercise.video_url || exercise.video_url_side || exercise.gambar_url || exercise.instruksi;

    const istirahatLabel = () => {
        if (exercise.istirahat_detik === 0) return 'Tanpa istirahat';
        const menit = Math.floor(exercise.istirahat_detik / 60);
        const detik = exercise.istirahat_detik % 60;
        if (menit > 0 && detik > 0) return `${menit} min ${detik}s istirahat`;
        if (menit > 0) return `${menit} min istirahat`;
        return `${detik}s istirahat`;
    };

    return (
        <div className="rounded-xl border bg-background p-3 shadow-sm transition-all hover:shadow-md">
            <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{exercise.nama}</p>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">{exercise.otot_target}</p>
                </div>
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${TIPE_COLOR[exercise.tipe] || 'bg-muted'}`}>
                    {exercise.tipe}
                </span>
            </div>

            <div className="mt-2 flex items-center gap-3">
                <span className="flex items-center gap-1 rounded-lg bg-muted px-2 py-1 text-xs font-medium">
                    <Dumbbell className="h-3 w-3" />
                    {exercise.volume}
                </span>
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Timer className="h-3 w-3" />
                    {istirahatLabel()}
                </span>
            </div>

            {hasMedia && (
                <button
                    type="button"
                    onClick={() => onShowVideo(exercise)}
                    className="mt-2.5 flex items-center gap-1.5 rounded-lg bg-violet-50 px-3 py-1.5 text-xs font-medium text-violet-700 transition-colors hover:bg-violet-100 dark:bg-violet-900/30 dark:text-violet-300 dark:hover:bg-violet-900/50"
                >
                    {exercise.video_url || exercise.video_url_side ? (
                        <>
                            <Play className="h-3 w-3 fill-current" />
                            Lihat Video & Cara Melakukan
                        </>
                    ) : (
                        <>
                            <Info className="h-3 w-3" />
                            Cara Melakukan
                        </>
                    )}
                </button>
            )}
        </div>
    );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function WorkoutIndex({ schedule, profile, today_hari, breadcrumbs }: Props) {
    const { flash } = usePage<{ flash: { success?: string; info?: string; error?: string } }>().props;
    const [activeHari, setActiveHari] = useState(today_hari);
    const [loadingDone, setLoadingDone] = useState(false);
    const [loadingSkip, setLoadingSkip] = useState(false);
    const [videoModal, setVideoModal] = useState<Exercise | null>(null);

    const sortedDetails = schedule?.details_by_hari.slice().sort(
        (a, b) => HARI_ORDER.indexOf(a.hari) - HARI_ORDER.indexOf(b.hari)
    ) ?? [];

    const activeDetail = sortedDetails.find((d) => d.hari === activeHari);

    const handleMarkDone = () => {
        setLoadingDone(true);
        router.post(
            route('member.workout.mark-done'),
            { workout_schedule_id: schedule?.id, hari: activeHari },
            { onFinish: () => setLoadingDone(false) }
        );
    };

    const handleSkip = () => {
        setLoadingSkip(true);
        router.post(
            route('member.workout.skip'),
            { workout_schedule_id: schedule?.id, hari: activeHari },
            { onFinish: () => setLoadingSkip(false) }
        );
    };

    if (!schedule) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Jadwal Latihan" />
                <div className="flex flex-col items-center justify-center gap-5 p-8 text-center">
                    <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-100 to-purple-100 dark:from-violet-900/30 dark:to-purple-900/30">
                        <Dumbbell className="h-10 w-10 text-violet-500" />
                    </div>
                    <div>
                        <h2 className="text-lg font-bold">Belum Ada Program Latihan</h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Isi profil fitness kamu dan biarkan sistem merekomendasikan program terbaik.
                        </p>
                    </div>
                    <Button asChild className="rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-md">
                        <Link href={route('member.workout.create')}>
                            <PlusCircle className="mr-2 h-4 w-4" />
                            Buat Program Latihan
                        </Link>
                    </Button>
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Jadwal Latihan" />

            {/* Video Modal */}
            {videoModal && (
                <VideoModal exercise={videoModal} onClose={() => setVideoModal(null)} />
            )}

            <div className="flex flex-col gap-6 p-5">
                {/* Flash messages */}
                {flash?.success && (
                    <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        {flash.success}
                    </div>
                )}
                {flash?.info && (
                    <div className="flex items-center gap-3 rounded-xl border border-blue-200 bg-blue-50 p-3 text-sm text-blue-800 dark:border-blue-800 dark:bg-blue-950/30 dark:text-blue-300">
                        <Info className="h-4 w-4 shrink-0" />
                        {flash.info}
                    </div>
                )}

                {/* Header Program */}
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2">
                            <h1 className="text-xl font-bold tracking-tight">{schedule.nama_program}</h1>
                            <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300 border-0">
                                Aktif
                            </Badge>
                        </div>
                        <p className="mt-0.5 text-sm text-muted-foreground">
                            {schedule.fc_rule.kode_rule} · {schedule.fc_rule.tujuan_label} · {schedule.fc_rule.level_label} · {schedule.fc_rule.hari_range}/minggu
                        </p>
                    </div>
                    <Button asChild variant="outline" size="sm" className="shrink-0 rounded-xl">
                        <Link href={route('member.workout.create')}>
                            <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
                            Ganti Program
                        </Link>
                    </Button>
                </div>

                {/* Progress Bar */}
                <div className="rounded-2xl border bg-card p-5 shadow-sm">
                    <div className="flex items-center justify-between text-xs font-medium mb-2">
                        <span className="flex items-center gap-1.5">
                            <TrendingUp className="h-3.5 w-3.5 text-muted-foreground" />
                            Progress Mingguan
                        </span>
                        <span className="tabular-nums">
                            {schedule.sesi_selesai}/{schedule.total_sesi} sesi selesai minggu ini
                        </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                        <div
                            className="h-full rounded-full bg-gradient-to-r from-violet-500 to-purple-600 transition-all duration-700"
                            style={{ width: `${schedule.persentase}%` }}
                        />
                    </div>
                    <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                        <span>
                            {schedule.sesi_selesai === 0
                                ? '💡 Klik "Tandai Selesai" setelah berlatih'
                                : schedule.sesi_selesai === schedule.total_sesi
                                ? '🎉 Semua sesi minggu ini selesai!'
                                : `${schedule.total_sesi - schedule.sesi_selesai} sesi lagi minggu ini`}
                        </span>
                        <span>Mulai {schedule.tanggal_mulai}</span>
                    </div>
                </div>

                {/* Deskripsi Program */}
                <div className="flex items-start gap-3 rounded-2xl border border-violet-200 bg-violet-50/50 p-4 dark:border-violet-800 dark:bg-violet-950/20">
                    <Zap className="mt-0.5 h-4 w-4 shrink-0 text-violet-600" />
                    <p className="text-sm text-violet-900 dark:text-violet-200">{schedule.fc_rule.deskripsi}</p>
                </div>

                {/* Hari Tabs */}
                <div className="overflow-x-auto">
                    <div className="flex gap-2 pb-1" style={{ minWidth: 'max-content' }}>
                        {HARI_ORDER.filter((h) => sortedDetails.some((d) => d.hari === h)).map((hari) => {
                            const detail = sortedDetails.find((d) => d.hari === hari);
                            const isToday = hari === today_hari;
                            const isActive = hari === activeHari;
                            const log = detail?.log;

                            return (
                                <button
                                    key={hari}
                                    type="button"
                                    onClick={() => setActiveHari(hari)}
                                    className={`relative flex flex-col items-center gap-1 rounded-xl px-4 py-2.5 text-center transition-all duration-150 ${isActive
                                            ? 'bg-gradient-to-b from-violet-600 to-purple-700 text-white shadow-md'
                                            : 'border bg-card text-muted-foreground hover:border-violet-300 hover:text-foreground'
                                        }`}
                                >
                                    <span className="text-xs font-semibold">{HARI_LABEL[hari]}</span>
                                    {isToday && (
                                        <span className={`text-[9px] font-bold ${isActive ? 'text-violet-200' : 'text-violet-600'}`}>
                                            Hari Ini
                                        </span>
                                    )}
                                    {log && (
                                        <span className="text-[10px]">
                                            {log.status === 'selesai' ? '✅' : '⏭️'}
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Detail Hari Aktif */}
                {activeDetail ? (
                    <div className="rounded-2xl border bg-card shadow-sm">
                        {/* Header Hari */}
                        <div className="flex items-center justify-between border-b px-5 py-4">
                            <div className="flex items-center gap-2">
                                <Calendar className="h-4 w-4 text-muted-foreground" />
                                <h2 className="text-sm font-semibold">
                                    Latihan {HARI_LABEL[activeDetail.hari]}
                                </h2>
                                {activeDetail.hari === today_hari && (
                                    <Badge className="bg-violet-100 text-violet-700 border-0 text-[10px]">Hari Ini</Badge>
                                )}
                            </div>
                            <span className="text-xs text-muted-foreground">
                                {activeDetail.exercises.length} gerakan
                            </span>
                        </div>

                        {/* Status log hari ini */}
                        {activeDetail.log && (
                            <div className={`mx-5 mt-4 flex items-center gap-3 rounded-xl p-3 ${activeDetail.log.status === 'selesai'
                                    ? 'border border-emerald-200 bg-emerald-50 dark:bg-emerald-950/30'
                                    : 'border border-gray-200 bg-gray-50 dark:bg-gray-900/30'
                                }`}>
                                {activeDetail.log.status === 'selesai' ? (
                                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                                ) : (
                                    <SkipForward className="h-4 w-4 text-gray-500" />
                                )}
                                <span className="text-sm font-medium">
                                    {activeDetail.log.status === 'selesai' ? 'Latihan selesai!' : 'Sesi dilewati'} · {activeDetail.log.tanggal}
                                </span>
                            </div>
                        )}

                        {/* Daftar Exercises */}
                        <div className="space-y-3 p-5">
                            {activeDetail.exercises.map((exercise) => (
                                <ExerciseCard
                                    key={exercise.id}
                                    exercise={exercise}
                                    onShowVideo={(ex) => setVideoModal(ex)}
                                />
                            ))}
                        </div>

                        {/* Action Buttons — tampil di semua hari latihan */}
                        {!activeDetail.log || activeDetail.log.status !== 'selesai' ? (
                            <div className="flex gap-3 border-t px-5 pb-5 pt-4">
                                <Button
                                    type="button"
                                    onClick={handleMarkDone}
                                    disabled={loadingDone || activeDetail.log?.status === 'selesai'}
                                    className="flex-1 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-sm hover:from-emerald-600 hover:to-teal-700 disabled:opacity-50"
                                >
                                    {loadingDone ? (
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    ) : (
                                        <CheckCircle2 className="mr-2 h-4 w-4" />
                                    )}
                                    {activeDetail.hari === today_hari
                                        ? 'Tandai Selesai Hari Ini'
                                        : `Tandai Selesai (${HARI_LABEL[activeDetail.hari]})`}
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={handleSkip}
                                    disabled={loadingSkip || !!activeDetail.log}
                                    className="rounded-xl"
                                    title="Lewati sesi ini"
                                >
                                    {loadingSkip ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                        <SkipForward className="h-4 w-4" />
                                    )}
                                </Button>
                            </div>
                        ) : (
                            <div className="flex items-center justify-center gap-2 border-t px-5 pb-5 pt-4 text-sm text-emerald-600 font-medium">
                                <CheckCircle2 className="h-4 w-4" />
                                Latihan {HARI_LABEL[activeDetail.hari]} sudah selesai! 🎉
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="rounded-2xl border bg-card p-8 text-center shadow-sm">
                        <Activity className="mx-auto h-8 w-8 text-muted-foreground/30" />
                        <p className="mt-2 text-sm text-muted-foreground">
                            Tidak ada latihan di hari {HARI_LABEL[activeHari]}.
                        </p>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
