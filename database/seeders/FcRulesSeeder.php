<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class FcRulesSeeder extends Seeder
{
    public function run(): void
    {
        $rules = [
            // ===== TURUN BB + PEMULA =====
            [
                'kode_rule'    => 'R01',
                'tujuan'       => 'turun_bb',
                'level'        => 'pemula',
                'hari_min'     => 2,
                'hari_max'     => 2,
                'nama_program' => 'Full Body Cardio',
                'deskripsi'    => 'Program latihan full body ringan dikombinasikan dengan cardio dasar. Cocok untuk pemula yang ingin menurunkan berat badan dengan 2 hari latihan per minggu.',
                'is_active'    => true,
            ],
            [
                'kode_rule'    => 'R02',
                'tujuan'       => 'turun_bb',
                'level'        => 'pemula',
                'hari_min'     => 3,
                'hari_max'     => 3,
                'nama_program' => 'Full Body + Cardio HIIT',
                'deskripsi'    => 'Kombinasi full body training dengan sesi HIIT cardio. Meningkatkan pembakaran lemak dengan 3 hari latihan terstruktur.',
                'is_active'    => true,
            ],
            [
                'kode_rule'    => 'R03',
                'tujuan'       => 'turun_bb',
                'level'        => 'pemula',
                'hari_min'     => 4,
                'hari_max'     => 5,
                'nama_program' => 'Upper Lower Split + Cardio',
                'deskripsi'    => 'Program split upper-lower body dengan tambahan sesi cardio di hari terpisah. Memaksimalkan pembakaran kalori harian.',
                'is_active'    => true,
            ],

            // ===== TURUN BB + MENENGAH =====
            [
                'kode_rule'    => 'R04',
                'tujuan'       => 'turun_bb',
                'level'        => 'menengah',
                'hari_min'     => 2,
                'hari_max'     => 2,
                'nama_program' => 'Full Body Strength + Cardio',
                'deskripsi'    => 'Latihan kekuatan full body dikombinasikan dengan cardio steady state. Ideal untuk pelaku diet yang sudah berpengalaman 2 hari seminggu.',
                'is_active'    => true,
            ],
            [
                'kode_rule'    => 'R05',
                'tujuan'       => 'turun_bb',
                'level'        => 'menengah',
                'hari_min'     => 3,
                'hari_max'     => 3,
                'nama_program' => 'Push Pull + Cardio HIIT',
                'deskripsi'    => 'Program Push-Pull 2 hari ditambah sesi HIIT khusus. Mempertahankan massa otot sekaligus membakar lemak secara efisien.',
                'is_active'    => true,
            ],
            [
                'kode_rule'    => 'R06',
                'tujuan'       => 'turun_bb',
                'level'        => 'menengah',
                'hari_min'     => 4,
                'hari_max'     => 5,
                'nama_program' => 'Upper Lower Split + HIIT',
                'deskripsi'    => 'Program Upper-Lower split intensitas menengah dengan sesi HIIT tambahan. Defisit kalori optimal dengan mempertahankan kekuatan.',
                'is_active'    => true,
            ],

            // ===== TURUN BB + MAHIR =====
            [
                'kode_rule'    => 'R07',
                'tujuan'       => 'turun_bb',
                'level'        => 'mahir',
                'hari_min'     => 3,
                'hari_max'     => 3,
                'nama_program' => 'Push Pull Legs + Cardio',
                'deskripsi'    => 'Program PPL intens dengan sesi cardio spesifik. Mempertahankan massa otot saat cutting untuk atlet berpengalaman.',
                'is_active'    => true,
            ],
            [
                'kode_rule'    => 'R08',
                'tujuan'       => 'turun_bb',
                'level'        => 'mahir',
                'hari_min'     => 4,
                'hari_max'     => 5,
                'nama_program' => 'PPL + HIIT Intensif',
                'deskripsi'    => 'Program Push-Pull-Legs dengan sesi HIIT intensitas tinggi. Maksimal fat loss sambil mempertahankan performa atletik.',
                'is_active'    => true,
            ],

            // ===== NAIK OTOT + PEMULA =====
            [
                'kode_rule'    => 'R09',
                'tujuan'       => 'naik_otot',
                'level'        => 'pemula',
                'hari_min'     => 2,
                'hari_max'     => 2,
                'nama_program' => 'Full Body Strength',
                'deskripsi'    => 'Program full body strength dasar menggunakan gerakan compound fundamental. Membangun fondasi kekuatan dan koordinasi otot untuk pemula.',
                'is_active'    => true,
            ],
            [
                'kode_rule'    => 'R10',
                'tujuan'       => 'naik_otot',
                'level'        => 'pemula',
                'hari_min'     => 3,
                'hari_max'     => 3,
                'nama_program' => 'Full Body A/B/C Split',
                'deskripsi'    => 'Tiga variasi full body workout (A, B, C) dengan fokus berbeda setiap sesi. Merangsang seluruh otot dengan frekuensi tinggi.',
                'is_active'    => true,
            ],
            [
                'kode_rule'    => 'R11',
                'tujuan'       => 'naik_otot',
                'level'        => 'pemula',
                'hari_min'     => 4,
                'hari_max'     => 5,
                'nama_program' => 'Upper Lower Split',
                'deskripsi'    => 'Split program 4 hari memisahkan latihan upper dan lower body. Volume latihan optimal untuk hypertrophy pemula.',
                'is_active'    => true,
            ],

            // ===== NAIK OTOT + MENENGAH =====
            [
                'kode_rule'    => 'R12',
                'tujuan'       => 'naik_otot',
                'level'        => 'menengah',
                'hari_min'     => 2,
                'hari_max'     => 2,
                'nama_program' => 'Full Body Compound',
                'deskripsi'    => 'Program full body berfokus pada gerakan compound berat (squat, deadlift, bench press). Cocok untuk jadwal terbatas.',
                'is_active'    => true,
            ],
            [
                'kode_rule'    => 'R13',
                'tujuan'       => 'naik_otot',
                'level'        => 'menengah',
                'hari_min'     => 3,
                'hari_max'     => 3,
                'nama_program' => 'Push Pull Legs',
                'deskripsi'    => 'Program klasik PPL dengan volume yang terkalkulasi. Melatih setiap kelompok otot dengan frekuensi 1x seminggu secara intens.',
                'is_active'    => true,
            ],
            [
                'kode_rule'    => 'R14',
                'tujuan'       => 'naik_otot',
                'level'        => 'menengah',
                'hari_min'     => 4,
                'hari_max'     => 5,
                'nama_program' => 'Upper Lower + Lagging',
                'deskripsi'    => 'Program Upper-Lower dengan sesi tambahan untuk otot yang tertinggal. Volume optimal 4-5 hari untuk intermediate lifter.',
                'is_active'    => true,
            ],

            // ===== NAIK OTOT + MAHIR =====
            [
                'kode_rule'    => 'R15',
                'tujuan'       => 'naik_otot',
                'level'        => 'mahir',
                'hari_min'     => 3,
                'hari_max'     => 3,
                'nama_program' => 'Push Pull Legs Intensif',
                'deskripsi'    => 'Versi intensif PPL dengan volume tinggi, teknik lanjutan (drop set, supersets), dan periodisasi beban.',
                'is_active'    => true,
            ],
            [
                'kode_rule'    => 'R16',
                'tujuan'       => 'naik_otot',
                'level'        => 'mahir',
                'hari_min'     => 4,
                'hari_max'     => 5,
                'nama_program' => 'Bro Split 5 Hari',
                'deskripsi'    => 'Program 5 hari klasik isolasi per kelompok otot (Chest/Back/Shoulder/Arms/Legs). Volume tinggi untuk advanced hypertrophy.',
                'is_active'    => true,
            ],

            // ===== JAGA KEBUGARAN + PEMULA =====
            [
                'kode_rule'    => 'R17',
                'tujuan'       => 'jaga_kebugaran',
                'level'        => 'pemula',
                'hari_min'     => 2,
                'hari_max'     => 2,
                'nama_program' => 'Full Body Ringan',
                'deskripsi'    => 'Latihan full body intensitas rendah dengan gerakan dasar. Membangun kebiasaan olahraga dan menjaga kebugaran umum.',
                'is_active'    => true,
            ],
            [
                'kode_rule'    => 'R18',
                'tujuan'       => 'jaga_kebugaran',
                'level'        => 'pemula',
                'hari_min'     => 3,
                'hari_max'     => 5,
                'nama_program' => 'Full Body + Cardio Ringan',
                'deskripsi'    => 'Kombinasi latihan kekuatan ringan dan cardio low-impact. Meningkatkan stamina dan kesehatan jantung untuk pemula.',
                'is_active'    => true,
            ],

            // ===== JAGA KEBUGARAN + MENENGAH =====
            [
                'kode_rule'    => 'R19',
                'tujuan'       => 'jaga_kebugaran',
                'level'        => 'menengah',
                'hari_min'     => 3,
                'hari_max'     => 3,
                'nama_program' => 'Push Pull + Core',
                'deskripsi'    => 'Program Push-Pull dengan fokus core stability. Menjaga kekuatan fungsional dan keseimbangan tubuh secara menyeluruh.',
                'is_active'    => true,
            ],
            [
                'kode_rule'    => 'R20',
                'tujuan'       => 'jaga_kebugaran',
                'level'        => 'menengah',
                'hari_min'     => 4,
                'hari_max'     => 5,
                'nama_program' => 'Upper Lower + Flexibility',
                'deskripsi'    => 'Program Upper-Lower dengan sesi dedicated flexibility/mobility. Mempertahankan performa atletik dan mencegah cedera.',
                'is_active'    => true,
            ],

            // ===== JAGA KEBUGARAN + MAHIR =====
            [
                'kode_rule'    => 'R21',
                'tujuan'       => 'jaga_kebugaran',
                'level'        => 'mahir',
                'hari_min'     => 3,
                'hari_max'     => 3,
                'nama_program' => 'Push Pull Legs Moderat',
                'deskripsi'    => 'Program PPL dengan intensitas terjaga untuk menjaga performa tanpa overtraining. Cocok untuk atlet yang ingin maintain.',
                'is_active'    => true,
            ],
            [
                'kode_rule'    => 'R22',
                'tujuan'       => 'jaga_kebugaran',
                'level'        => 'mahir',
                'hari_min'     => 4,
                'hari_max'     => 5,
                'nama_program' => 'Full Split + Cardio',
                'deskripsi'    => 'Program split lengkap dengan sesi cardio terstruktur. Menjaga komposisi tubuh, performa, dan kapasitas kardiovaskular.',
                'is_active'    => true,
            ],
        ];

        DB::table('fc_rules')->insert(
            array_map(fn($r) => array_merge($r, [
                'created_at' => now(),
                'updated_at' => now(),
            ]), $rules)
        );

        $this->command->info('✅ FcRulesSeeder: 22 rules berhasil ditambahkan.');
    }
}
