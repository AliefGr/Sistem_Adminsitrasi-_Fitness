<?php

namespace App\Http\Controllers\Member;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreWorkoutProfileRequest;
use App\Models\MemberFitnessProfile;
use App\Models\WorkoutLog;
use App\Models\WorkoutSchedule;
use App\Services\ActivityLogger;
use App\Services\ForwardChainingService;
use App\Services\WorkoutScheduleGeneratorService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;

class WorkoutController extends Controller
{
    public function __construct(
        private ForwardChainingService          $fcService,
        private WorkoutScheduleGeneratorService $generatorService,
    ) {}

    /**
     * Tampilkan jadwal latihan aktif member.
     * GET /member/workout
     */
    public function index()
    {
        $user   = auth()->user();
        $member = $user->member;

        if (!$member) {
            return redirect()->route('member.dashboard')
                ->with('error', 'Data member tidak ditemukan.');
        }

        $schedule = WorkoutSchedule::where('member_id', $member->id)
            ->where('status', 'aktif')
            ->with(['fcRule', 'scheduleDetails.exercise'])
            ->latest()
            ->first();

        // Jika tidak ada jadwal aktif, arahkan ke form pembuatan
        if (!$schedule) {
            return Inertia::render('Member/Workout/Index', [
                'schedule'    => null,
                'profile'     => null,
                'today_hari'  => $this->getTodayHari(),
                'breadcrumbs' => $this->breadcrumbs(),
            ]);
        }

        // Ambil workout logs hari ini
        $todayHari = $this->getTodayHari();
        $todayLogs = WorkoutLog::where('member_id', $member->id)
            ->where('workout_schedule_id', $schedule->id)
            ->where('tanggal', today())
            ->get()
            ->keyBy('hari');

        // Susun detail per hari
        $detailsByHari = $schedule->scheduleDetails
            ->groupBy('hari')
            ->map(fn($details, $hari) => [
                'hari'       => $hari,
                'exercises'  => $details->sortBy('urutan')->map(fn($d) => [
                    'id'              => $d->id,
                    'exercise_id'     => $d->exercise_id,
                    'nama'            => $d->exercise->nama,
                    'kategori'        => $d->exercise->kategori,
                    'tipe'            => $d->exercise->tipe,
                    'otot_target'     => $d->exercise->otot_target,
                    'instruksi'       => $d->exercise->instruksi,
                    'gambar_url'      => $d->exercise->gambar_url,
                    'video_url'       => $d->exercise->video_url,
                    'video_url_side'  => $d->exercise->video_url_side,
                    'jumlah_set'      => $d->jumlah_set,
                    'jumlah_rep'      => $d->jumlah_rep,
                    'durasi_detik'    => $d->durasi_detik,
                    'istirahat_detik' => $d->istirahat_detik,
                    'volume'          => $d->volume,
                ])->values(),
                'log'        => isset($todayLogs[$hari]) ? [
                    'status'  => $todayLogs[$hari]->status,
                    'tanggal' => $todayLogs[$hari]->tanggal->format('d M Y'),
                    'catatan' => $todayLogs[$hari]->catatan,
                ] : null,
            ])
            ->values();

        // Statistik progress
        // total_sesi = jumlah hari latihan per minggu (dari schedule_details)
        $totalSesi   = $schedule->scheduleDetails->groupBy('hari')->count();
        $sesiSelesai = $schedule->workoutLogs()->where('status', 'selesai')->count();

        $profile = MemberFitnessProfile::where('member_id', $member->id)->first();

        return Inertia::render('Member/Workout/Index', [
            'schedule'    => [
                'id'              => $schedule->id,
                'nama_program'    => $schedule->nama_program,
                'tanggal_mulai'   => $schedule->tanggal_mulai->format('d M Y'),
                'status'          => $schedule->status,
                'fc_rule'         => [
                    'kode_rule'    => $schedule->fcRule->kode_rule,
                    'tujuan'       => $schedule->fcRule->tujuan,
                    'tujuan_label' => $schedule->fcRule->tujuan_label,
                    'level'        => $schedule->fcRule->level,
                    'level_label'  => $schedule->fcRule->level_label,
                    'hari_range'   => $schedule->fcRule->hari_range,
                    'deskripsi'    => $schedule->fcRule->deskripsi,
                ],
                'details_by_hari' => $detailsByHari,
                'total_sesi'      => $totalSesi,
                'sesi_selesai'    => $sesiSelesai,
                'persentase'      => $totalSesi > 0 ? round(($sesiSelesai / $totalSesi) * 100) : 0,
            ],
            'profile'    => $profile ? [
                'tujuan'        => $profile->tujuan,
                'tujuan_label'  => $profile->tujuan_label,
                'level'         => $profile->level,
                'usia'          => $profile->usia,
                'berat_badan'   => $profile->berat_badan,
                'tinggi_badan'  => $profile->tinggi_badan,
                'hari_tersedia' => $profile->hari_tersedia,
                'bmi'           => $profile->bmi,
            ] : null,
            'today_hari'  => $todayHari,
            'breadcrumbs' => $this->breadcrumbs(),
        ]);
    }

    /**
     * Form input profil fitness untuk membuat program baru.
     * GET /member/workout/create
     */
    public function create()
    {
        $user    = auth()->user();
        $member  = $user->member;
        $profile = $member ? MemberFitnessProfile::where('member_id', $member->id)->first() : null;

        return Inertia::render('Member/Workout/Create', [
            'existing_profile' => $profile ? [
                'tujuan'        => $profile->tujuan,
                'level'         => $profile->level,
                'usia'          => $profile->usia,
                'berat_badan'   => $profile->berat_badan,
                'tinggi_badan'  => $profile->tinggi_badan,
                'hari_tersedia' => $profile->hari_tersedia,
            ] : null,
            'breadcrumbs' => array_merge($this->breadcrumbs(), [
                ['title' => 'Buat Program Baru', 'href' => '/member/workout/create'],
            ]),
        ]);
    }

    /**
     * Proses form → Forward Chaining → Generate jadwal.
     * POST /member/workout
     */
    public function store(StoreWorkoutProfileRequest $request)
    {
        $user   = auth()->user();
        $member = $user->member;

        if (!$member) {
            return redirect()->route('member.dashboard')
                ->with('error', 'Data member tidak ditemukan.');
        }

        $data = $request->validated();

        // Simpan atau update profil fitness member
        $profile = MemberFitnessProfile::updateOrCreate(
            ['member_id' => $member->id],
            $data
        );

        // Jalankan Forward Chaining
        $rule = $this->fcService->recommend($profile);

        if (!$rule) {
            return redirect()->route('member.workout.create')
                ->withErrors(['general' => 'Tidak ada program yang cocok dengan profil Anda. Coba ubah jumlah hari latihan.']);
        }

        // Generate jadwal latihan
        $schedule = $this->generatorService->generate($member, $rule, $data['hari_tersedia']);

        // Log aktivitas
        ActivityLogger::log(
            action: 'create',
            module: 'workout',
            description: "Member {$member->name} membuat program latihan baru: {$rule->nama_program} ({$rule->kode_rule})",
            subject: $schedule,
            properties: [
                'rule'    => $rule->kode_rule,
                'program' => $rule->nama_program,
                'profil'  => $data,
            ]
        );

        return redirect()->route('member.workout.index')
            ->with('success', "Program latihan \"{$rule->nama_program}\" berhasil dibuat!");
    }

    /**
     * Tandai latihan hari ini selesai.
     * POST /member/workout/mark-done
     */
    public function markDone(Request $request)
    {
        $request->validate([
            'workout_schedule_id' => ['required', 'exists:workout_schedules,id'],
            'hari'                => ['required', 'in:senin,selasa,rabu,kamis,jumat,sabtu,minggu'],
            'catatan'             => ['nullable', 'string', 'max:500'],
        ]);

        $user   = auth()->user();
        $member = $user->member;

        $this->createOrUpdateLog($member->id, $request->workout_schedule_id, $request->hari, 'selesai', $request->catatan);

        return back()->with('success', 'Latihan hari ini ditandai selesai! 💪');
    }

    /**
     * Lewati sesi latihan hari ini.
     * POST /member/workout/skip
     */
    public function skip(Request $request)
    {
        $request->validate([
            'workout_schedule_id' => ['required', 'exists:workout_schedules,id'],
            'hari'                => ['required', 'in:senin,selasa,rabu,kamis,jumat,sabtu,minggu'],
            'catatan'             => ['nullable', 'string', 'max:500'],
        ]);

        $user   = auth()->user();
        $member = $user->member;

        $this->createOrUpdateLog($member->id, $request->workout_schedule_id, $request->hari, 'dilewati', $request->catatan);

        return back()->with('info', 'Sesi dilewati. Semangat untuk latihan berikutnya!');
    }

    /**
     * Buat atau update workout_log untuk sesi tertentu.
     */
    private function createOrUpdateLog(
        int $memberId,
        int $scheduleId,
        string $hari,
        string $status,
        ?string $catatan
    ): WorkoutLog {
        return WorkoutLog::updateOrCreate(
            [
                'member_id'           => $memberId,
                'workout_schedule_id' => $scheduleId,
                'hari'                => $hari,
                'tanggal'             => today(),
            ],
            [
                'status'  => $status,
                'catatan' => $catatan,
            ]
        );
    }

    /**
     * Nama hari dalam bahasa Indonesia untuk hari ini.
     */
    private function getTodayHari(): string
    {
        $hariMap = [
            0 => 'minggu',
            1 => 'senin',
            2 => 'selasa',
            3 => 'rabu',
            4 => 'kamis',
            5 => 'jumat',
            6 => 'sabtu',
        ];
        return $hariMap[Carbon::now()->dayOfWeek] ?? 'senin';
    }

    private function breadcrumbs(): array
    {
        return [
            ['title' => 'Dashboard', 'href' => '/member/dashboard'],
            ['title' => 'Jadwal Latihan', 'href' => '/member/workout'],
        ];
    }
}
