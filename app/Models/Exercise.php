<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Exercise extends Model
{
    protected $fillable = [
        'nama',
        'kategori',
        'otot_target',
        'tipe',
        'level_kesulitan',
        'instruksi',
        'gambar',
        'video_path',
        'video_path_side',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    public function scheduleDetails(): HasMany
    {
        return $this->hasMany(ScheduleDetail::class);
    }

    /**
     * URL gambar (jika ada).
     */
    public function getGambarUrlAttribute(): ?string
    {
        return $this->gambar ? asset('storage/' . $this->gambar) : null;
    }

    /**
     * URL video demonstrasi.
     * Mendukung dua lokasi:
     *   - storage/: disimpan via Upload (storage/app/public/...)  → asset('storage/path')
     *   - public/: disimpan langsung di public/ folder           → asset('path')
     */
    public function getVideoUrlAttribute(): ?string
    {
        if (!$this->video_path) return null;
        if (str_starts_with($this->video_path, 'exercises/')) {
            return asset($this->video_path);
        }
        return asset('storage/' . $this->video_path);
    }

    /**
     * URL video tampak samping.
     */
    public function getVideoUrlSideAttribute(): ?string
    {
        if (!$this->video_path_side) return null;
        if (str_starts_with($this->video_path_side, 'exercises/')) {
            return asset($this->video_path_side);
        }
        return asset('storage/' . $this->video_path_side);
    }

    /**
     * Label tipe yang ramah pengguna.
     */
    public function getTipeLabelAttribute(): string
    {
        return match($this->tipe) {
            'strength'    => 'Kekuatan',
            'cardio'      => 'Kardio',
            'flexibility' => 'Fleksibilitas',
            'hiit'        => 'HIIT',
            default       => $this->tipe,
        };
    }

    /**
     * Scope hanya exercise aktif.
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    /**
     * Scope berdasarkan level.
     */
    public function scopeByLevel($query, string $level)
    {
        return $query->where('level_kesulitan', $level);
    }

    /**
     * Scope berdasarkan kategori.
     */
    public function scopeByKategori($query, string $kategori)
    {
        return $query->where('kategori', $kategori);
    }
}
