<?php

namespace App\Http\Controllers;

use App\Models\Member;
use BaconQrCode\Encoder\QrCode as EncoderQrCode;
use Barryvdh\DomPDF\Facade\Pdf;
use Endroid\QrCode\Builder\Builder;
use Endroid\QrCode\Encoding\Encoding;
use Endroid\QrCode\ErrorCorrectionLevel;
use Endroid\QrCode\RoundBlockSizeMode;
use Endroid\QrCode\Writer\PngWriter;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use SimpleSoftwareIO\QrCode\Facades\QrCode;

class MemberCardController extends Controller
{
    use AuthorizesRequests;

    public function print(Member $member, Request $request)
{
    // Bypass authorization for the member themselves or those with 'print cards' permission
    if (auth()->user()->id !== $member->user_id) {
        $this->authorize('print cards');
    }
    
    // ========== FIX: Ensure member has member_code ==========
    if (empty($member->member_code)) {
        try {
            $member->member_code = $member->generateMemberCode();
            $member->save();
            \Log::info("Generated member_code for member {$member->id}: {$member->member_code}");
        } catch (\Exception $e) {
            \Log::error("Failed to generate member_code for member {$member->id}: " . $e->getMessage());
            // Fallback: use ID
            $member->member_code = "BG" . str_pad($member->id, 6, '0', STR_PAD_LEFT);
            $member->save();
        }
    }
    
    // ========== 1. LOAD RELATIONS ==========
    $member->load('membershipPlan', 'user');
    
    // ========== 2. SETUP PATHS & CONVERT TO BASE64 ==========
    $pathFront = public_path('images/member-card/front.png');
    $pathBack = public_path('images/member-card/back.png');
    
    // Cek jika background images ada
    if (!file_exists($pathFront)) {
        $pathFront = $this->createFallbackBackground('front');
    }
    
    if (!file_exists($pathBack)) {
        $pathBack = $this->createFallbackBackground('back');
    }

    // Convert to base64 for better compatibility with DomPDF
    $backgroundFront = 'data:image/png;base64,' . base64_encode(file_get_contents($pathFront));
    $backgroundBack = 'data:image/png;base64,' . base64_encode(file_get_contents($pathBack));
    
    // ========== 3. GENERATE QR CODE AS BASE64 ==========
    $qrCodeBase64 = $this->generateQRCodeBase64($member->member_code);
    
    // ========== 4. GET MEMBER PHOTO AS BASE64 ==========
    $photoBase64 = $this->getMemberPhotoBase64($member);
    
    // ========== 5. UPDATE PRINT STATUS ==========
    $member->update([
        'card_printed_at' => now(),
    ]);
    
    // ========== 6. PREPARE DATA FOR VIEW ==========
    $data = [
        'member' => $member,
        'backgroundFront' => $backgroundFront,
        'backgroundBack' => $backgroundBack,
        'qrCodeBase64' => $qrCodeBase64,
        'photoBase64' => $photoBase64,
        'printDate' => now()->format('d F Y H:i'),
    ];
    
    // ========== 7. GENERATE PDF ==========
    $pdf = Pdf::loadView('members.card', $data)
              ->setPaper([0, 0, 216, 136], 'landscape')
              ->setOption('dpi', 300)
              ->setOption('defaultFont', 'Arial')
              ->setOption('isHtml5ParserEnabled', true)
              ->setOption('isRemoteEnabled', true)
              ->setOption('isPhpEnabled', true);
    
    // ========== 8. RETURN PDF ==========
    $filename = "Kartu-Member-{$member->member_code}-" . date('Ymd-His') . ".pdf";
    
    if ($request->has('download')) {
        return $pdf->download($filename);
    }
    
    return $pdf->stream($filename);
}
    
    /**
     * Generate QR Code as base64 image
     */
    private function generateQRCodeBase64(string $memberCode): string
    {
        try {
            // Build QR code menggunakan Builder pattern (Endroid v4+)
            $builder = new Builder(
                writer: new PngWriter(),
                writerOptions: [],
                validateResult: false,
                data: $memberCode,
                encoding: new Encoding('UTF-8'),
                errorCorrectionLevel: ErrorCorrectionLevel::High,
                size: 250,
                margin: 10,
                roundBlockSizeMode: RoundBlockSizeMode::Margin
            );

            $result = $builder->build();

            // Get as base64
            return 'data:image/png;base64,' . base64_encode($result->getString());

        } catch (\Exception $e) {
            Log::error('QR Code generation failed: ' . $e->getMessage());

            // Fallback simple QR
            return $this->createSimpleTextQR($memberCode);
        }
    }

private function createSimpleTextQR(string $text): string
{
    $size = 250;
    $image = imagecreatetruecolor($size, $size);
    
    $white = imagecolorallocate($image, 255, 255, 255);
    $black = imagecolorallocate($image, 0, 0, 0);
    
    imagefill($image, 0, 0, $white);
    
    // Simple box pattern
    $boxSize = 20;
    for ($i = 0; $i < $size; $i += $boxSize) {
        for ($j = 0; $j < $size; $j += $boxSize) {
            if (($i / $boxSize + $j / $boxSize) % 2 == 0) {
                imagefilledrectangle($image, $i, $j, $i + $boxSize, $j + $boxSize, $black);
            }
        }
    }
    
    // Add text
    $text = substr($text, 0, 10);
    $font = 5;
    $textWidth = imagefontwidth($font) * strlen($text);
    $x = ($size - $textWidth) / 2;
    $y = $size / 2;
    
    imagestring($image, $font, $x, $y, $text, $white);
    
    ob_start();
    imagepng($image);
    $imageData = ob_get_clean();
    imagedestroy($image);
    
    return 'data:image/png;base64,' . base64_encode($imageData);
}
    
    /**
     * Convert member photo to base64 if exists
     */
    public function getMemberPhotoBase64(Member $member): ?string
    {
        // Cek field name yang digunakan di database
        $photoField = 'photo'; 
        
        if (empty($member->$photoField)) {
            return null;
        }
        
        // Cek beberapa kemungkinan path
        $possiblePaths = [
            storage_path('app/public/' . $member->$photoField),
            storage_path('app/' . $member->$photoField),
            public_path('storage/' . $member->$photoField),
            public_path($member->$photoField),
        ];
        
        foreach ($possiblePaths as $path) {
            if (file_exists($path)) {
                $imageData = file_get_contents($path);
                $mimeType = mime_content_type($path) ?: 'image/jpeg';
                
                return 'data:' . $mimeType . ';base64,' . base64_encode($imageData);
            }
        }
        
        return null;
    }
    
    /**
     * Create fallback background if images don't exist
     */
    private function createFallbackBackground(string $side): string
    {
        $width = 1024; // 85.6mm @ 300DPI = ~1024px
        $height = 648; // 53.98mm @ 300DPI = ~648px
        
        // Buat gambar dengan GD
        $image = imagecreatetruecolor($width, $height);
        
        // Warna berdasarkan side
        if ($side === 'front') {
            $bgColor = imagecolorallocate($image, 25, 100, 200); // Blue
            $textColor = imagecolorallocate($image, 255, 255, 255); // White
            $text = "BANDY GYM\nMEMBER CARD\n(FRONT)";
        } else {
            $bgColor = imagecolorallocate($image, 240, 240, 240); // Light gray
            $textColor = imagecolorallocate($image, 50, 50, 50); // Dark gray
            $text = "BANDY GYM\nMEMBER CARD\n(BACK)\nQR Code Location";
        }
        
        // Fill background
        imagefill($image, 0, 0, $bgColor);
        
        // Add text
        $lines = explode("\n", $text);
        $fontSize = 5;
        $y = 50;
        
        foreach ($lines as $line) {
            imagestring($image, $fontSize, 50, $y, $line, $textColor);
            $y += 30;
        }
        
        // Save temporary file
        $tempPath = storage_path('app/temp/card-bg-' . $side . '.png');
        imagepng($image, $tempPath);
        imagedestroy($image);
        
        return $tempPath;
    }
    
    /**
     * Preview member card in browser (tidak download)
     */
    public function preview(Member $member)
    {
        $this->authorize('print cards');
        
        $member->load('membershipPlan');
        
        // Setup background images
        $pathFront = public_path('images/member-card/front.png');
        $pathBack = public_path('images/member-card/back.png');
        
        if (!file_exists($pathFront)) $pathFront = $this->createFallbackBackground('front');
        if (!file_exists($pathBack)) $pathBack = $this->createFallbackBackground('back');
        
        $backgroundFront = 'data:image/png;base64,' . base64_encode(file_get_contents($pathFront));
        $backgroundBack = 'data:image/png;base64,' . base64_encode(file_get_contents($pathBack));
        
        $qrCodeBase64 = $this->generateQRCodeBase64($member->member_code);
        $photoBase64 = $this->getMemberPhotoBase64($member);
        
        return view('members.card', [
            'member' => $member,
            'qrCodeBase64' => $qrCodeBase64,
            'photoBase64' => $photoBase64,
            'backgroundFront' => $backgroundFront,
            'backgroundBack' => $backgroundBack,
            'printDate' => now()->format('d F Y H:i'),
        ]);
    }
    /**
       * Display a listing of the resource.
    */
    public function index()
    {
        //
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        //
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }
}