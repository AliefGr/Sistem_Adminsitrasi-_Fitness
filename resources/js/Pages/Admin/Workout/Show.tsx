// resources/js/Pages/Admin/Workout/Show.tsx
import { Badge } from '@/components/ui/badge';
import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    Calendar,
    CheckCircle2,
    Dumbbell,
    SkipForward,
    TrendingUp,
    User,
    Zap,
} from 'lucide-react';

interface Log {
    id: number;
    hari: string;
    tanggal: string;
    status: string;
    catatan: string | null;
}

interface Schedule {
    id: number;
    nama_program: string;
    status: string;
    status_label: string;
    tanggal_mulai: string;
    tanggal_selesai: string | null;
    fc_rule: {
        kode_rule: string;
        nama_program: string;
        tujuan_label: string;
        level_label: string;
        hari_range: string;
        deskripsi: string;
    };
    total_sesi: number;
    sesi_selesai: number;
    persentase: number;
    hari_latihan: Record<string, string>;
    logs: Log[];
}

interface Props {
    member: { id: number; name: string; member_code: string; email: string; status: string };
    schedules: Schedule[];
    breadcrumbs: { title: string; href: string }[];
}

const STATUS_BADGE: Record<string, string> = {
    aktif:      'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
    selesai:    'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
    dibatalkan: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
};

export default function AdminWorkoutShow({ member, schedules, breadcrumbs }: Props) {
    const activeSchedule = schedules.find((s) => s.status === 'aktif');

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Jadwal ${member.name}`} />

            <div className="flex flex-col gap-5 p-4 md:p-6">
                {/* Header */}
                <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                        <Link
                            href={route('admin.workout.index')}
                            className="flex h-9 w-9 items-center justify-center rounded-xl border hover:bg-muted transition-colors"
                        >
                            <ArrowLeft className="h-4 w-4" />
                        </Link>
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 font-bold text-violet-700 dark:bg-violet-900/50 dark:text-violet-300">
                            {member.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <h1 className="text-xl font-bold">{member.name}</h1>
                            <p className="text-xs text-muted-foreground font-mono">{member.member_code} · {member.email}</p>
                        </div>
                    </div>
                </div>

                {/* Active Schedule Overview */}
                {activeSchedule ? (
                    <div className="rounded-2xl border border-violet-200 bg-gradient-to-r from-violet-50 to-purple-50/50 p-5 shadow-sm dark:border-violet-800 dark:from-violet-950/30 dark:to-purple-950/20">
                        <div className="flex items-start justify-between">
                            <div>
                                <div className="flex items-center gap-2">
                                    <p className="font-bold">{activeSchedule.nama_program}</p>
                                    <Badge className="bg-emerald-100 text-emerald-700 border-0 text-[10px]">Aktif</Badge>
                                </div>
                                <p className="mt-0.5 text-xs text-muted-foreground">
                                    {activeSchedule.fc_rule.kode_rule} · {activeSchedule.fc_rule.tujuan_label} · {activeSchedule.fc_rule.level_label} · {activeSchedule.fc_rule.hari_range}
                                </p>
                            </div>
                            <span className="text-xl font-bold text-violet-700 dark:text-violet-300">
                                {activeSchedule.persentase}%
                            </span>
                        </div>

                        <div className="mt-4">
                            <div className="mb-1.5 flex justify-between text-xs">
                                <span className="text-muted-foreground">Progress Sesi</span>
                                <span className="font-medium">{activeSchedule.sesi_selesai}/{activeSchedule.total_sesi} selesai</span>
                            </div>
                            <div className="h-2.5 overflow-hidden rounded-full bg-white/70 shadow-inner">
                                <div
                                    className="h-full rounded-full bg-gradient-to-r from-violet-500 to-purple-600 transition-all"
                                    style={{ width: `${activeSchedule.persentase}%` }}
                                />
                            </div>
                        </div>

                        {/* Hari Latihan */}
                        <div className="mt-4 flex flex-wrap gap-2">
                            {Object.entries(activeSchedule.hari_latihan).map(([hari, count]) => (
                                <span key={hari} className="rounded-lg bg-white/80 px-2.5 py-1 text-xs font-medium capitalize dark:bg-white/10">
                                    {hari} <span className="text-muted-foreground">({count})</span>
                                </span>
                            ))}
                        </div>

                        <div className="mt-3 flex items-start gap-2">
                            <Zap className="mt-0.5 h-3.5 w-3.5 shrink-0 text-violet-500" />
                            <p className="text-xs text-violet-900/80 dark:text-violet-200/80">{activeSchedule.fc_rule.deskripsi}</p>
                        </div>
                    </div>
                ) : (
                    <div className="rounded-2xl border bg-card p-8 text-center shadow-sm">
                        <Dumbbell className="mx-auto h-8 w-8 text-muted-foreground/20" />
                        <p className="mt-2 text-sm text-muted-foreground">Member belum memiliki program latihan aktif.</p>
                    </div>
                )}

                {/* Riwayat Semua Program */}
                <div className="space-y-4">
                    <h2 className="text-sm font-semibold">Riwayat Program ({schedules.length})</h2>
                    {schedules.map((schedule) => (
                        <div key={schedule.id} className="overflow-hidden rounded-2xl border bg-card shadow-sm">
                            {/* Schedule Header */}
                            <div className="flex items-center justify-between border-b px-5 py-3.5">
                                <div className="flex items-center gap-2">
                                    <Dumbbell className="h-4 w-4 text-muted-foreground" />
                                    <span className="text-sm font-semibold">{schedule.nama_program}</span>
                                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${STATUS_BADGE[schedule.status]}`}>
                                        {schedule.status_label}
                                    </span>
                                </div>
                                <span className="text-xs text-muted-foreground">Mulai {schedule.tanggal_mulai}</span>
                            </div>

                            {/* Workout Logs Table */}
                            {schedule.logs.length > 0 ? (
                                <div className="divide-y divide-border/50">
                                    {schedule.logs.map((log) => (
                                        <div key={log.id} className="flex items-center gap-4 px-5 py-3">
                                            {log.status === 'selesai' ? (
                                                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                                            ) : (
                                                <SkipForward className="h-4 w-4 shrink-0 text-gray-400" />
                                            )}
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm font-medium capitalize">{log.hari}</span>
                                                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                                        log.status === 'selesai'
                                                            ? 'bg-emerald-100 text-emerald-700'
                                                            : 'bg-gray-100 text-gray-600'
                                                    }`}>
                                                        {log.status}
                                                    </span>
                                                </div>
                                                {log.catatan && (
                                                    <p className="mt-0.5 truncate text-xs text-muted-foreground">{log.catatan}</p>
                                                )}
                                            </div>
                                            <span className="text-xs text-muted-foreground">{log.tanggal}</span>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="px-5 py-6 text-center text-sm text-muted-foreground">
                                    Belum ada log latihan untuk program ini.
                                </p>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </AppLayout>
    );
}
