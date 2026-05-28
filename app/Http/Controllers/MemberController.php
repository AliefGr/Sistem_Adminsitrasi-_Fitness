<?php

namespace App\Http\Controllers;

use App\Models\Member;
use App\Models\MembershipPlan;
use App\Models\User;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Storage;

class MemberController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    use AuthorizesRequests;
    public function index(Request $request)
    {
        $this->authorize('view members');

        $query = Member::with(['membershipPlan', 'user', 'transactions' => function($q) {
            $q->latest();
        }]);

        // Search
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('member_code', 'like', "%{$search}%")
                    ->orWhere('card_number', 'like', "%{$search}%");
            });
        }

        // Filter by Status
        if ($request->filled('status')) {
            if ($request->status === 'expired') {
                $query->where('membership_expiry', '<', now());
            } elseif ($request->status === 'pending') {
                // Filter members with pending payment transactions
                $query->whereHas('transactions', function ($q) {
                    $q->where('status', 'pending');
                });
            } elseif ($request->status === 'failed') {
                // Filter members with failed payment transactions
                $query->whereHas('transactions', function ($q) {
                    $q->where('status', 'failed');
                });
            } elseif ($request->status === 'cancelled') {
                // Filter members with cancelled payment transactions
                $query->whereHas('transactions', function ($q) {
                    $q->where('status', 'cancelled');
                });
            } elseif ($request->status === 'active' || $request->status === 'completed') {
                $query->where('status', 'active')
                      ->where('membership_expiry', '>=', now());
            } elseif ($request->status === 'inactive') {
                $query->where('status', 'inactive');
            } elseif ($request->status === 'suspended') {
                $query->where('status', 'suspended');
            }
        }

        // Filter by Plan
        if ($request->filled('plan')) {
            $query->where('membership_plan_id', $request->plan);
        }

        // Stats (Calculated on ALL records, not just paginated)
        $stats = [
            'total' => Member::count(),
            'active' => Member::where('status', 'active')
                ->where('membership_expiry', '>=', now())
                ->count(),
            'expired' => Member::where('membership_expiry', '<', now())->count(),
            'pending' => Member::whereHas('transactions', function ($q) {
                $q->where('status', 'pending');
            })->count(),
            'failed' => Member::whereHas('transactions', function ($q) {
                $q->where('status', 'failed');
            })->count(),
            'cancelled' => Member::whereHas('transactions', function ($q) {
                $q->where('status', 'cancelled');
            })->count(),
            'inactive' => Member::where('status', 'inactive')->count(),
            'suspended' => Member::where('status', 'suspended')->count(),
            'trainer_assigned' => Member::whereNotNull('user_id')->count(),
        ];

        $members = $query->latest()->paginate(10)->withQueryString();

        return Inertia::render('Members/Index', [
            'members' => $members,
            'stats' => $stats,
            'filters' => $request->only(['search', 'status', 'plan']),
            'membershipPlans' => MembershipPlan::active()->get(['id', 'name']),
        ]);
    }
    public function bulkDelete(Request $request)
    {
        $this->authorize('delete members');

        $request->validate([
            'ids' => 'required|array',
            'ids.*' => 'exists:members,id',
        ]);

        try {
            $members = Member::whereIn('id', $request->ids)->get();

            foreach ($members as $member) {
                // Delete files
                if ($member->qr_code_path && Storage::disk('public')->exists($member->qr_code_path)) {
                    Storage::disk('public')->delete($member->qr_code_path);
                }
                if ($member->photo && Storage::disk('public')->exists($member->photo)) {
                    Storage::disk('public')->delete($member->photo);
                }

                $user = $member->user;
                $member->delete();

                if ($user) {
                    $user->delete();
                }
            }

            return redirect()->back()->with('success', count($request->ids) . ' member dan akun user berhasil dihapus.');
        } catch (\Exception $e) {
            return redirect()->back()->with('error', 'Gagal menghapus beberapa member: ' . $e->getMessage());
        }
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        $this->authorize('create members');

        return Inertia::render('Members/Create', [
            'membershipPlans' => MembershipPlan::active()->get(),
            // 'trainers' => User::role('trainer')->get(),
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $this->authorize('create members');

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:members',
            'phone' => 'required|string',
            // 'birth_date' => 'required|date',
            'gender' => 'required|in:laki-laki,perempuan',
            'address' => 'required|string',
            'membership_plan_id' => 'required|exists:membership_plans,id',
            // 'trainer_id' => 'nullable|exists:users,id',
            'member_type' => 'required|in:member,non_member',
            'photo' => 'nullable|image|max:2048', // 2MB max
        ]);

        // Calculate expiry date based on membership plan
        $plan = MembershipPlan::find($validated['membership_plan_id']);
        $validated['membership_expiry'] = now()->addDays($plan->duration_days);
        $validated['join_date'] = now();

        // Handle photo upload
        if ($request->hasFile('photo')) {
            $validated['photo'] = $request->file('photo')->store('member-photos', 'public');
        }

        // Create member (auto-generate member_code, card_number, qr_code via model boot)
        $member = Member::create($validated);

        return redirect()->route('members.show', $member)
            ->with('success', 'Member created successfully!');
    }

    /**
     * Display the specified resource.
     */
    public function show(Member $member)
    {
        $this->authorize('view members');

        $member->load([
            'membershipPlan',
            'transactions' => function ($q) {
                $q->latest()->take(20);
            },
            'checkins' => function ($q) {
                $q->orderBy('check_in_time', 'desc')->take(30);
            },
        ]);

        // Bangun data lengkap untuk Inertia
        $memberData = array_merge($member->toInertiaArray(), [
            'birth_date'      => $member->birth_date?->format('Y-m-d'),
            'card_printed_at' => $member->card_printed_at?->toIso8601String(),
            'member_type'     => $member->member_type,
            'membership_plan' => $member->membershipPlan ? [
                'id'    => $member->membershipPlan->id,
                'name'  => $member->membershipPlan->name,
                'type'  => $member->membershipPlan->type,
                'price' => (float) $member->membershipPlan->price,
            ] : ['id' => '', 'name' => 'No Plan', 'type' => '-', 'price' => 0],
            'transactions' => $member->transactions->map(fn($tx) => [
                'id'               => $tx->id,
                'transaction_code' => $tx->transaction_code,
                'type'             => $tx->type,
                'total_amount'     => (float) $tx->total_amount,
                'payment_method'   => $tx->payment_method,
                'status'           => $tx->status,
                'created_at'       => $tx->created_at->toIso8601String(),
                'paid_at'          => $tx->paid_at?->toIso8601String(),
            ])->values()->all(),
            'checkins' => $member->checkins->map(fn($c) => [
                'id'            => $c->id,
                'check_in_time' => $c->check_in_time instanceof \Carbon\Carbon
                    ? $c->check_in_time->toIso8601String()
                    : \Carbon\Carbon::parse($c->check_in_time)->toIso8601String(),
            ])->values()->all(),
        ]);

        return Inertia::render('Members/Show', [
            'member' => $memberData,
        ]);
    }


    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Member $member)
    {
        //
        $this->authorize('edit members');

        return Inertia::render('Members/Edit', [
            'member' => $member,
            'membershipPlans' => MembershipPlan::active()->get(),
            // 'trainers' => User::role('trainer')->get(),
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Member $member)
    {
        $this->authorize('edit members');

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:members,email,' . $member->id,
            'phone' => 'required|string',
            'gender' => 'required|in:laki-laki,perempuan',
            'address' => 'required|string',
            'membership_plan_id' => 'required|exists:membership_plans,id',
            'status' => 'required|in:active,inactive,suspended',
            'photo' => 'nullable|image|max:2048',
        ]);

        if ($request->hasFile('photo')) {
            // Delete old photo
            if ($member->photo) {
                Storage::disk('public')->delete($member->photo);
            }
            $validated['photo'] = $request->file('photo')->store('member-photos', 'public');
        }

        $member->update($validated);

        return redirect()->route('members.index')
            ->with('success', 'Member updated successfully!');
    }


    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Member $member)
    {
        $this->authorize('delete members');

        try {
            // Delete related QR code if exists
            if ($member->qr_code_path && Storage::disk('public')->exists($member->qr_code_path)) {
                Storage::disk('public')->delete($member->qr_code_path);
            }

            // Delete photo if exists
            if ($member->photo && Storage::disk('public')->exists($member->photo)) {
                Storage::disk('public')->delete($member->photo);
            }

            // Simpan reference ke user sebelum member dihapus
            $user = $member->user;

            $member->delete();

            // Hapus akun user jika ada
            if ($user) {
                $user->delete();
            }

            return back()->with('success', 'Member dan akun user berhasil dihapus');
        } catch (\Exception $e) {
            return back()->with('error', 'Gagal menghapus member: ' . $e->getMessage());
        }
    }
}
