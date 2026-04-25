<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;

class ActivityLogCleanup extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'activity-log:cleanup {--days=90 : Jumlah hari penyimpanan log}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Membersihkan log aktivitas yang sudah lama';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $days = (int) $this->option('days');
        $date = now()->subDays($days);

        $count = \App\Models\ActivityLog::where('created_at', '<', $date)->count();

        if ($count === 0) {
            $this->info("Tidak ada log yang lebih lama dari {$days} hari.");
            return;
        }

        if ($this->confirm("Apakah Anda yakin ingin menghapus {$count} log yang lebih lama dari {$days} hari?")) {
            \App\Models\ActivityLog::where('created_at', '<', $date)->delete();
            $this->info("{$count} log berhasil dihapus.");
        }
    }
}
