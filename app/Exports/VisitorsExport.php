<?php

namespace App\Exports;

use App\Models\DailyVisitor;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithStyles;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;
use Maatwebsite\Excel\Concerns\WithColumnWidths;
use Maatwebsite\Excel\Concerns\WithTitle;
use Carbon\Carbon;

class VisitorsExport implements FromCollection, WithHeadings, WithMapping, WithStyles, WithColumnWidths, WithTitle
{
    protected $visitors;
    protected $filters;

    public function __construct($visitors, $filters = [])
    {
        $this->visitors = $visitors;
        $this->filters = $filters;
    }

    public function collection()
    {
        return $this->visitors;
    }

    public function headings(): array
    {
        $filterText = [];
        if (!empty($this->filters['type']) && $this->filters['type'] !== 'all') {
            $filterText[] = "Tipe: " . $this->filters['type'];
        }
        if (!empty($this->filters['start_date'])) {
            $filterText[] = "Dari: " . $this->filters['start_date'];
        }
        if (!empty($this->filters['end_date'])) {
            $filterText[] = "Sampai: " . $this->filters['end_date'];
        }

        $filterString = !empty($filterText) ? " (" . implode(' | ', $filterText) . ")" : "";

        return [
            ['BANDY GYM - VISITOR REPORT' . $filterString],
            ['Generated: ' . Carbon::now()->format('d/m/Y H:i')],
            [],
            [
                'Tanggal',
                'Jam',
                'Nama Visitor',
                'Tipe',
                'Metode Bayar',
                'Nomor Receipt',
                'Staff',
                'Jumlah (Rp)',
            ]
        ];
    }

    public function map($visitor): array
    {
        return [
            $visitor->created_at->format('d/m/Y'),
            $visitor->created_at->format('H:i'),
            $visitor->visitor_name,
            ucfirst($visitor->visitor_type),
            $this->formatPaymentMethod($visitor->payment_method),
            $visitor->receipt_number,
            $visitor->staff->name ?? 'System',
            $visitor->price,
        ];
    }

    private function formatPaymentMethod($method)
    {
        return match($method) {
            'midtrans' => 'Online',
            'cash' => 'Cash',
            'qris' => 'QRIS',
            default => $method ?? 'Cash',
        };
    }

    public function styles(Worksheet $sheet)
    {
        $sheet->getStyle('A1')->getFont()->setBold(true)->setSize(16);
        $sheet->getStyle('A2')->getFont()->setItalic(true);
        
        $sheet->getStyle('A4:H4')->getFont()->setBold(true);
        $sheet->getStyle('A4:H4')->getFill()
            ->setFillType(\PhpOffice\PhpSpreadsheet\Style\Fill::FILL_SOLID)
            ->getStartColor()->setARGB('FFE0E0E0');
        
        $lastRow = $sheet->getHighestRow();
        $sheet->getStyle("A4:H{$lastRow}")->getBorders()->getAllBorders()
            ->setBorderStyle(\PhpOffice\PhpSpreadsheet\Style\Border::BORDER_THIN);
        
        $sheet->getStyle("H5:H{$lastRow}")->getNumberFormat()
            ->setFormatCode('"Rp" #,##0');
    }

    public function columnWidths(): array
    {
        return [
            'A' => 12, // Tanggal
            'B' => 8,  // Jam
            'C' => 25, // Nama
            'D' => 12, // Tipe
            'E' => 15, // Metode
            'F' => 18, // Receipt
            'G' => 15, // Staff
            'H' => 15, // Jumlah
        ];
    }

    public function title(): string
    {
        return 'Visitor Report';
    }
}