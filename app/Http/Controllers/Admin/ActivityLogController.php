<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ActivityLogController extends Controller
{
    public function index(Request $request)
    {
        $query = ActivityLog::with('user:id,name')
            ->byAction($request->action)
            ->byModule($request->module)
            ->byRole($request->role)
            ->byUser($request->user_id ? (int) $request->user_id : null)
            ->inDateRange($request->start_date, $request->end_date);

        if ($request->filled('search')) {
            $s = $request->search;
            $query->where(function ($q) use ($s) {
                $q->where('description', 'like', "%{$s}%")
                  ->orWhere('user_name', 'like', "%{$s}%");
            });
        }

        $logs = $query->orderByDesc('created_at')->paginate(30)->through(fn($log) => [
            'id'          => $log->id,
            'user_name'   => $log->user_name,
            'user_role'   => $log->user_role,
            'action'      => $log->action,
            'module'      => $log->module,
            'description' => $log->description,
            'ip_address'  => $log->ip_address,
            'created_at'  => $log->created_at->isoFormat('DD MMM YYYY, HH:mm'),
            'created_diff'=> $log->created_at->diffForHumans(),
        ]);

        // Untuk dropdown filter
        $staffUsers = User::whereHas('roles', fn($q) => $q->whereIn('name', ['admin', 'kasir', 'super-admin']))
            ->select('id', 'name')
            ->orderBy('name')
            ->get();

        // Stats ringkasan hari ini
        $todayStats = [
            'total'  => ActivityLog::whereDate('created_at', today())->count(),
            'logins' => ActivityLog::whereDate('created_at', today())->where('action', 'login')->count(),
            'create' => ActivityLog::whereDate('created_at', today())->where('action', 'create')->count(),
            'update' => ActivityLog::whereDate('created_at', today())->where('action', 'update')->count(),
            'delete' => ActivityLog::whereDate('created_at', today())->where('action', 'delete')->count(),
        ];

        return Inertia::render('Admin/ActivityLog/Index', [
            'logs'       => $logs,
            'staffUsers' => $staffUsers,
            'todayStats' => $todayStats,
            'filters'    => $request->only(['action', 'module', 'role', 'user_id', 'start_date', 'end_date', 'search']),
            'actions'    => ActivityLog::actions(),
            'modules'    => ActivityLog::modules(),
        ]);
    }
}
