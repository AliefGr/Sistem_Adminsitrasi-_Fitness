// resources/js/Pages/Admin/FcRule/Index.tsx
import AppLayout from '@/layouts/app-layout';
import { Head, Link, router } from '@inertiajs/react';
import {
    Brain,
    CheckCircle2,
    Edit,
    PlusCircle,
    Trash2,
    XCircle,
    Zap,
} from 'lucide-react';
import { useState } from 'react';

interface FcRule {
    id: number;
    kode_rule: string;
    tujuan: string;
    tujuan_label: string;
    level: string;
    level_label: string;
    hari_min: number;
    hari_max: number;
    hari_range: string;
    nama_program: string;
    deskripsi: string;
    is_active: boolean;
}

interface Props {
    rules: FcRule[];
    breadcrumbs: { title: string; href: string }[];
}

const TUJUAN_COLOR: Record<string, string> = {
    turun_bb:       'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300',
    naik_otot:      'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
    jaga_kebugaran: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
};

const LEVEL_COLOR: Record<string, string> = {
    pemula:   'bg-green-100 text-green-700',
    menengah: 'bg-blue-100 text-blue-700',
    mahir:    'bg-purple-100 text-purple-700',
    semua:    'bg-gray-100 text-gray-700',
};

export default function FcRuleIndex({ rules, breadcrumbs }: Props) {
    const [confirmDelete, setConfirmDelete] = useState<number | null>(null);

    const handleDelete = (id: number) => {
        router.delete(route('admin.fc-rules.destroy', id), {
            onSuccess: () => setConfirmDelete(null),
        });
    };

    const activeCount  = rules.filter((r) => r.is_active).length;
    const inactiveCount = rules.filter((r) => !r.is_active).length;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="FC Rules – Forward Chaining" />

            <div className="flex flex-col gap-5 p-4 md:p-6">
                {/* Header */}
                <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 shadow">
                            <Brain className="h-5 w-5 text-white" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold">FC Rules</h1>
                            <p className="text-xs text-muted-foreground">
                                {rules.length} rules · {activeCount} aktif · {inactiveCount} nonaktif
                            </p>
                        </div>
                    </div>
                    <Link
                        href={route('admin.fc-rules.create')}
                        className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-violet-700 transition-colors"
                    >
                        <PlusCircle className="h-4 w-4" />
                        Tambah Rule
                    </Link>
                </div>

                {/* Rules Grid */}
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {rules.map((rule) => (
                        <div
                            key={rule.id}
                            className={`relative overflow-hidden rounded-2xl border bg-card p-4 shadow-sm transition-all duration-150 hover:shadow-md ${
                                !rule.is_active ? 'opacity-60' : ''
                            }`}
                        >
                            {/* Top accent */}
                            <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-violet-500 to-purple-500" />

                            {/* Kode & Status */}
                            <div className="flex items-center justify-between mb-3">
                                <span className="rounded-lg bg-violet-100 px-2.5 py-1 font-mono text-xs font-bold text-violet-700 dark:bg-violet-900/50 dark:text-violet-300">
                                    {rule.kode_rule}
                                </span>
                                {rule.is_active ? (
                                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                                ) : (
                                    <XCircle className="h-4 w-4 text-muted-foreground" />
                                )}
                            </div>

                            {/* Nama Program */}
                            <p className="text-sm font-semibold leading-tight">{rule.nama_program}</p>

                            {/* Badges */}
                            <div className="mt-2 flex flex-wrap gap-1.5">
                                <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${TUJUAN_COLOR[rule.tujuan]}`}>
                                    {rule.tujuan_label}
                                </span>
                                <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${LEVEL_COLOR[rule.level]}`}>
                                    {rule.level_label}
                                </span>
                                <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                                    {rule.hari_range}/minggu
                                </span>
                            </div>

                            {/* Deskripsi */}
                            <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">{rule.deskripsi}</p>

                            {/* Kondisi IF-THEN */}
                            <div className="mt-3 rounded-lg bg-muted/60 p-2 text-[10px] leading-relaxed font-mono">
                                <span className="text-violet-600 font-bold">IF</span> tujuan = {rule.tujuan}{' '}
                                <span className="text-violet-600 font-bold">AND</span> level = {rule.level}{' '}
                                <span className="text-violet-600 font-bold">AND</span> hari ∈ [{rule.hari_min}–{rule.hari_max}]<br />
                                <span className="text-emerald-600 font-bold">THEN</span> program = "{rule.nama_program}"
                            </div>

                            {/* Actions */}
                            <div className="mt-3 flex justify-end gap-2">
                                <Link
                                    href={route('admin.fc-rules.edit', rule.id)}
                                    className="flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs text-muted-foreground hover:text-foreground hover:border-violet-300 transition-colors"
                                >
                                    <Edit className="h-3 w-3" />
                                    Edit
                                </Link>
                                {confirmDelete === rule.id ? (
                                    <div className="flex gap-1">
                                        <button
                                            onClick={() => handleDelete(rule.id)}
                                            className="rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                                        >
                                            Hapus
                                        </button>
                                        <button
                                            onClick={() => setConfirmDelete(null)}
                                            className="rounded-lg border px-2.5 py-1.5 text-xs"
                                        >
                                            Batal
                                        </button>
                                    </div>
                                ) : (
                                    <button
                                        onClick={() => setConfirmDelete(rule.id)}
                                        className="flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs text-red-600 hover:bg-red-50 transition-colors"
                                    >
                                        <Trash2 className="h-3 w-3" />
                                        Hapus
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </AppLayout>
    );
}
