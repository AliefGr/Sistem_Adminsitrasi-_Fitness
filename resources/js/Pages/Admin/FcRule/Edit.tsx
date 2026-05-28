// resources/js/Pages/Admin/FcRule/Edit.tsx
import AppLayout from '@/layouts/app-layout';
import { Head, useForm } from '@inertiajs/react';
import { Brain, Loader2, Save } from 'lucide-react';

interface FcRule {
    id: number;
    kode_rule: string;
    tujuan: string;
    level: string;
    hari_min: number;
    hari_max: number;
    nama_program: string;
    deskripsi: string;
    is_active: boolean;
}

interface Props {
    rule: FcRule;
    breadcrumbs: { title: string; href: string }[];
}

const TUJUAN_OPTIONS = [
    { value: 'turun_bb',       label: 'Turun Berat Badan' },
    { value: 'naik_otot',      label: 'Naik Otot' },
    { value: 'jaga_kebugaran', label: 'Jaga Kebugaran' },
];

const LEVEL_OPTIONS = [
    { value: 'pemula',   label: 'Pemula' },
    { value: 'menengah', label: 'Menengah' },
    { value: 'mahir',    label: 'Mahir' },
    { value: 'semua',    label: 'Semua Level' },
];

export default function FcRuleEdit({ rule, breadcrumbs }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        kode_rule:    rule.kode_rule,
        tujuan:       rule.tujuan,
        level:        rule.level,
        hari_min:     rule.hari_min,
        hari_max:     rule.hari_max,
        nama_program: rule.nama_program,
        deskripsi:    rule.deskripsi ?? '',
        is_active:    rule.is_active,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('admin.fc-rules.update', rule.id));
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit ${rule.kode_rule}`} />
            <div className="mx-auto max-w-2xl p-4 md:p-6">
                <div className="flex items-center gap-3 mb-6">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 shadow">
                        <Brain className="h-5 w-5 text-white" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold">Edit {rule.kode_rule}</h1>
                        <p className="text-xs text-muted-foreground">Perbarui rule Forward Chaining</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="rounded-2xl border bg-card p-5 shadow-sm space-y-4">
                        <div>
                            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Kode Rule *</label>
                            <input
                                type="text"
                                value={data.kode_rule}
                                onChange={(e) => setData('kode_rule', e.target.value.toUpperCase())}
                                maxLength={10}
                                className="w-full rounded-xl border bg-background px-3 py-2.5 text-sm font-mono outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500"
                            />
                            {errors.kode_rule && <p className="mt-1 text-xs text-destructive">{errors.kode_rule}</p>}
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Tujuan *</label>
                                <select
                                    value={data.tujuan}
                                    onChange={(e) => setData('tujuan', e.target.value)}
                                    className="w-full rounded-xl border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500"
                                >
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
                                    {LEVEL_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                                </select>
                                {errors.level && <p className="mt-1 text-xs text-destructive">{errors.level}</p>}
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Hari Min *</label>
                                <input type="number" min={1} max={7} value={data.hari_min}
                                    onChange={(e) => setData('hari_min', Number(e.target.value))}
                                    className="w-full rounded-xl border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500" />
                                {errors.hari_min && <p className="mt-1 text-xs text-destructive">{errors.hari_min}</p>}
                            </div>
                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Hari Max *</label>
                                <input type="number" min={1} max={7} value={data.hari_max}
                                    onChange={(e) => setData('hari_max', Number(e.target.value))}
                                    className="w-full rounded-xl border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500" />
                                {errors.hari_max && <p className="mt-1 text-xs text-destructive">{errors.hari_max}</p>}
                            </div>
                        </div>

                        <div>
                            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Nama Program *</label>
                            <input type="text" value={data.nama_program}
                                onChange={(e) => setData('nama_program', e.target.value)}
                                className="w-full rounded-xl border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500" />
                            {errors.nama_program && <p className="mt-1 text-xs text-destructive">{errors.nama_program}</p>}
                        </div>

                        <div>
                            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Deskripsi</label>
                            <textarea value={data.deskripsi} onChange={(e) => setData('deskripsi', e.target.value)}
                                rows={3} className="w-full resize-none rounded-xl border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500" />
                        </div>

                        <div className="flex items-center gap-3">
                            <input type="checkbox" id="is_active_edit" checked={data.is_active}
                                onChange={(e) => setData('is_active', e.target.checked)}
                                className="h-4 w-4 rounded accent-violet-600" />
                            <label htmlFor="is_active_edit" className="text-sm">Rule aktif</label>
                        </div>
                    </div>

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

                    <button type="submit" disabled={processing}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 py-2.5 text-sm font-semibold text-white shadow-md hover:from-violet-700 hover:to-purple-700 disabled:opacity-50">
                        {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                        Simpan Perubahan
                    </button>
                </form>
            </div>
        </AppLayout>
    );
}
