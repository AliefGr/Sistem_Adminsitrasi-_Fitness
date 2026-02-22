<?php

namespace App\Exports;

use App\Models\Member;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithStyles;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;
use Maatwebsite\Excel\Concerns\WithColumnWidths;
use Maatwebsite\Excel\Concerns\WithTitle;
use Carbon\Carbon;

class MembersExport implements FromCollection, WithHeadings, WithMapping, WithStyles, WithColumnWidths, WithTitle
{
    protected $members;
    protected $filters;

    public function __construct($members, $filters = [])
    {
        $this->members = $members;
        $this->filters = $filters;
    }

    public function collection()
    {
        return $this->members;
    }

    public function headings(): array
    {
        $filterText = [];
        if (!empty($this->filters['status']) && $this->filters['status'] !== 'all') {
            $filterText[] = "Status: " . $this->filters['status'];
        }
        if (!empty($this->filters['start_date'])) {
            $filterText[] = "Dari: " . $this->filters['start_date'];
        }
        if (!empty($this->filters['end_date'])) {
            $filterText[] = "Sampai: " . $this->filters['end_date'];
        }

        $filterString = !empty($filterText) ? " (" . implode(' | ', $filterText) . ")" : "";

        return [
            ['BANDY GYM - MEMBER REPORT' . $filterString],
            ['Generated: ' . Carbon::now()->format('d/m/Y H:i')],
            [],
            [
                'Member Code',
                'Nama',
                'Email',
                'Telepon',
                'Paket',
                'Status',
                'Tanggal Join',
                'Tanggal Expired',
                'Sisa Hari',
            ]
        ];
    }

    public function map($member): array
    {
        $daysRemaining = $member->membership_expiry 
            ? Carbon::now()->diffInDays($member->membership_expiry, false) 
            : null;

        $daysText = $daysRemaining !== null 
            ? ($daysRemaining > 0 ? $daysRemaining . ' hari' : ($daysRemaining == 0 ? 'Hari ini' : 'Expired'))
            : '-';

        return [
            $member->member_code,
            $member->name,
            $member->email,
            $member->phone,
            $member->membershipPlan->name ?? 'N/A',
            ucfirst($member->status),
            $member->join_date->format('d/m/Y'),
            $member->membership_expiry ? $member->membership_expiry->format('d/m/Y') : '-',
            $daysText,
        ];
    }

    public function styles(Worksheet $sheet)
    {
        // Style untuk judul
        $sheet->getStyle('A1')->getFont()->setBold(true)->setSize(16);
        $sheet->getStyle('A2')->getFont()->setItalic(true);
        
        // Style untuk header tabel
        $sheet->getStyle('A4:I4')->getFont()->setBold(true);
        $sheet->getStyle('A4:I4')->getFill()
            ->setFillType(\PhpOffice\PhpSpreadsheet\Style\Fill::FILL_SOLID)
            ->getStartColor()->setARGB('FFE0E0E0');
        
        // Border untuk seluruh tabel
        $lastRow = $sheet->getHighestRow();
        $sheet->getStyle("A4:I{$lastRow}")->getBorders()->getAllBorders()
            ->setBorderStyle(\PhpOffice\PhpSpreadsheet\Style\Border::BORDER_THIN);
        
        // Style untuk status
        for ($row = 5; $row <= $lastRow; $row++) {
            $status = $sheet->getCell("F{$row}")->getValue();
            if ($status == 'Active') {
                $sheet->getStyle("F{$row}")->getFont()->getColor()->setARGB('FF22c55e');
            } elseif ($status == 'Expired') {
                $sheet->getStyle("F{$row}")->getFont()->getColor()->setARGB('FFef4444');
            } elseif ($status == 'Pending') {
                $sheet->getStyle("F{$row}")->getFont()->getColor()->setARGB('FFeab308');
            }
        }
    }

    public function columnWidths(): array
    {
        return [
            'A' => 15, // Code
            'B' => 25, // Nama
            'C' => 30, // Email
            'D' => 15, // Telepon
            'E' => 20, // Paket
            'F' => 12, // Status
            'G' => 15, // Join Date
            'H' => 15, // Expiry Date
            'I' => 12, // Sisa Hari
        ];
    }

    public function title(): string
    {
        return 'Member Report';
    }
}