<?php

namespace App\Http\Controllers\Member;

use App\Http\Controllers\Controller;
use App\Models\MemberCheckin;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Carbon\Carbon;

class MemberCheckinController extends Controller
{
    /**
     * Tampilkan halaman riwayat check-in member
     */
    public function index(Request $request)
    {
        $user = auth()->user();
        $member = $user->member;

        if (!$member) {
            return redirect()->route('member.dashboard')
                ->with('error', 'Member data not found');
        }

        // Filter parameters
        $year = $request->get('year', Carbon::now()->year);
        $month = $request->get('month', 'all');

        // Query check-in member
        $query = MemberCheckin::where('member_id', $member->id);

        // Filter by year
        if ($year) {
            $query->whereYear('created_at', $year);
        }

        // Filter by month
        if ($month !== 'all') {
            $query->whereMonth('created_at', $month);
        }

        $checkins = $query->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($checkin) {
                $checkoutTime = $checkin->check_out_time 
                    ? Carbon::parse($checkin->check_out_time) 
                    : null;
                
                $duration = null;
                if ($checkoutTime) {
                    $durationMinutes = $checkoutTime->diffInMinutes(Carbon::parse($checkin->check_in_time));
                    $hours = floor($durationMinutes / 60);
                    $minutes = $durationMinutes % 60;
                    $duration = $hours > 0 ? "{$hours} jam {$minutes} menit" : "{$minutes} menit";
                }

                return [
                    'id' => $checkin->id,
                    'date' => $checkin->created_at->isoFormat('DD MMMM YYYY'),
                    'day' => $checkin->created_at->isoFormat('dddd'),
                    'check_in_time' => $checkin->created_at->isoFormat('HH:mm'),
                    'check_out_time' => $checkoutTime?->isoFormat('HH:mm'),
                    'duration' => $duration,
                    'duration_minutes' => $durationMinutes ?? 0,
                    'status' => $checkoutTime ? 'completed' : 'active',
                ];
            });

        // Statistik ringkasan
        $totalCheckins = MemberCheckin::where('member_id', $member->id)->count();
        $checkinsThisMonth = MemberCheckin::where('member_id', $member->id)
            ->whereMonth('created_at', Carbon::now()->month)
            ->whereYear('created_at', Carbon::now()->year)
            ->count();
        
        $lastCheckin = MemberCheckin::where('member_id', $member->id)
            ->latest()
            ->first();

        // Total jam kunjungan
        $totalMinutes = MemberCheckin::where('member_id', $member->id)
            ->whereNotNull('check_out_time')
            ->get()
            ->sum(function ($checkin) {
                $checkout = Carbon::parse($checkin->check_out_time);
                $checkinTime = Carbon::parse($checkin->created_at);
                return $checkout->diffInMinutes($checkinTime);
            });

        $totalHours = floor($totalMinutes / 60);
        $remainingMinutes = $totalMinutes % 60;

        // Rata-rata durasi
        $avgMinutes = $totalCheckins > 0 ? floor($totalMinutes / $totalCheckins) : 0;
        $avgHours = floor($avgMinutes / 60);
        $avgRemainingMinutes = $avgMinutes % 60;

        // Data untuk grafik (6 bulan terakhir)
        $chartData = [];
        for ($i = 5; $i >= 0; $i--) {
            $date = Carbon::now()->subMonths($i);
            $count = MemberCheckin::where('member_id', $member->id)
                ->whereMonth('created_at', $date->month)
                ->whereYear('created_at', $date->year)
                ->count();

            $chartData[] = [
                'month' => $date->isoFormat('MMM YYYY'),
                'count' => $count,
            ];
        }

        // Opsi filter
        $years = MemberCheckin::where('member_id', $member->id)
            ->selectRaw('YEAR(created_at) as year')
            ->distinct()
            ->orderBy('year', 'desc')
            ->get()
            ->pluck('year')
            ->toArray();

        $months = [
            ['value' => 'all', 'label' => 'All Months'],
            ['value' => 1, 'label' => 'January'],
            ['value' => 2, 'label' => 'February'],
            ['value' => 3, 'label' => 'March'],
            ['value' => 4, 'label' => 'April'],
            ['value' => 5, 'label' => 'May'],
            ['value' => 6, 'label' => 'June'],
            ['value' => 7, 'label' => 'July'],
            ['value' => 8, 'label' => 'August'],
            ['value' => 9, 'label' => 'September'],
            ['value' => 10, 'label' => 'October'],
            ['value' => 11, 'label' => 'November'],
            ['value' => 12, 'label' => 'December'],
        ];

        return Inertia::render('Member/Checkins', [
            'member' => [
                'name' => $member->name,
                'member_code' => $member->member_code,
                'photo_url' => $member->photo_url,
            ],
            'checkins' => $checkins,
            'summary' => [
                'total_checkins' => $totalCheckins,
                'checkins_this_month' => $checkinsThisMonth,
                'last_checkin' => $lastCheckin?->created_at->isoFormat('DD MMMM YYYY, HH:mm'),
                'total_hours' => $totalHours,
                'total_minutes' => $remainingMinutes,
                'total_hours_formatted' => $totalHours > 0 
                    ? "{$totalHours} jam {$remainingMinutes} menit" 
                    : "{$totalMinutes} menit",
                'avg_duration' => $avgHours > 0 
                    ? "{$avgHours} jam {$avgRemainingMinutes} menit" 
                    : "{$avgMinutes} menit",
            ],
            'chartData' => $chartData,
            'filters' => [
                'year' => $year,
                'month' => $month,
            ],
            'filterOptions' => [
                'years' => $years,
                'months' => $months,
            ],
        ]);
    }

    /**
     * Tampilkan detail check-in
     */
    public function show($id)
    {
        $user = auth()->user();
        $member = $user->member;

        $checkin = MemberCheckin::where('member_id', $member->id)
            ->where('id', $id)
            ->firstOrFail();

        $checkoutTime = $checkin->check_out_time 
            ? Carbon::parse($checkin->check_out_time) 
            : null;

        $duration = null;
        if ($checkoutTime) {
            $durationMinutes = $checkoutTime->diffInMinutes(Carbon::parse($checkin->created_at));
            $hours = floor($durationMinutes / 60);
            $minutes = $durationMinutes % 60;
            $duration = $hours > 0 ? "{$hours} jam {$minutes} menit" : "{$minutes} menit";
        }

        return response()->json([
            'success' => true,
            'checkin' => [
                'id' => $checkin->id,
                'date' => $checkin->created_at->isoFormat('dddd, DD MMMM YYYY'),
                'check_in_time' => $checkin->created_at->isoFormat('HH:mm'),
                'check_out_time' => $checkoutTime?->isoFormat('HH:mm'),
                'duration' => $duration,
                'status' => $checkoutTime ? 'completed' : 'active',
            ],
        ]);
    }
}