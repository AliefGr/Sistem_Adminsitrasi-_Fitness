// resources/js/Pages/Admin/Exercise/Index.tsx
import AppLayout from '@/layouts/app-layout';
import { Head, Link, router } from '@inertiajs/react';
import { Dumbbell, Edit, Filter, PlusCircle, Search, Trash2 } from 'lucide-react';
import { useState } from 'react';

interface Exercise {
    id: number;
    nama: string;
    kategori: string;
    otot_target: string;
    tipe: string;
    level_kesulitan: string;
    instruksi: string | null;
    is_active: boolean;
}

interface PaginatedData {
    data: Exercise[];
    total: number;
    current_page: number;
    last_page: number;
    links: { url: string | null; label: string; active: boolean }[];
}

interface Props {
    exercises: PaginatedData;
    filters: { kategori?: string; tipe?: string; level?: string };
    categories: string[];
    breadcrumbs: { title: string; href: string }[];
}

const TIPE_BADGE: Record<string, string> = {
    strength: 'bg-blue-100 text-blue-700',
    cardio: 'bg-orange-100 text-orange-700',
    hiit: 'bg-red-100 text-red-700',
    flexibility: 'bg-emerald-100 text-emerald-700',
};
const LEVEL_BADGE: Record<string, string> = {
    pemula: 'bg-green-100 text-green-700',
    menengah: 'bg-yellow-100 text-yellow-700',
    mahir: 'bg-purple-100 text-purple-700',
};

export default function ExerciseIndex({ exercises, filters, categories, breadcrumbs }: Props) {
    const [confirmDelete, setConfirmDelete] = useState<number | null>(null);
    const [search, setSearch] = useState('');
    const [filterKat, setFilterKat] = useState(filters.kategori ?? '');
    const [filterTipe, setFilterTipe] = useState(filters.tipe ?? '');
    const [filterLevel, setFilterLevel] = useState(filters.level ?? '');

    const applyFilters = () => {
        router.get(route('admin.exercises.index'), {
            kategori: filterKat || undefined,
            tipe: filterTipe || undefined,
            level: filterLevel || undefined,
        }, { preserveState: true });
    };

    const handleDelete = (id: number) => {
        router.delete(route('admin.exercises.destroy', id), {
            onSuccess: () => setConfirmDelete(null),
        });
    };

    const filtered = exercises.data.filter((e) =>
        e.nama.toLowerCase().includes(search.toLowerCase()) ||
        e.kategori.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Data Latihan (Exercises)" />
            <div className="flex flex-col gap-6 p-5">
                {/* Header */}
                <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow">
                            <Dumbbell className="h-5 w-5 text-white" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold">Data Latihan</h1>
                            <p className="text-xs text-muted-foreground">{exercises.total} gerakan terdaftar</p>
                        </div>
                    </div>
                    <Link
                        href={route('admin.exercises.create')}
                        className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-blue-700 transition-colors"
                    >
                        <PlusCircle className="h-4 w-4" />
                        Tambah Exercise
                    </Link>
                </div>

                {/* Filters */}
                <div className="flex flex-wrap gap-3 rounded-2xl border bg-card p-4 shadow-sm">
                    <div className="relative flex-1 min-w-48">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <input
                            type="text"
                            placeholder="Cari nama latihan..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full rounded-xl border bg-background py-2 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                        />
                    </div>
                    <select value={filterKat} onChange={(e) => setFilterKat(e.target.value)}
                        className="rounded-xl border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500/30">
                        <option value="">Semua Kategori</option>
                        {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <select value={filterTipe} onChange={(e) => setFilterTipe(e.target.value)}
                        className="rounded-xl border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500/30">
                        <option value="">Semua Tipe</option>
                        <option value="strength">Strength</option>
                        <option value="cardio">Cardio</option>
                        <option value="hiit">HIIT</option>
                        <option value="flexibility">Flexibility</option>
                    </select>
                    <select value={filterLevel} onChange={(e) => setFilterLevel(e.target.value)}
                        className="rounded-xl border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500/30">
                        <option value="">Semua Level</option>
                        <option value="pemula">Pemula</option>
                        <option value="menengah">Menengah</option>
                        <option value="mahir">Mahir</option>
                    </select>
                    <button onClick={applyFilters}
                        className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition-colors">
                        <Filter className="h-4 w-4" />
                        Filter
                    </button>
                </div>

                {/* Table */}
                <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
                    <div className="divide-y divide-border/50">
                        {filtered.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-12 text-center">
                                <Dumbbell className="h-8 w-8 text-muted-foreground/20 mb-2" />
                                <p className="text-sm text-muted-foreground">Tidak ada exercise ditemukan.</p>
                            </div>
                        ) : (
                            filtered.map((exercise) => (
                                <div key={exercise.id} className="flex items-center justify-between px-5 py-4 hover:bg-muted/30 transition-colors">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                            <p className="text-sm font-semibold">{exercise.nama}</p>
                                            <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${TIPE_BADGE[exercise.tipe]}`}>
                                                {exercise.tipe}
                                            </span>
                                            <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${LEVEL_BADGE[exercise.level_kesulitan]}`}>
                                                {exercise.level_kesulitan}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-3 mt-0.5">
                                            <span className="text-xs font-medium text-blue-600">{exercise.kategori}</span>
                                            <span className="text-xs text-muted-foreground">{exercise.otot_target}</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 ml-4 shrink-0">
                                        <Link href={route('admin.exercises.edit', exercise.id)}
                                            className="flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs text-muted-foreground hover:text-foreground hover:border-blue-300 transition-colors">
                                            <Edit className="h-3 w-3" />
                                            Edit
                                        </Link>
                                        {confirmDelete === exercise.id ? (
                                            <div className="flex gap-1">
                                                <button onClick={() => handleDelete(exercise.id)}
                                                    className="rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700">
                                                    Hapus
                                                </button>
                                                <button onClick={() => setConfirmDelete(null)}
                                                    className="rounded-lg border px-2.5 py-1.5 text-xs">
                                                    Batal
                                                </button>
                                            </div>
                                        ) : (
                                            <button onClick={() => setConfirmDelete(exercise.id)}
                                                className="flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs text-red-600 hover:bg-red-50 transition-colors">
                                                <Trash2 className="h-3 w-3" />
                                                Hapus
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
