<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\FcRule;
use App\Services\ActivityLogger;
use Illuminate\Http\Request;
use Inertia\Inertia;

class FcRuleController extends Controller
{
    public function index()
    {
        $rules = FcRule::orderBy('kode_rule')->get()->map(fn($r) => [
            'id'           => $r->id,
            'kode_rule'    => $r->kode_rule,
            'tujuan'       => $r->tujuan,
            'tujuan_label' => $r->tujuan_label,
            'level'        => $r->level,
            'level_label'  => $r->level_label,
            'hari_min'     => $r->hari_min,
            'hari_max'     => $r->hari_max,
            'hari_range'   => $r->hari_range,
            'nama_program' => $r->nama_program,
            'deskripsi'    => $r->deskripsi,
            'is_active'    => $r->is_active,
        ]);

        return Inertia::render('Admin/FcRule/Index', [
            'rules'       => $rules,
            'breadcrumbs' => [
                ['title' => 'Dashboard', 'href' => '/dashboard'],
                ['title' => 'FC Rules', 'href' => '/admin/fc-rules'],
            ],
        ]);
    }

    public function create()
    {
        return Inertia::render('Admin/FcRule/Create', [
            'breadcrumbs' => [
                ['title' => 'Dashboard', 'href' => '/dashboard'],
                ['title' => 'FC Rules', 'href' => '/admin/fc-rules'],
                ['title' => 'Tambah Rule', 'href' => '/admin/fc-rules/create'],
            ],
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'kode_rule'    => ['required', 'string', 'max:10', 'unique:fc_rules,kode_rule'],
            'tujuan'       => ['required', 'in:turun_bb,naik_otot,jaga_kebugaran'],
            'level'        => ['required', 'in:pemula,menengah,mahir,semua'],
            'hari_min'     => ['required', 'integer', 'min:1', 'max:7'],
            'hari_max'     => ['required', 'integer', 'min:1', 'max:7', 'gte:hari_min'],
            'nama_program' => ['required', 'string', 'max:255'],
            'deskripsi'    => ['nullable', 'string'],
            'is_active'    => ['boolean'],
        ]);

        $rule = FcRule::create($data);

        ActivityLogger::log('create', 'workout', "Menambahkan FC Rule: {$rule->kode_rule} - {$rule->nama_program}", $rule);

        return redirect()->route('admin.fc-rules.index')
            ->with('success', "Rule {$rule->kode_rule} berhasil ditambahkan.");
    }

    public function edit(FcRule $fcRule)
    {
        return Inertia::render('Admin/FcRule/Edit', [
            'rule'        => $fcRule,
            'breadcrumbs' => [
                ['title' => 'Dashboard', 'href' => '/dashboard'],
                ['title' => 'FC Rules', 'href' => '/admin/fc-rules'],
                ['title' => "Edit {$fcRule->kode_rule}", 'href' => "/admin/fc-rules/{$fcRule->id}/edit"],
            ],
        ]);
    }

    public function update(Request $request, FcRule $fcRule)
    {
        $data = $request->validate([
            'kode_rule'    => ['required', 'string', 'max:10', "unique:fc_rules,kode_rule,{$fcRule->id}"],
            'tujuan'       => ['required', 'in:turun_bb,naik_otot,jaga_kebugaran'],
            'level'        => ['required', 'in:pemula,menengah,mahir,semua'],
            'hari_min'     => ['required', 'integer', 'min:1', 'max:7'],
            'hari_max'     => ['required', 'integer', 'min:1', 'max:7', 'gte:hari_min'],
            'nama_program' => ['required', 'string', 'max:255'],
            'deskripsi'    => ['nullable', 'string'],
            'is_active'    => ['boolean'],
        ]);

        $fcRule->update($data);

        ActivityLogger::log('update', 'workout', "Update FC Rule: {$fcRule->kode_rule} - {$fcRule->nama_program}", $fcRule);

        return redirect()->route('admin.fc-rules.index')
            ->with('success', "Rule {$fcRule->kode_rule} berhasil diperbarui.");
    }

    public function destroy(FcRule $fcRule)
    {
        ActivityLogger::log('delete', 'workout', "Hapus FC Rule: {$fcRule->kode_rule}", $fcRule);
        $fcRule->delete();

        return redirect()->route('admin.fc-rules.index')
            ->with('success', "Rule {$fcRule->kode_rule} berhasil dihapus.");
    }
}
