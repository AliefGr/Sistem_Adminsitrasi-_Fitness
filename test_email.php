<?php

require __DIR__.'/vendor/autoload.php';

$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Mail\UserCreatedMail;
use App\Models\User;
use Illuminate\Support\Facades\Mail;

// Cari user pertama yang bukan member
$user = User::whereHas('roles', fn($q) => $q->whereIn('name', ['admin', 'super-admin']))->first();

if (!$user) {
    $user = User::first();
}

echo "Kirim ke email: nizamhappy30@gmail.com\n";
echo "User: " . $user->name . " (" . $user->email . ")\n\n";

try {
    Mail::to('nizamhappy30@gmail.com')->send(new UserCreatedMail($user, 'ContohPassword123'));
    echo "✅ SUKSES: Email berhasil dikirim!\n";
    echo "Cek inbox nizamhappy30@gmail.com\n";
} catch (\Exception $e) {
    echo "❌ GAGAL: " . $e->getMessage() . "\n";
}
