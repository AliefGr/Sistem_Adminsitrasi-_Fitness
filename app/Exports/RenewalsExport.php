<?php

namespace App\Exports;

use App\Models\RenewalTransaction;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithStyles;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;
use Maatwebsite\Excel\Concerns\WithColumnWidths;
use Maatwebsite\Excel\Concerns\WithTitle;
use Carbon\Carbon;

class RenewalsExport implements FromCollection, WithHeadings, WithMapping, WithStyles, WithColumnWidths, WithTitle
{
    protected $renewals;
    protected $filters;

    public function __construct($renewals, $filters = [])
    {
        $this->renewals = $renewals;
        $this->filters = $filters;
    }

    public function collection()
    {
        return $this->renewals;
    }

    public function headings(): array
    {
        $filterText = [];
        if (!empty($this->filters['plan_id']) && $this->filters['plan_id'] !== 'all') {
            $filterText[] = "Plan ID: " . $this->filters['plan_id'];
        }
        if (!empty($this->filters['start_date'])) {
            $filterText[] = "Dari: " . $this->filters['start_date'];
        }
        if (!empty($this->filters['end_date'])) {
            $filterText[] = "Sampai: " . $this->filters['end_date'];
        }

        $filterString = !empty($filterText) ? " (" . implode(' | ', $filterText) . ")" : "";

        return [
            ['BANDY GYM - RENEWAL REPORT' . $filterString],
            ['Generated: ' . Carbon::now()->format('d/m/Y H:i')],
            [],
            [
                'Tanggal',
                'Jam',
                'Member Code',
                'Member Name',
                'Plan',
                'Old Expiry',
                'New Expiry',
                'Metode Bayar',
                'Status',
                'Invoice',
                'Staff',
                'Jumlah (Rp)',
            ]
        ];
    }

    public function map($renewal): array
    {
        return [
            $renewal->created_at->format('d/m/Y'),
            $renewal->created_at->format('H:i'),
            $renewal->member->member_code ?? '-',
            $renewal->member->name ?? 'Unknown',
            $renewal->plan->name ?? 'Unknown',
            $renewal->old_expiry_date?->format('d/m/Y'),
            $renewal->new_expiry_date?->format('d/m/Y'),
            $this->formatPaymentMethod($renewal->payment_method),
            ucfirst($renewal->status),
            $renewal->invoice_number,
            $renewal->staff->name ?? 'System',
            $renewal->amount,
        ];
    }

    private function formatPaymentMethod($method)
    {
        return match($method) {
            'midtrans' => 'Online',
            'cash' => 'Cash',
            'transfer' => 'Transfer',
            'qris' => 'QRIS',
            default => $method ?? 'Cash',
        };
    }

    public function styles(Worksheet $sheet)
    {
        $sheet->getStyle('A1')->getFont()->setBold(true)->setSize(16);
        $sheet->getStyle('A2')->getFont()->setItalic(true);
        
        $sheet->getStyle('A4:L4')->getFont()->setBold(true);
        $sheet->getStyle('A4:L4')->getFill()
            ->setFillType(\PhpOffice\PhpSpreadsheet\Style\Fill::FILL_SOLID)
            ->getStartColor()->setARGB('FFE0E0E0');
        
        $lastRow = $sheet->getHighestRow();
        $sheet->getStyle("A4:L{$lastRow}")->getBorders()->getAllBorders()
            ->setBorderStyle(\PhpOffice\PhpSpreadsheet\Style\Border::BORDER_THIN);
        
        $sheet->getStyle("L5:L{$lastRow}")->getNumberFormat()
            ->setFormatCode('"Rp" #,##0');
    }

    public function columnWidths(): array
    {
        return [
            'A' => 12, // Tanggal
            'B' => 8,  // Jam
            'C' => 15, // Member Code
            'D' => 25, // Member Name
            'E' => 15, // Plan
            'F' => 12, // Old Expiry
            'G' => 12, // New Expiry
            'H' => 12, // Metode
            'I' => 10, // Status
            'J' => 18, // Invoice
            'K' => 15, // Staff
            'L' => 15, // Jumlah
        ];
    }

    public function title(): string
    {
        return 'Renewal Report';
    }
}