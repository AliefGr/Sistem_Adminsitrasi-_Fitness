// resources/js/Pages/Admin/FcRule/Create.tsx
import AppLayout from '@/layouts/app-layout';
import { Head, useForm } from '@inertiajs/react';
import { Brain, Loader2, Save } from 'lucide-react';

interface Props {
    breadcrumbs: { title: string; href: string }[];
}

const TUJUAN_OPTIONS = [
    { value: 'turun_bb', label: 'Turun Berat Badan' },
    { value: 'naik_otot', label: 'Naik Otot' },
    { value: 'jaga_kebugaran', label: 'Jaga Kebugaran' },
];

const LEVEL_OPTIONS = [
    { value: 'pemula', label: 'Pemula' },
    { value: 'menengah', label: 'Menengah' },
    { value: 'mahir', label: 'Mahir' },
    { value: 'semua', label: 'Semua Level' },
];

export default function FcRuleCreate({ breadcrumbs }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        kode_rule: '',
        tujuan: '',
        level: '',
        hari_min: 2,
        hari_max: 3,
        nama_program: '',
        deskripsi: '',
        is_active: true,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('admin.fc-rules.store'));
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Tambah FC Rule" />
            <div className="flex flex-col gap-6 p-5">
                <div className="flex items-center gap-3 mb-6">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 shadow">
                        <Brain className="h-5 w-5 text-white" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold">Tambah FC Rule</h1>
                        <p className="text-xs text-muted-foreground">Buat rule baru untuk Forward Chaining inference</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="rounded-2xl border bg-card p-5 shadow-sm space-y-4">
                        {/* Kode Rule */}
                        <div>
                            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Kode Rule *</label>
                            <input
                                type="text"
                                value={data.kode_rule}
                                onChange={(e) => setData('kode_rule', e.target.value.toUpperCase())}
                                placeholder="R23"
                                maxLength={10}
                                className="w-full rounded-xl border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 font-mono"
                            />
                            {errors.kode_rule && <p className="mt-1 text-xs text-destructive">{errors.kode_rule}</p>}
                        </div>

                        {/* Tujuan & Level */}
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Tujuan *</label>
                                <select
                                    value={data.tujuan}
                                    onChange={(e) => setData('tujuan', e.target.value)}
                                    className="w-full rounded-xl border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500"
                                >
                                    <option value="">Pilih tujuan</option>
                                    {TUJUAN_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                                </select>
                                {errors.tujuan && <p className="mt-1 text-xs text-destructive">{errors.tujuan}</p>}
                            </div>
                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Level *</label>
                                <select
                                    value={data.level}
                                    onChange={(e) => setData('level', e.target.value)}
                                    className="w-full rounded-xl border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500"
                                >
                                    <option value="">Pilih level</option>
                                    {LEVEL_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                                </select>
                                {errors.level && <p className="mt-1 text-xs text-destructive">{errors.level}</p>}
                            </div>
                        </div>

                        {/* Hari */}
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Hari Min *</label>
                                <input
                                    type="number"
                                    min={1} max={7}
                                    value={data.hari_min}
                                    onChange={(e) => setData('hari_min', Number(e.target.value))}
                                    className="w-full rounded-xl border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500"
                                />
                                {errors.hari_min && <p className="mt-1 text-xs text-destructive">{errors.hari_min}</p>}
                            </div>
                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Hari Max *</label>
                                <input
                                    type="number"
                                    min={1} max={7}
                                    value={data.hari_max}
                                    onChange={(e) => setData('hari_max', Number(e.target.value))}
                                    className="w-full rounded-xl border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500"
                                />
                                {errors.hari_max && <p className="mt-1 text-xs text-destructive">{errors.hari_max}</p>}
                            </div>
                        </div>

                        {/* Nama Program */}
                        <div>
                            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Nama Program *</label>
                            <input
                                type="text"
                                value={data.nama_program}
                                onChange={(e) => setData('nama_program', e.target.value)}
                                placeholder="Full Body Cardio"
                                className="w-full rounded-xl border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500"
                            />
                            {errors.nama_program && <p className="mt-1 text-xs text-destructive">{errors.nama_program}</p>}
                        </div>

                        {/* Deskripsi */}
                        <div>
                            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Deskripsi</label>
                            <textarea
                                value={data.deskripsi}
                                onChange={(e) => setData('deskripsi', e.target.value)}
                                rows={3}
                                placeholder="Deskripsi program latihan..."
                                className="w-full resize-none rounded-xl border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500"
                            />
                        </div>

                        {/* Is Active */}
                        <div className="flex items-center gap-3">
                            <input
                                type="checkbox"
                                id="is_active"
                                checked={data.is_active}
                                onChange={(e) => setData('is_active', e.target.checked)}
                                className="h-4 w-4 rounded accent-violet-600"
                            />
                            <label htmlFor="is_active" className="text-sm">Rule aktif</label>
                        </div>
                    </div>

                    {/* Preview IF-THEN */}
                    {data.tujuan && data.level && data.nama_program && (
                        <div className="rounded-2xl border border-violet-200 bg-violet-50/50 p-4 text-xs font-mono dark:border-violet-800 dark:bg-violet-950/20">
                            <p className="text-[10px] font-semibold uppercase tracking-widest text-violet-600 mb-2">Preview Rule</p>
                            <p>
                                <span className="text-violet-600 font-bold">IF</span> tujuan = {data.tujuan}{' '}
                                <span className="text-violet-600 font-bold">AND</span> level = {data.level}{' '}
                                <span className="text-violet-600 font-bold">AND</span> hari ∈ [{data.hari_min}–{data.hari_max}]
                            </p>
                            <p className="mt-1">
                                <span className="text-emerald-600 font-bold">THEN</span> program = "{data.nama_program}"
                            </p>
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={processing}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 py-2.5 text-sm font-semibold text-white shadow-md hover:from-violet-700 hover:to-purple-700 disabled:opacity-50"
                    >
                        {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                        Simpan Rule
                    </button>
                </form>
            </div>
        </AppLayout>
    );
}
