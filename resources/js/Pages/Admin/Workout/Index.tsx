// resources/js/Pages/Admin/Workout/Index.tsx
import AppLayout from '@/layouts/app-layout';
import { Head, Link, router } from '@inertiajs/react';
import {
    Activity,
    ArrowRight,
    Calendar,
    CheckCircle2,
    ChevronRight,
    Dumbbell,
    Search,
    TrendingUp,
    Users,
    XCircle,
} from 'lucide-react';
import { useState } from 'react';

interface ActiveSchedule {
    id: number;
    nama_program: string;
    tanggal_mulai: string;
    kode_rule: string;
    total_sesi: number;
    sesi_selesai: number;
    persentase: number;
}

interface MemberRow {
    id: number;
    member_code: string;
    name: string;
    email: string;
    status: string;
    active_schedule: ActiveSchedule | null;
}

interface PaginatedData {
    data: MemberRow[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    links: { url: string | null; label: string; active: boolean }[];
}

interface Props {
    members: PaginatedData;
    breadcrumbs: { title: string; href: string }[];
}

export default function AdminWorkoutIndex({ members, breadcrumbs }: Props) {
    const [search, setSearch] = useState('');

    const filtered = members.data.filter(
        (m) =>
            m.name.toLowerCase().includes(search.toLowerCase()) ||
            m.member_code.toLowerCase().includes(search.toLowerCase()) ||
            m.email.toLowerCase().includes(search.toLowerCase())
    );

    const withSchedule = members.data.filter((m) => m.active_schedule).length;
    const withoutSchedule = members.data.filter((m) => !m.active_schedule).length;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Jadwal Latihan Member" />

            <div className="flex flex-col gap-5 p-4 md:p-6">
                {/* Header */}
                <div className="flex items-start justify-between">
                    <div>
                        <h1 className="text-xl font-bold tracking-tight">Jadwal Latihan Member</h1>
                        <p className="mt-0.5 text-sm text-muted-foreground">
                            Monitor program latihan aktif semua member
                        </p>
                    </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-3">
                    {[
                        { label: 'Total Member', value: members.total, icon: Users, accent: '#6d28d9' },
                        { label: 'Punya Program', value: withSchedule, icon: CheckCircle2, accent: '#059669' },
                        { label: 'Tanpa Program', value: withoutSchedule, icon: XCircle, accent: '#dc2626' },
                    ].map((s) => (
                        <div key={s.label} className="relative flex flex-col gap-3 overflow-hidden rounded-2xl border bg-card p-5 shadow-sm">
                            <div className="absolute inset-x-0 top-0 h-0.5" style={{ backgroundColor: s.accent }} />
                            <div className="flex items-center justify-between">
                                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{s.label}</p>
                                <span className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ backgroundColor: s.accent + '18' }}>
                                    <s.icon className="h-4 w-4" style={{ color: s.accent }} />
                                </span>
                            </div>
                            <p className="text-2xl font-bold tabular-nums">{s.value}</p>
                        </div>
                    ))}
                </div>

                {/* Table */}
                <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
                    {/* Search */}
                    <div className="flex items-center gap-3 border-b px-5 py-3.5">
                        <Search className="h-4 w-4 text-muted-foreground" />
                        <input
                            type="text"
                            placeholder="Cari nama, kode, atau email member..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                        />
                    </div>

                    {/* Rows */}
                    <div className="divide-y divide-border/50">
                        {filtered.length === 0 ? (
                            <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
                                <Dumbbell className="h-8 w-8 text-muted-foreground/20" />
                                <p className="text-sm text-muted-foreground">Tidak ada data member ditemukan.</p>
                            </div>
                        ) : (
                            filtered.map((member) => (
                                <Link
                                    key={member.id}
                                    href={route('admin.workout.show', member.id)}
                                    className="flex items-center justify-between px-5 py-4 transition-colors hover:bg-muted/30"
                                >
                                    <div className="flex items-center gap-4 min-w-0">
                                        {/* Avatar */}
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 font-bold text-violet-700 dark:bg-violet-900/50 dark:text-violet-300">
                                            {member.name.charAt(0).toUpperCase()}
                                        </div>
                                        {/* Info */}
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-2">
                                                <p className="truncate text-sm font-semibold">{member.name}</p>
                                                <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
                                                    {member.member_code}
                                                </span>
                                            </div>
                                            <p className="truncate text-xs text-muted-foreground">{member.email}</p>
                                        </div>
                                    </div>

                                    {/* Schedule Info */}
                                    <div className="ml-4 flex items-center gap-4 shrink-0">
                                        {member.active_schedule ? (
                                            <div className="text-right">
                                                <div className="flex items-center gap-2 justify-end">
                                                    <p className="text-xs font-semibold">{member.active_schedule.nama_program}</p>
                                                    <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                                                        {member.active_schedule.kode_rule}
                                                    </span>
                                                </div>
                                                <div className="mt-1 flex items-center gap-2 justify-end">
                                                    <div className="h-1.5 w-24 overflow-hidden rounded-full bg-muted">
                                                        <div
                                                            className="h-full rounded-full bg-gradient-to-r from-violet-500 to-purple-600"
                                                            style={{ width: `${member.active_schedule.persentase}%` }}
                                                        />
                                                    </div>
                                                    <span className="text-[10px] text-muted-foreground">
                                                        {member.active_schedule.persentase}%
                                                    </span>
                                                </div>
                                            </div>
                                        ) : (
                                            <span className="rounded-xl bg-muted px-3 py-1 text-xs text-muted-foreground">
                                                Belum ada program
                                            </span>
                                        )}
                                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                                    </div>
                                </Link>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
