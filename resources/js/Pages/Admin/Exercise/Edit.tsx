// resources/js/Pages/Admin/Exercise/Edit.tsx
import AppLayout from '@/layouts/app-layout';
import { Head, useForm } from '@inertiajs/react';
import { Dumbbell, Film, Loader2, Play, Save, Upload, X } from 'lucide-react';
import { useRef, useState } from 'react';

interface Exercise {
    id: number;
    nama: string;
    kategori: string;
    otot_target: string;
    tipe: string;
    level_kesulitan: string;
    instruksi: string | null;
    gambar_url: string | null;
    video_url: string | null;
    video_path: string | null;
    is_active: boolean;
}

interface Props {
    exercise: Exercise;
    categories: string[];
    breadcrumbs: { title: string; href: string }[];
}

export default function ExerciseEdit({ exercise, categories, breadcrumbs }: Props) {
    const { data, setData, post, processing, errors } = useForm<{
        _method: string; nama: string; kategori: string; otot_target: string;
        tipe: string; level_kesulitan: string; instruksi: string; is_active: boolean;
        gambar: File | null; video: File | null; remove_video: boolean;
    }>({
        _method: 'PUT',
        nama: exercise.nama,
        kategori: exercise.kategori,
        otot_target: exercise.otot_target,
        tipe: exercise.tipe,
        level_kesulitan: exercise.level_kesulitan,
        instruksi: exercise.instruksi ?? '',
        is_active: exercise.is_active,
        gambar: null,
        video: null,
        remove_video: false,
    });

    const [videoPreview, setVideoPreview] = useState<string | null>(null);
    const [gambarPreview, setGambarPreview] = useState<string | null>(null);
    const videoRef = useRef<HTMLInputElement>(null);
    const gambarRef = useRef<HTMLInputElement>(null);

    const handleVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] ?? null;
        setData('video', file);
        setData('remove_video', false);
        if (file) setVideoPreview(URL.createObjectURL(file));
        else setVideoPreview(null);
    };

    const handleGambarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] ?? null;
        setData('gambar', file);
        if (file) setGambarPreview(URL.createObjectURL(file));
        else setGambarPreview(null);
    };

    const handleRemoveVideo = () => {
        setData('remove_video', true);
        setData('video', null);
        setVideoPreview(null);
        if (videoRef.current) videoRef.current.value = '';
    };

    // video yang ditampilkan: preview baru > existing
    const currentVideoSrc = videoPreview ?? (data.remove_video ? null : exercise.video_url);
    const hasExistingVideo = !!exercise.video_url && !data.remove_video;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('admin.exercises.update', exercise.id), { forceFormData: true });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit ${exercise.nama}`} />
            <div className="flex flex-col gap-6 p-5">
                <div className="flex items-center gap-3 mb-6">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow">
                        <Dumbbell className="h-5 w-5 text-white" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold">Edit Exercise</h1>
                        <p className="text-xs text-muted-foreground">{exercise.nama}</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5" encType="multipart/form-data">
                    <div className="rounded-2xl border bg-card p-5 shadow-sm space-y-4">

                        <div>
                            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Nama Gerakan *</label>
                            <input type="text" value={data.nama} onChange={(e) => setData('nama', e.target.value)}
                                className="w-full rounded-xl border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500" />
                            {errors.nama && <p className="mt-1 text-xs text-destructive">{errors.nama}</p>}
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Kategori *</label>
                                <select value={data.kategori} onChange={(e) => setData('kategori', e.target.value)}
                                    className="w-full rounded-xl border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500">
                                    {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                                </select>
                                {errors.kategori && <p className="mt-1 text-xs text-destructive">{errors.kategori}</p>}
                            </div>
                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Tipe *</label>
                                <select value={data.tipe} onChange={(e) => setData('tipe', e.target.value)}
                                    className="w-full rounded-xl border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500">
                                    <option value="strength">Strength</option>
                                    <option value="cardio">Cardio</option>
                                    <option value="hiit">HIIT</option>
                                    <option value="flexibility">Flexibility</option>
                                </select>
                                {errors.tipe && <p className="mt-1 text-xs text-destructive">{errors.tipe}</p>}
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Otot Target *</label>
                                <input type="text" value={data.otot_target} onChange={(e) => setData('otot_target', e.target.value)}
                                    className="w-full rounded-xl border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500" />
                                {errors.otot_target && <p className="mt-1 text-xs text-destructive">{errors.otot_target}</p>}
                            </div>
                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Level *</label>
                                <select value={data.level_kesulitan} onChange={(e) => setData('level_kesulitan', e.target.value)}
                                    className="w-full rounded-xl border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500">
                                    <option value="pemula">Pemula</option>
                                    <option value="menengah">Menengah</option>
                                    <option value="mahir">Mahir</option>
                                </select>
                                {errors.level_kesulitan && <p className="mt-1 text-xs text-destructive">{errors.level_kesulitan}</p>}
                            </div>
                        </div>

                        <div>
                            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Instruksi Cara Melakukan</label>
                            <textarea value={data.instruksi} onChange={(e) => setData('instruksi', e.target.value)}
                                rows={4} className="w-full resize-none rounded-xl border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500" />
                        </div>

                        {/* Gambar */}
                        <div>
                            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Gambar Thumbnail</label>
                            <div onClick={() => gambarRef.current?.click()}
                                className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-muted-foreground/30 bg-muted/20 p-4 text-center transition-colors hover:border-blue-400 hover:bg-blue-50/30 dark:hover:bg-blue-950/20">
                                {gambarPreview ? (
                                    <img src={gambarPreview} alt="New Preview" className="max-h-36 rounded-lg object-contain" />
                                ) : exercise.gambar_url ? (
                                    <div className="space-y-2">
                                        <img src={exercise.gambar_url} alt="Current" className="max-h-32 rounded-lg object-contain" />
                                        <p className="text-[11px] text-muted-foreground">Klik untuk ganti gambar</p>
                                    </div>
                                ) : (
                                    <>
                                        <Upload className="mb-2 h-6 w-6 text-muted-foreground/50" />
                                        <p className="text-xs text-muted-foreground">Klik untuk upload gambar</p>
                                        <p className="text-[11px] text-muted-foreground/60">JPG, PNG, WebP · Maks 2MB</p>
                                    </>
                                )}
                            </div>
                            <input ref={gambarRef} type="file" accept="image/*" className="hidden" onChange={handleGambarChange} />
                            {errors.gambar && <p className="mt-1 text-xs text-destructive">{errors.gambar}</p>}
                        </div>

                        {/* Video */}
                        <div>
                            <label className="mb-1.5 flex items-center gap-2 text-xs font-medium text-muted-foreground">
                                Video Demonstrasi
                                {hasExistingVideo && !videoPreview && (
                                    <span className="flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                                        <Play className="h-2.5 w-2.5 fill-current" /> Video tersedia
                                    </span>
                                )}
                            </label>

                            {currentVideoSrc ? (
                                <div className="rounded-xl border border-blue-200 bg-blue-50/30 p-3 space-y-3 dark:border-blue-800 dark:bg-blue-950/20">
                                    <video src={currentVideoSrc} controls className="w-full rounded-lg max-h-48 object-contain bg-black" />
                                    <div className="flex gap-2">
                                        <button type="button" onClick={() => videoRef.current?.click()}
                                            className="flex items-center gap-1.5 rounded-lg bg-blue-100 px-3 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-200 dark:bg-blue-900/40 dark:text-blue-300">
                                            <Upload className="h-3 w-3" /> Ganti Video
                                        </button>
                                        <button type="button" onClick={handleRemoveVideo}
                                            className="flex items-center gap-1.5 rounded-lg bg-red-100 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-200 dark:bg-red-900/40 dark:text-red-300">
                                            <X className="h-3 w-3" /> Hapus Video
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div onClick={() => videoRef.current?.click()}
                                    className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-muted-foreground/30 bg-muted/20 p-6 text-center transition-colors hover:border-blue-400 hover:bg-blue-50/30 dark:hover:bg-blue-950/20">
                                    <Film className="mb-2 h-8 w-8 text-muted-foreground/40" />
                                    <p className="text-xs font-medium text-muted-foreground">Klik untuk upload video demonstrasi</p>
                                    <p className="text-[11px] text-muted-foreground/60">MP4, MOV, AVI, WebM · Maks 50MB</p>
                                </div>
                            )}
                            <input ref={videoRef} type="file" name="video" accept="video/*" className="hidden" onChange={handleVideoChange} />
                            {(errors as any).video && <p className="mt-1 text-xs text-destructive">{(errors as any).video}</p>}
                        </div>

                        <div className="flex items-center gap-3">
                            <input type="checkbox" id="ex_edit_active" checked={data.is_active}
                                onChange={(e) => setData('is_active', e.target.checked)}
                                className="h-4 w-4 rounded accent-blue-600" />
                            <label htmlFor="ex_edit_active" className="text-sm">Exercise aktif</label>
                        </div>
                    </div>

                    <button type="submit" disabled={processing}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 py-2.5 text-sm font-semibold text-white shadow-md hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50">
                        {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                        Simpan Perubahan
                    </button>
                </form>
            </div>
        </AppLayout>
    );
}
