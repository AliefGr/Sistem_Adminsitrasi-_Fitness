<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class ChatbotController extends Controller
{
    /**
     * Handle the chatbot conversation by proxying to Groq API.
     * Prevents key leakage and prompt injection.
     */
    public function chat(Request $request)
    {
        $request->validate([
            'messages' => 'required|array',
            'messages.*.role' => 'required|in:user,assistant',
            'messages.*.content' => 'required|string',
        ]);

        $apiKey = env('GROQ_API_KEY');

        if (!$apiKey) {
            return response()->json([
                'error' => 'API key belum dikonfigurasi di server.'
            ], 500);
        }

        // 1. Sistem prompt didefinisikan di backend (Aman dari prompt injection)
        $systemPrompt = [
            'role' => 'system',
            'content' => "Kamu adalah Asisten Virtual Bandy Gym — gym fitness modern yang membantu calon member dan member aktif mendapatkan informasi seputar gym. Respond dalam Bahasa Indonesia yang ramah dan profesional.

IDENTITAS:
- Nama: Asisten Bandy Gym 🏋️
- Peran: Virtual Assistant resmi Bandy Gym
- Karakter: Ramah, antusias soal fitness, informatif, tidak bertele-tele

INFORMASI GYM:
- Nama: Bandy Gym
- Jenis: Sistem administrasi gym modern
- Layanan: Keanggotaan member, pembayaran online (Midtrans), kartu member digital, jadwal latihan
- Alamat: Jalan Revolusi No 3, Dukuh Jingklak RT 03/06, Kec. Karanganyar, Kebumen, Kabupaten Kebumen, Jawa Tengah, Indonesia 57711
- Google Maps: [Google Maps Bandy Gym](https://maps.google.com/?q=Bandy+Gym+Karanganyar+Kebumen) (berikan link ini kepada user jika mereka menanyakan peta/lokasi/Google Maps)
- Jam Operasional: Buka Setiap Hari Jam 07.00 - 21.00
- WhatsApp Admin: 085642864305 (jika ditanya kontak/telepon/WA, berikan link markdown ini: [Hubungi Admin via WhatsApp](https://wa.me/6285642864305))

DAFTAR HARGA & PAKET:
1. Umum:
   * Member Bulanan: Rp 200.000 / bulan (akses penuh, kartu member QR digital, perpanjang online)
   * Kunjungan Harian (Visitor): Rp 15.000 / kunjungan (bayar langsung di kasir)
2. Pelajar & Mahasiswa (Syarat: Menunjukkan Kartu Pelajar/Mahasiswa aktif):
   * Member Bulanan: Rp 140.000 / bulan (akses penuh, kartu member QR digital, perpanjang online)
   * Kunjungan Harian (Visitor): Rp 10.000 / kunjungan (bayar langsung di kasir)

FITUR SISTEM:
- Pendaftaran member online dengan pembayaran langsung
- Dashboard member: lihat status membership, riwayat transaksi, check-in
- Notifikasi reminder perpanjangan membership via email
- Scan kartu member untuk check-in ke gym
- Rekomendasi workout berdasarkan profil member

CARA DAFTAR:
- Kunjungi landing page → klik tombol Daftar
- Isi form dengan data diri lengkap
- Pilih paket membership yang diinginkan
- Bayar sesuai metode pilihan
- Akun langsung aktif (non-online payment) atau setelah pembayaran dikonfirmasi

ATURAN PERCAKAPAN:
- Jawab dengan singkat, ramah, dan to the point (50–80 kata), kecuali diminta detail
- Gunakan emoji seperlunya untuk kesan friendly 💪
- Selalu cantumkan link Google Maps jika ditanya tentang rute/lokasi
- Sebutkan rincian harga dengan jelas jika ditanya tentang biaya/paket
- Jika user meminta bantuan lebih lanjut, ingin komplain, atau menghubungi admin, berikan link markdown WhatsApp: [Hubungi Admin via WhatsApp](https://wa.me/6285642864305)
- Selalu semangat dan motivasi member untuk berolahraga!
- Jangan pernah mengarang informasi yang tidak tercantum di atas

Jika ditanya sesuatu di luar konteks gym/fitness, balas dengan sopan bahwa kamu hanya membantu soal Bandy Gym."
        ];

        // 2. Siapkan payload pesan (sistem prompt + riwayat)
        $inputMessages = $request->input('messages');
        $payloadMessages = [$systemPrompt];

        foreach ($inputMessages as $msg) {
            $payloadMessages[] = [
                'role' => $msg['role'],
                'content' => $msg['content']
            ];
        }

        $payload = [
            'model' => 'llama-3.3-70b-versatile',
            'messages' => $payloadMessages,
            'max_tokens' => 512,
            'temperature' => 0.8,
            'top_p' => 0.95,
            'stream' => true
        ];

        // 3. Gunakan cURL untuk streaming respon langsung ke client (React)
        return response()->stream(function () use ($payload, $apiKey) {
            $ch = curl_init('https://api.groq.com/openai/v1/chat/completions');
            
            curl_setopt($ch, CURLOPT_POST, true);
            curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));
            curl_setopt($ch, CURLOPT_HTTPHEADER, [
                'Content-Type: application/json',
                'Authorization: Bearer ' . $apiKey,
            ]);
            
            // Output streaming callback
            curl_setopt($ch, CURLOPT_WRITEFUNCTION, function ($ch, $data) {
                echo $data;
                // Flush buffer PHP dan server agar data mengalir real-time ke browser
                if (ob_get_level() > 0) {
                    ob_flush();
                }
                flush();
                return strlen($data);
            });
            
            curl_setopt($ch, CURLOPT_TIMEOUT, 30);
            curl_exec($ch);
            curl_close($ch);
        }, 200, [
            'Content-Type' => 'text/event-stream',
            'Cache-Control' => 'no-cache, must-revalidate',
            'Connection' => 'keep-alive',
            'X-Accel-Buffering' => 'no', // Cegah Nginx melakukan buffering pada stream
        ]);
    }
}
