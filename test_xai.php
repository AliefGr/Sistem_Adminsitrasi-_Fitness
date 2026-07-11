<?php
$apiKey = 'xai-fSBbs6guGPqYdl1Mq1K282GokHppvVKrjusgC5nWNwOQpYmf1h1sNfaXUtgAEATUbKzWJNSZOW76woTb';

$ch = curl_init('https://api.x.ai/v1/models');
curl_setopt($ch, CURLOPT_HTTPHEADER, ['Authorization: Bearer ' . $apiKey]);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_TIMEOUT, 15);
$response = curl_exec($ch);
$code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

echo "HTTP: $code\n";
echo $response . "\n";
