<?php

namespace App\Http\Controllers;

use App\Models\MembershipPlan;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\Request;
use Inertia\Inertia;

class MembershipPlanController extends Controller
{
    use AuthorizesRequests;

    public function index()
    {
        $this->authorize('view membership_plans');

        $plans = MembershipPlan::withCount('members')
            ->orderBy('type')
            ->orderBy('price')
            ->get();

        return Inertia::render('MembershipPlans/Index', [
            'plans'   => $plans,
            'success' => session('success'),
            'error'   => session('error'),
        ]);
    }

    public function create()
    {
        $this->authorize('create membership_plans');

        return Inertia::render('MembershipPlans/Create');
    }

    public function store(Request $request)
    {
        $this->authorize('create membership_plans');

        $validated = $request->validate([
            'name'          => 'required|string|max:255',
            'type'          => 'required|in:daily,monthly,quarterly,yearly',
            'price'         => 'required|numeric|min:0',
            'duration_days' => 'required|integer|min:1',
            'features'      => 'nullable|string',
            'is_active'     => 'boolean',
        ]);

        MembershipPlan::create($validated);

        return redirect()->route('membership-plans.index')
            ->with('success', 'Paket membership berhasil dibuat!');
    }

    public function edit(MembershipPlan $membershipPlan)
    {
        $this->authorize('edit membership_plans');

        return Inertia::render('MembershipPlans/Edit', [
            'plan' => $membershipPlan,
        ]);
    }

    public function update(Request $request, MembershipPlan $membershipPlan)
    {
        $this->authorize('edit membership_plans');

        $validated = $request->validate([
            'name'          => 'required|string|max:255',
            'type'          => 'required|in:daily,monthly,quarterly,yearly',
            'price'         => 'required|numeric|min:0',
            'duration_days' => 'required|integer|min:1',
            'features'      => 'nullable|string',
            'is_active'     => 'boolean',
        ]);

        $membershipPlan->update($validated);

        return redirect()->route('membership-plans.index')
            ->with('success', 'Paket membership berhasil diperbarui!');
    }

    public function toggleActive(MembershipPlan $membershipPlan)
    {
        $this->authorize('edit membership_plans');

        $membershipPlan->update(['is_active' => !$membershipPlan->is_active]);

        $status = $membershipPlan->is_active ? 'diaktifkan' : 'dinonaktifkan';

        return back()->with('success', "Paket \"{$membershipPlan->name}\" berhasil {$status}.");
    }

    public function destroy(MembershipPlan $membershipPlan)
    {
        $this->authorize('delete membership_plans');

        if ($membershipPlan->members()->exists()) {
            return back()->with('error', 'Tidak bisa menghapus paket yang masih memiliki member aktif.');
        }

        $name = $membershipPlan->name;
        $membershipPlan->delete();

        return redirect()->route('membership-plans.index')
            ->with('success', "Paket \"{$name}\" berhasil dihapus.");
    }
}