<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreWorkoutProfileRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'tujuan'        => ['required', 'in:turun_bb,naik_otot,jaga_kebugaran'],
            'level'         => ['required', 'in:pemula,menengah,mahir'],
            'usia'          => ['required', 'integer', 'min:10', 'max:100'],
            'berat_badan'   => ['required', 'numeric', 'min:30', 'max:300'],
            'tinggi_badan'  => ['required', 'numeric', 'min:100', 'max:250'],
            'hari_tersedia' => ['required', 'integer', 'min:2', 'max:5'],
        ];
    }

    public function messages(): array
    {
        return [
            'tujuan.required'        => 'Tujuan latihan harus dipilih.',
            'tujuan.in'              => 'Pilih tujuan yang valid.',
            'level.required'         => 'Level kebugaran harus dipilih.',
            'level.in'               => 'Pilih level yang valid.',
            'usia.required'          => 'Usia harus diisi.',
            'usia.integer'           => 'Usia harus berupa angka.',
            'usia.min'               => 'Usia minimal 10 tahun.',
            'usia.max'               => 'Usia maksimal 100 tahun.',
            'berat_badan.required'   => 'Berat badan harus diisi.',
            'berat_badan.numeric'    => 'Berat badan harus berupa angka.',
            'berat_badan.min'        => 'Berat badan minimal 30 kg.',
            'berat_badan.max'        => 'Berat badan maksimal 300 kg.',
            'tinggi_badan.required'  => 'Tinggi badan harus diisi.',
            'tinggi_badan.numeric'   => 'Tinggi badan harus berupa angka.',
            'tinggi_badan.min'       => 'Tinggi badan minimal 100 cm.',
            'tinggi_badan.max'       => 'Tinggi badan maksimal 250 cm.',
            'hari_tersedia.required' => 'Jumlah hari latihan harus dipilih.',
            'hari_tersedia.integer'  => 'Jumlah hari harus berupa angka.',
            'hari_tersedia.min'      => 'Minimal 2 hari latihan per minggu.',
            'hari_tersedia.max'      => 'Maksimal 5 hari latihan per minggu.',
        ];
    }
}
