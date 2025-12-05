<?php

namespace App\Http\Controllers;

use App\Models\Member;
use App\Models\MembershipPlan;
use App\Models\User;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\Request;
use Inertia\Inertia;

class MemberController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    use AuthorizesRequests;
    public function index()
    {
        //
         $this->authorize('view members');
        
        // $members = Member::with(['membershipPlan', 'trainer'])
        //     ->latest()
        //     ->paginate(10);
        $members = Member::with('membershipPlan')->latest()->paginate(10);

        return Inertia::render('Members/Index', [
            'members' => $members,
        ]);
       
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
            // 'payments' => function($query) {
            //     $query->latest()->take(10);
            // },
            // 'attendances' => function($query) {
            //     $query->latest()->take(10);
            // }
        ]);

        return Inertia::render('Members/Show', [
            'member' => $member,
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
            'trainers' => User::role('trainer')->get(),
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Member $member)
    {
        //
          $this->authorize('edit members');
        
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:members,email,' . $member->id,
            'phone' => 'required|string',
            'birth_date' => 'required|date',
            'gender' => 'required|in:male,female',
            'address' => 'required|string',
            'membership_plan_id' => 'required|exists:membership_plans,id',
            'trainer_id' => 'nullable|exists:users,id',
            'status' => 'required|in:active,inactive,suspended',
        ]);

        $member->update($validated);

        return redirect()->route('members.index')
            ->with('success', 'Member updated successfully!');
    }


    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }
}
