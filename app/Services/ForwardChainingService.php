<?php

namespace App\Services;

use App\Models\FcRule;
use App\Models\MemberFitnessProfile;

class ForwardChainingService
{
    /**
     * Algoritma Forward Chaining:
     *
     * Fakta (Working Memory):
     *   - tujuan   : turun_bb | naik_otot | jaga_kebugaran
     *   - level    : pemula | menengah | mahir
     *   - hari_tersedia : integer (2–5)
     *
     * Rules (Knowledge Base):
     *   IF tujuan == X AND level == Y AND hari_min <= hari_tersedia <= hari_max
     *   THEN rekomendasikan nama_program dari FcRule tersebut
     *
     * Proses:
     *   1. Muat semua fc_rules yang aktif (is_active = true)
     *   2. Loop setiap rule sebagai forward chaining inference cycle
     *   3. Jika fakta cocok dengan kondisi rule → FIRE rule tersebut
     *   4. Kembalikan rule pertama yang cocok (conflict resolution: urutan kode_rule)
     *
     * @param MemberFitnessProfile $profile
     * @return FcRule|null
     */
    public function recommend(MemberFitnessProfile $profile): ?FcRule
    {
        // Working memory (fakta dari profil member)
        $facts = [
            'tujuan'       => $profile->tujuan,
            'level'        => $profile->level,
            'hari'         => $profile->hari_tersedia,
        ];

        // Load knowledge base (semua active rules) – ordered by kode_rule untuk determinisme
        $rules = FcRule::active()
            ->orderBy('kode_rule')
            ->get();

        // Forward Chaining inference loop
        foreach ($rules as $rule) {
            if ($this->ruleMatches($rule, $facts)) {
                return $rule; // Rule fired – kembalikan hasil inferensi
            }
        }

        return null; // Tidak ada rule yang cocok
    }

    /**
     * Evaluasi kondisi satu rule terhadap fakta yang ada.
     *
     * @param FcRule $rule
     * @param array  $facts ['tujuan', 'level', 'hari']
     * @return bool
     */
    private function ruleMatches(FcRule $rule, array $facts): bool
    {
        // Kondisi 1: Tujuan harus cocok
        if ($rule->tujuan !== $facts['tujuan']) {
            return false;
        }

        // Kondisi 2: Level harus cocok (atau rule berlaku untuk 'semua' level)
        if ($rule->level !== 'semua' && $rule->level !== $facts['level']) {
            return false;
        }

        // Kondisi 3: Hari tersedia harus dalam rentang [hari_min, hari_max]
        if ($facts['hari'] < $rule->hari_min || $facts['hari'] > $rule->hari_max) {
            return false;
        }

        return true; // Semua kondisi terpenuhi → rule dapat di-fire
    }
}
