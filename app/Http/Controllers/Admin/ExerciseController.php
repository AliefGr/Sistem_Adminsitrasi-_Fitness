<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Exercise;
use App\Services\ActivityLogger;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ExerciseController extends Controller
{
    public function index(Request $request)
    {
        $query = Exercise::query();

        if ($request->filled('kategori')) {
            $query->where('kategori', $request->kategori);
        }
        if ($request->filled('tipe')) {
            $query->where('tipe', $request->tipe);
        }
        if ($request->filled('level')) {
            $query->where('level_kesulitan', $request->level);
        }

        $exercises = $query->orderBy('kategori')->orderBy('nama')->paginate(20)->withQueryString();

        return Inertia::render('Admin/Exercise/Index', [
            'exercises'   => $exercises,
            'filters'     => $request->only(['kategori', 'tipe', 'level']),
            'categories'  => ['Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core', 'Cardio'],
            'breadcrumbs' => [
                ['title' => 'Dashboard', 'href' => '/dashboard'],
                ['title' => 'Data Latihan', 'href' => '/admin/exercises'],
            ],
        ]);
    }

    public function create()
    {
        return Inertia::render('Admin/Exercise/Create', [
            'categories'  => ['Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core', 'Cardio'],
            'breadcrumbs' => [
                ['title' => 'Dashboard', 'href' => '/dashboard'],
                ['title' => 'Data Latihan', 'href' => '/admin/exercises'],
                ['title' => 'Tambah Exercise', 'href' => '/admin/exercises/create'],
            ],
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'nama'            => ['required', 'string', 'max:255'],
            'kategori'        => ['required', 'string', 'in:Chest,Back,Legs,Shoulders,Arms,Core,Cardio'],
            'otot_target'     => ['required', 'string', 'max:255'],
            'tipe'            => ['required', 'in:strength,cardio,flexibility,hiit'],
            'level_kesulitan' => ['required', 'in:pemula,menengah,mahir'],
            'instruksi'       => ['nullable', 'string'],
            'gambar'          => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'video'           => ['nullable', 'mimes:mp4,mov,avi,webm', 'max:51200'], // max 50MB
            'is_active'       => ['boolean'],
        ]);

        if ($request->hasFile('gambar')) {
            $data['gambar'] = $request->file('gambar')->store('exercises', 'public');
        }

        if ($request->hasFile('video')) {
            $data['video_path'] = $request->file('video')->store('exercises/videos', 'public');
        }

        unset($data['video']); // key 'video' bukan nama kolom

        $exercise = Exercise::create($data);

        ActivityLogger::log('create', 'workout', "Menambahkan exercise: {$exercise->nama}", $exercise);

        return redirect()->route('admin.exercises.index')
            ->with('success', "Exercise \"{$exercise->nama}\" berhasil ditambahkan.");
    }

    public function edit(Exercise $exercise)
    {
        return Inertia::render('Admin/Exercise/Edit', [
            'exercise'    => array_merge($exercise->toArray(), [
                'gambar_url'      => $exercise->gambar_url,
                'video_url'       => $exercise->video_url,
                'video_url_side'  => $exercise->video_url_side,
            ]),
            'categories'  => ['Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core', 'Cardio'],
            'breadcrumbs' => [
                ['title' => 'Dashboard',      'href' => '/dashboard'],
                ['title' => 'Data Latihan',   'href' => '/admin/exercises'],
                ['title' => "Edit {$exercise->nama}", 'href' => "/admin/exercises/{$exercise->id}/edit"],
            ],
        ]);
    }

    public function update(Request $request, Exercise $exercise)
    {
        $data = $request->validate([
            'nama'            => ['required', 'string', 'max:255'],
            'kategori'        => ['required', 'string', 'in:Chest,Back,Legs,Shoulders,Arms,Core,Cardio'],
            'otot_target'     => ['required', 'string', 'max:255'],
            'tipe'            => ['required', 'in:strength,cardio,flexibility,hiit'],
            'level_kesulitan' => ['required', 'in:pemula,menengah,mahir'],
            'instruksi'       => ['nullable', 'string'],
            'gambar'          => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'video'           => ['nullable', 'mimes:mp4,mov,avi,webm', 'max:51200'], // max 50MB
            'remove_video'    => ['nullable', 'boolean'],
            'is_active'       => ['boolean'],
        ]);

        if ($request->hasFile('gambar')) {
            $data['gambar'] = $request->file('gambar')->store('exercises', 'public');
        } else {
            unset($data['gambar']);
        }

        if ($request->hasFile('video')) {
            // Hapus video lama jika ada
            if ($exercise->video_path) {
                \Storage::disk('public')->delete($exercise->video_path);
            }
            $data['video_path'] = $request->file('video')->store('exercises/videos', 'public');
        } elseif ($request->boolean('remove_video')) {
            // Admin minta hapus video tanpa ganti baru
            if ($exercise->video_path) {
                \Storage::disk('public')->delete($exercise->video_path);
            }
            $data['video_path'] = null;
        }

        unset($data['video'], $data['remove_video']);

        $exercise->update($data);

        ActivityLogger::log('update', 'workout', "Update exercise: {$exercise->nama}", $exercise);

        return redirect()->route('admin.exercises.index')
            ->with('success', "Exercise \"{$exercise->nama}\" berhasil diperbarui.");
    }

    public function destroy(Exercise $exercise)
    {
        ActivityLogger::log('delete', 'workout', "Hapus exercise: {$exercise->nama}", $exercise);
        $exercise->delete();

        return redirect()->route('admin.exercises.index')
            ->with('success', "Exercise \"{$exercise->nama}\" berhasil dihapus.");
    }
}
