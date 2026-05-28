<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Member;
use App\Models\WorkoutLog;
use App\Models\WorkoutSchedule;
use Inertia\Inertia;

class WorkoutController extends Controller
{
    /**
     * Daftar semua member beserta status jadwal latihan mereka.
     * GET /admin/workout
     */
    public function index()
    {
        $members = Member::with(['workoutSchedules' => function ($q) {
                $q->with(['fcRule', 'workoutLogs'])
                  ->latest();
            }])
            ->latest()
            ->paginate(20)
            ->through(function ($member) {
                $activeSchedule = $member->workoutSchedules
                    ->where('status', 'aktif')
                    ->first();

                $totalLog  = $activeSchedule?->workoutLogs->count() ?? 0;
                $doneLog   = $activeSchedule?->workoutLogs->where('status', 'selesai')->count() ?? 0;

                return [
                    'id'            => $member->id,
                    'member_code'   => $member->member_code,
                    'name'          => $member->name,
                    'email'         => $member->email,
                    'status'        => $member->status,
                    'active_schedule' => $activeSchedule ? [
                        'id'           => $activeSchedule->id,
                        'nama_program' => $activeSchedule->nama_program,
                        'tanggal_mulai'=> $activeSchedule->tanggal_mulai->format('d M Y'),
                        'kode_rule'    => $activeSchedule->fcRule->kode_rule,
                        'total_sesi'   => $totalLog,
                        'sesi_selesai' => $doneLog,
                        'persentase'   => $totalLog > 0 ? round(($doneLog / $totalLog) * 100) : 0,
                    ] : null,
                ];
            });

        return Inertia::render('Admin/Workout/Index', [
            'members'     => $members,
            'breadcrumbs' => [
                ['title' => 'Dashboard', 'href' => '/dashboard'],
                ['title' => 'Jadwal Latihan Member', 'href' => '/admin/workout'],
            ],
        ]);
    }

    /**
     * Detail jadwal latihan seorang member.
     * GET /admin/workout/{member}
     */
    public function show(Member $member)
    {
        $schedules = WorkoutSchedule::where('member_id', $member->id)
            ->with(['fcRule', 'scheduleDetails.exercise', 'workoutLogs'])
            ->latest()
            ->get()
            ->map(function ($schedule) {
                $totalSesi   = $schedule->workoutLogs->count();
                $sesiSelesai = $schedule->workoutLogs->where('status', 'selesai')->count();

                return [
                    'id'           => $schedule->id,
                    'nama_program' => $schedule->nama_program,
                    'status'       => $schedule->status,
                    'status_label' => $schedule->status_label,
                    'tanggal_mulai'=> $schedule->tanggal_mulai->format('d M Y'),
                    'tanggal_selesai' => $schedule->tanggal_selesai?->format('d M Y'),
                    'fc_rule'      => [
                        'kode_rule'    => $schedule->fcRule->kode_rule,
                        'nama_program' => $schedule->fcRule->nama_program,
                        'tujuan_label' => $schedule->fcRule->tujuan_label,
                        'level_label'  => $schedule->fcRule->level_label,
                        'hari_range'   => $schedule->fcRule->hari_range,
                        'deskripsi'    => $schedule->fcRule->deskripsi,
                    ],
                    'total_sesi'   => $totalSesi,
                    'sesi_selesai' => $sesiSelesai,
                    'persentase'   => $totalSesi > 0 ? round(($sesiSelesai / $totalSesi) * 100) : 0,
                    'hari_latihan' => $schedule->scheduleDetails
                        ->groupBy('hari')
                        ->map(fn($d) => $d->count() . ' exercise')
                        ->toArray(),
                    'logs'         => $schedule->workoutLogs
                        ->sortByDesc('tanggal')
                        ->values()
                        ->map(fn($log) => [
                            'id'      => $log->id,
                            'hari'    => $log->hari,
                            'tanggal' => $log->tanggal->format('d M Y'),
                            'status'  => $log->status,
                            'catatan' => $log->catatan,
                        ]),
                ];
            });

        return Inertia::render('Admin/Workout/Show', [
            'member' => [
                'id'          => $member->id,
                'name'        => $member->name,
                'member_code' => $member->member_code,
                'email'       => $member->email,
                'status'      => $member->status,
            ],
            'schedules'   => $schedules,
            'breadcrumbs' => [
                ['title' => 'Dashboard', 'href' => '/dashboard'],
                ['title' => 'Jadwal Latihan Member', 'href' => '/admin/workout'],
                ['title' => $member->name, 'href' => "/admin/workout/{$member->id}"],
            ],
        ]);
    }
}
