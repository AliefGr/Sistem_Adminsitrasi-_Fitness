<?php

namespace App\Console\Commands;

use App\Models\Member;
use Illuminate\Console\Command;

class FixMemberType extends Command
{
    protected $signature   = 'member:fix-type {--dry-run : Preview saja, tidak update}';
    protected $description = 'Sync member_type berdasarkan nama paket membership aktif';

    public function handle()
    {
        $dryRun = $this->option('dry-run');
        $this->info($dryRun ? '🔍 DRY RUN — tidak ada yang diubah' : '🔧 Memulai fix member_type...');

        $members = Member::with('membershipPlan')->get();
        $fixed   = 0;
        $skipped = 0;

        foreach ($members as $member) {
            if (!$member->membershipPlan) {
                $skipped++;
                continue;
            }

            $planName      = strtolower($member->membershipPlan->name);
            $correctType   = str_contains($planName, 'pelajar') ? 'pelajar' : 'umum';
            $currentType   = $member->member_type;

            if ($currentType === $correctType) {
                $skipped++;
                continue;
            }

            $this->line(sprintf(
                '  [%s] %s | Plan: %s | member_type: %s → %s',
                $member->member_code,
                $member->name,
                $member->membershipPlan->name,
                $currentType ?? 'NULL',
                $correctType
            ));

            if (!$dryRun) {
                $member->update(['member_type' => $correctType]);
            }
            $fixed++;
        }

        $this->newLine();
        if ($dryRun) {
            $this->info("Preview selesai: {$fixed} member akan diperbaiki, {$skipped} sudah benar/skip.");
            $this->line('Jalankan tanpa --dry-run untuk apply perubahan.');
        } else {
            $this->info("✅ Selesai! {$fixed} member_type diperbaiki, {$skipped} skip.");
        }

        return Command::SUCCESS;
    }
}
