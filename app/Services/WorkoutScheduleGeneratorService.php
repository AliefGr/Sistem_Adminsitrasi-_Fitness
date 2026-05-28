<?php

namespace App\Services;

use App\Models\Exercise;
use App\Models\FcRule;
use App\Models\Member;
use App\Models\ScheduleDetail;
use App\Models\WorkoutSchedule;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class WorkoutScheduleGeneratorService
{
    /**
     * Urutan hari latihan dalam seminggu.
     */
    private const HARI_ORDER = [
        'senin', 'selasa', 'rabu', 'kamis', 'jumat', 'sabtu', 'minggu',
    ];

    /**
     * Peta kategori exercises berdasarkan tipe program.
     * Menentukan latihan apa yang cocok untuk setiap program.
     */
    private const PROGRAM_KATEGORI_MAP = [
        // Turun BB: utamakan Cardio + Full Body
        'turun_bb' => [
            'cardio_hari'     => ['Cardio'],
            'strength_hari'   => ['Chest', 'Back', 'Legs', 'Core'],
            'push_hari'       => ['Chest', 'Shoulders', 'Arms'],
            'pull_hari'       => ['Back', 'Arms'],
            'legs_hari'       => ['Legs', 'Core'],
            'upper_hari'      => ['Chest', 'Back', 'Shoulders', 'Arms'],
            'lower_hari'      => ['Legs', 'Core'],
            'full_body_hari'  => ['Chest', 'Back', 'Legs', 'Shoulders', 'Core'],
        ],
        // Naik Otot: utamakan Strength
        'naik_otot' => [
            'push_hari'      => ['Chest', 'Shoulders', 'Arms'],
            'pull_hari'      => ['Back', 'Arms'],
            'legs_hari'      => ['Legs', 'Core'],
            'upper_hari'     => ['Chest', 'Back', 'Shoulders', 'Arms'],
            'lower_hari'     => ['Legs', 'Core'],
            'chest_hari'     => ['Chest'],
            'back_hari'      => ['Back'],
            'shoulder_hari'  => ['Shoulders'],
            'arms_hari'      => ['Arms'],
            'legs_only_hari' => ['Legs'],
            'full_body_hari' => ['Chest', 'Back', 'Legs', 'Shoulders', 'Core'],
        ],
        // Jaga Kebugaran: seimbang
        'jaga_kebugaran' => [
            'push_hari'      => ['Chest', 'Shoulders', 'Arms'],
            'pull_hari'      => ['Back', 'Arms'],
            'cardio_hari'    => ['Cardio'],
            'core_hari'      => ['Core'],
            'upper_hari'     => ['Chest', 'Back', 'Shoulders'],
            'lower_hari'     => ['Legs', 'Core'],
            'full_body_hari' => ['Chest', 'Back', 'Legs', 'Shoulders', 'Core'],
            'flexibility_hari' => ['Core', 'Legs'],
        ],
    ];

    /**
     * Buat WorkoutSchedule baru untuk member berdasarkan FcRule yang cocok.
     *
     * @param Member  $member
     * @param FcRule  $rule
     * @param int     $hariTersedia jumlah hari per minggu (2–5)
     * @return WorkoutSchedule
     */
    public function generate(Member $member, FcRule $rule, int $hariTersedia): WorkoutSchedule
    {
        return DB::transaction(function () use ($member, $rule, $hariTersedia) {

            // 1. Batalkan semua jadwal aktif sebelumnya
            WorkoutSchedule::where('member_id', $member->id)
                ->where('status', 'aktif')
                ->update(['status' => 'dibatalkan']);

            // 2. Buat jadwal baru
            $schedule = WorkoutSchedule::create([
                'member_id'       => $member->id,
                'fc_rule_id'      => $rule->id,
                'nama_program'    => $rule->nama_program,
                'tanggal_mulai'   => Carbon::today(),
                'tanggal_selesai' => null,
                'status'          => 'aktif',
            ]);

            // 3. Tentukan hari-hari latihan
            $selectedHari = $this->selectHari($hariTersedia);

            // 4. Assign exercises per hari berdasarkan program
            $exercisesByHari = $this->assignExercisesToHari(
                $rule->tujuan,
                $rule->level === 'semua' ? 'pemula' : $rule->level,
                $rule->nama_program,
                $selectedHari
            );

            // 5. Buat schedule_details
            foreach ($exercisesByHari as $hari => $exercises) {
                foreach ($exercises as $urutan => $exerciseData) {
                    ScheduleDetail::create([
                        'workout_schedule_id' => $schedule->id,
                        'exercise_id'         => $exerciseData['exercise_id'],
                        'hari'                => $hari,
                        'urutan'              => $urutan + 1,
                        'jumlah_set'          => $exerciseData['set'],
                        'jumlah_rep'          => $exerciseData['rep'],
                        'durasi_detik'        => $exerciseData['durasi'] ?? null,
                        'istirahat_detik'     => $exerciseData['istirahat'],
                    ]);
                }
            }

            return $schedule->load(['scheduleDetails.exercise', 'fcRule']);
        });
    }

    /**
     * Pilih hari-hari latihan dari urutan standar (senin-jumat-sabtu diutamakan).
     *
     * @param int $jumlah
     * @return array
     */
    private function selectHari(int $jumlah): array
    {
        // Prioritas: senin, rabu, jumat, selasa, kamis, sabtu, minggu
        $prioritas = ['senin', 'rabu', 'jumat', 'selasa', 'kamis', 'sabtu', 'minggu'];
        return array_slice($prioritas, 0, min($jumlah, count($prioritas)));
    }

    /**
     * Assign exercises ke setiap hari berdasarkan nama program.
     *
     * @param string $tujuan
     * @param string $level
     * @param string $namaProgram
     * @param array  $hariList
     * @return array  ['senin' => [...exercises], 'rabu' => [...]]
     */
    private function assignExercisesToHari(
        string $tujuan,
        string $level,
        string $namaProgram,
        array $hariList
    ): array {
        $result   = [];
        $jumlah   = count($hariList);
        $pattern  = $this->determineSplitPattern($namaProgram, $jumlah);

        // Load exercises yang tersedia berdasarkan level
        $allExercises = Exercise::active()
            ->where('level_kesulitan', $level)
            ->orWhere('level_kesulitan', 'pemula') // selalu sertakan pemula sebagai fallback
            ->get()
            ->groupBy('kategori');

        foreach ($hariList as $index => $hari) {
            $kategoriHari = $pattern[$index] ?? ['Chest', 'Back', 'Core'];
            // Seed berbeda per hari agar exercises bervariasi
            $exercises    = $this->getExercisesForKategori($allExercises, $kategoriHari, $tujuan, $level, $index);
            $result[$hari] = $exercises;
        }

        return $result;
    }

    /**
     * Tentukan pola split berdasarkan nama program dan jumlah hari.
     * Mengembalikan array kategori per slot hari.
     */
    private function determineSplitPattern(string $namaProgram, int $jumlah): array
    {
        $nama = strtolower($namaProgram);

        // Pattern Push-Pull-Legs
        if (str_contains($nama, 'push pull legs') || str_contains($nama, 'ppl')) {
            $base = [
                ['Chest', 'Shoulders', 'Arms'],  // Push
                ['Back', 'Arms'],                  // Pull
                ['Legs', 'Core'],                  // Legs
            ];
            return array_slice(array_merge($base, $base), 0, $jumlah);
        }

        // Pattern Upper-Lower
        if (str_contains($nama, 'upper lower') || str_contains($nama, 'upper-lower')) {
            $base = [
                ['Chest', 'Back', 'Shoulders', 'Arms'], // Upper
                ['Legs', 'Core'],                        // Lower
            ];
            return array_slice(array_merge($base, $base, $base), 0, $jumlah);
        }

        // Pattern Push-Pull
        if (str_contains($nama, 'push pull') && !str_contains($nama, 'legs')) {
            $base = [
                ['Chest', 'Shoulders', 'Arms'], // Push
                ['Back', 'Arms'],               // Pull
            ];
            return array_slice(array_merge($base, $base), 0, $jumlah);
        }

        // Pattern Bro Split (5 hari)
        if (str_contains($nama, 'bro split')) {
            return [
                ['Chest'],
                ['Back'],
                ['Legs'],
                ['Shoulders'],
                ['Arms', 'Core'],
            ];
        }

        // Default: Full Body untuk semua hari
        $fullBody = ['Chest', 'Back', 'Legs', 'Shoulders', 'Core'];
        return array_fill(0, $jumlah, $fullBody);
    }

    /**
     * Ambil daftar exercises dari kategori yang sudah ditentukan.
     * Jumlah exercises per hari: 4–6 gerakan.
     *
     * @param  int $dayIndex  Indeks hari (0,1,2...) — digunakan untuk offset agar tiap hari bervariasi
     */
    private function getExercisesForKategori(
        $allExercises,
        array $kategoriList,
        string $tujuan,
        string $level,
        int $dayIndex = 0
    ): array {
        $result        = [];
        $isCardioFocus = $tujuan === 'turun_bb';

        // Ambil 1-2 gerakan per kategori, dengan offset berbasis dayIndex untuk variasi antar hari
        foreach ($kategoriList as $kat) {
            $pool = $allExercises->get($kat, collect());
            if ($pool->isEmpty()) continue;

            // Offset bergantian: hari 0 ambil index 0-1, hari 1 ambil index 1-2, dst.
            $poolSize = $pool->count();
            $offset   = ($dayIndex * 2) % max($poolSize, 1);
            $picked   = $pool->slice($offset, 2);

            // Jika slice kurang dari 2, ambil dari awal (wrap around)
            if ($picked->count() < 2 && $poolSize > 1) {
                $picked = $pool->take(2);
            }

            foreach ($picked as $exercise) {
                $isCardio = in_array($exercise->tipe, ['cardio', 'hiit']);

                if ($isCardio) {
                    $result[] = [
                        'exercise_id' => $exercise->id,
                        'set'         => 1,
                        'rep'         => null,
                        'durasi'      => match($level) {
                            'mahir'    => 480, // 8 menit
                            'menengah' => 360, // 6 menit
                            default    => 300, // 5 menit
                        },
                        'istirahat'   => 60,
                    ];
                } else {
                    $sets = match($level) {
                        'mahir'    => 4,
                        'menengah' => 3,
                        default    => 3,
                    };
                    $reps = match($level) {
                        'mahir'    => 8,
                        'menengah' => 10,
                        default    => 12,
                    };
                    $istirahat = match($level) {
                        'mahir'    => 90,
                        'menengah' => 75,
                        default    => 60,
                    };

                    $result[] = [
                        'exercise_id' => $exercise->id,
                        'set'         => $sets,
                        'rep'         => $reps,
                        'durasi'      => null,
                        'istirahat'   => $istirahat,
                    ];
                }

                // Batasi max 6 exercise per hari
                if (count($result) >= 6) break 2;
            }
        }

        // Jika program turun_bb, tambahkan 1 cardio di akhir jika belum ada
        if ($isCardioFocus) {
            $hasCardio = collect($result)->contains(fn($e) => !$e['rep']);
            if (!$hasCardio) {
                $cardioPool = $allExercises->get('Cardio', collect());
                if ($cardioPool->isNotEmpty()) {
                    $cardio = $cardioPool->first();
                    $result[] = [
                        'exercise_id' => $cardio->id,
                        'set'         => 1,
                        'rep'         => null,
                        'durasi'      => 600, // 10 menit cardio
                        'istirahat'   => 0,
                    ];
                }
            }
        }

        return $result;
    }
}
