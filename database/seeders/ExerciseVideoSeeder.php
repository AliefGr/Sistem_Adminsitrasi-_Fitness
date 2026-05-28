<?php

namespace Database\Seeders;

use App\Models\Exercise;
use Illuminate\Database\Seeder;

class ExerciseVideoSeeder extends Seeder
{
    public function run(): void
    {
        $BASE = 'exercises/vidios/';

        // Mapping: nama exercise → [front, side]
        $videoMap = [
            'Push Up'       => ['front' => 'male-Bodyweight-push-up-front.mp4',                    'side' => 'male-Bodyweight-push-up-side.mp4'],
            'Pull Up'       => ['front' => 'male-bodyweight-pullup-front.mp4',                     'side' => 'male-bodyweight-pullup-side.mp4'],
            'Lunges'        => ['front' => 'male-Bodyweight-forward-lunges-front.mp4',             'side' => 'male-Bodyweight-forward-lunges-side.mp4'],
            'Deadlift'      => ['front' => 'male-Barbell-barbell-deadlift-front.mp4',              'side' => 'male-Barbell-barbell-deadlift-side.mp4'],
            'Plank'         => ['front' => 'male-bodyweight-forearm-plank-front.mp4',              'side' => 'male-bodyweight-forearm-plank-side.mp4'],
            'Crunches'      => ['front' => 'male-bodyweight-crunch-front.mp4',                     'side' => 'male-bodyweight-crunch-side.mp4'],
            'Goblet Squat'  => ['front' => 'male-dumbbell-goblet-squat-front.mp4',                'side' => 'male-dumbbell-goblet-squat-side.mp4'],
            'Dumbbell Row'  => ['front' => 'male-Dumbbells-dumbbell-knee-lawnmower-row-front.mp4', 'side' => 'male-Dumbbells-dumbbell-knee-lawnmower-row-side.mp4'],
            'Lateral Raise' => ['front' => 'male-Dumbbells-dumbbell-lateral-raise-front.mp4',     'side' => 'male-Dumbbells-dumbbell-lateral-raise-side.mp4'],
            'Bicep Curl'    => ['front' => 'male-Dumbbells-dumbbell-curl-front.mp4',              'side' => 'male-Dumbbells-dumbbell-curl-side.mp4'],
            'Leg Press'     => ['front' => 'male-Machine-machine-leg-press-front.mp4',             'side' => 'male-Machine-machine-leg-press-side.mp4'],
            'Lat Pulldown'  => ['front' => 'male-machine-pulldown-front.mp4',                     'side' => 'male-machine-pulldown-side.mp4'],
        ];

        $updated  = 0;
        $notFound = [];

        foreach ($videoMap as $nama => $videos) {
            $frontPath = $BASE . $videos['front'];
            $sidePath  = $BASE . $videos['side'];

            // Cek file fisik
            $frontExists = file_exists(public_path($frontPath));
            $sideExists  = file_exists(public_path($sidePath));

            if (!$frontExists && !$sideExists) {
                $notFound[] = "{$nama} (kedua file tidak ditemukan)";
                continue;
            }

            $count = Exercise::where('nama', $nama)->update([
                'video_path'      => $frontExists ? $frontPath : null,
                'video_path_side' => $sideExists  ? $sidePath  : null,
            ]);

            if ($count > 0) {
                $updated++;
                $frontStatus = $frontExists ? '✅' : '❌';
                $sideStatus  = $sideExists  ? '✅' : '❌';
                $this->command->line("  {$frontStatus} Front  {$sideStatus} Side  → {$nama}");
            } else {
                $notFound[] = "{$nama} (exercise tidak ditemukan di DB)";
            }
        }

        $this->command->newLine();
        $this->command->info("✅ ExerciseVideoSeeder: {$updated} exercise berhasil di-link (front + side).");

        if (!empty($notFound)) {
            $this->command->warn('⚠️  Yang tidak berhasil:');
            foreach ($notFound as $item) {
                $this->command->warn("   - {$item}");
            }
        }
    }
}
