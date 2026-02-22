<?php

namespace App\Exports;

use App\Models\Transaction;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithStyles;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;
use Maatwebsite\Excel\Concerns\WithColumnWidths;
use Maatwebsite\Excel\Concerns\WithTitle;

class TransactionsExport implements FromCollection, WithHeadings, WithMapping, WithStyles, WithColumnWidths, WithTitle
{
    protected $transactions;
    protected $startDate;
    protected $endDate;

    public function __construct($transactions, $startDate, $endDate)
    {
        $this->transactions = $transactions;
        $this->startDate = $startDate;
        $this->endDate = $endDate;
    }

    public function collection()
    {
        return $this->transactions;
    }

    public function headings(): array
    {
        return [
            ['BANDY GYM - REVENUE REPORT'],
            ["Periode: {$this->startDate} s/d {$this->endDate}"],
            [],
            [
                'Tanggal',
                'Invoice',
                'Customer',
                'Tipe',
                'Metode Bayar',
                'Status',
                'Jumlah (Rp)',
            ]
        ];
    }

    public function map($transaction): array
    {
        return [
            $transaction->created_at->format('d/m/Y H:i'),
            $transaction->transaction_code,
            $transaction->member->name ?? $transaction->dailyVisitor->visitor_name ?? 'Guest',
            $this->formatType($transaction->type),
            $this->formatPaymentMethod($transaction->payment_method),
            $transaction->status,
            $transaction->total_amount,
        ];
    }

    public function styles(Worksheet $sheet)
    {
        // Style untuk judul
        $sheet->getStyle('A1')->getFont()->setBold(true)->setSize(16);
        $sheet->getStyle('A2')->getFont()->setItalic(true);
        
        // Style untuk header tabel
        $sheet->getStyle('A4:G4')->getFont()->setBold(true);
        $sheet->getStyle('A4:G4')->getFill()
            ->setFillType(\PhpOffice\PhpSpreadsheet\Style\Fill::FILL_SOLID)
            ->getStartColor()->setARGB('FFE0E0E0');
        
        // Border untuk seluruh tabel
        $lastRow = $sheet->getHighestRow();
        $sheet->getStyle("A4:G{$lastRow}")->getBorders()->getAllBorders()
            ->setBorderStyle(\PhpOffice\PhpSpreadsheet\Style\Border::BORDER_THIN);
        
        // Format kolom jumlah sebagai currency
        $sheet->getStyle("G5:G{$lastRow}")->getNumberFormat()
            ->setFormatCode('"Rp" #,##0');
    }

    public function columnWidths(): array
    {
        return [
            'A' => 18, // Tanggal
            'B' => 20, // Invoice
            'C' => 25, // Customer
            'D' => 15, // Tipe
            'E' => 15, // Metode
            'F' => 12, // Status
            'G' => 18, // Jumlah
        ];
    }

    public function title(): string
    {
        return 'Revenue Report';
    }

    private function formatType($type)
    {
        return match($type) {
            'member_registration' => 'Registrasi',
            'member_renewal' => 'Perpanjangan',
            'daily_visitor' => 'Visitor',
            default => $type,
        };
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
}