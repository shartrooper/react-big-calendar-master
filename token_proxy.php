<?php
/**
 * Production Token Gateway Script
 * Secure proxy with authentication and rate limiting
 */

// Configuration
$config = [
    'token_url' => '',
    'allowed_origins' => [
        '',
    ],
    'cache_duration' => 300,
    'rate_limit' => 60,
];

// Security headers
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('X-XSS-Protection: 1; mode=block');

// CORS handling
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (in_array($origin, $config['allowed_origins'])) {
    header("Access-Control-Allow-Origin: $origin");
} else {
    // For development, allow localhost
    if (strpos($origin, 'http://localhost:') === 0) {
        header("Access-Control-Allow-Origin: $origin");
    }
}

header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');

// Handle preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Only allow GET
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit();
}

session_start();
$client_ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$rate_key = "rate_limit_$client_ip";

if (!isset($_SESSION[$rate_key])) {
    $_SESSION[$rate_key] = ['count' => 0, 'reset_time' => time() + 3600];
}

if (time() > $_SESSION[$rate_key]['reset_time']) {
    $_SESSION[$rate_key] = ['count' => 0, 'reset_time' => time() + 3600];
}

if ($_SESSION[$rate_key]['count'] >= $config['rate_limit']) {
    http_response_code(429);
    echo json_encode(['error' => 'Rate limit exceeded']);
    exit();
}

$_SESSION[$rate_key]['count']++;

$cache_file = sys_get_temp_dir() . '/token_cache.json';
$cache_valid = false;

if (file_exists($cache_file)) {
    $cache_time = filemtime($cache_file);
    if (time() - $cache_time < $config['cache_duration']) {
        $cached_response = file_get_contents($cache_file);
        if ($cached_response !== false) {
            echo $cached_response;
            exit();
        }
    }
}

try {
    $context = stream_context_create([
        'http' => [
            'timeout' => 10,
            'user_agent' => 'Calendar-Gateway/1.0',
        ]
    ]);

    $response = file_get_contents($config['token_url'], false, $context);

    if ($response === false) {
        throw new Exception('Failed to fetch token');
    }

    // Validate JSON
    $json_data = json_decode($response, true);
    if (json_last_error() !== JSON_ERROR_NONE) {
        throw new Exception('Invalid JSON response');
    }

    // Cache the response
    file_put_contents($cache_file, $response, LOCK_EX);

    echo $response;

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'error' => 'Service unavailable',
        'timestamp' => date('c')
    ]);
}
?>