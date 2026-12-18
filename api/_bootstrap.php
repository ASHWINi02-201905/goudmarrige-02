<?php
/* Shared helpers for the payment API. PHP 7.4+, needs the curl and pdo_sqlite extensions. */
if (!defined('GM_API')) { http_response_code(404); exit; }

define('GM_ROOT', dirname(__DIR__));

function out(array $data, int $code = 200) {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}
function fail(string $msg, int $code = 400) { out(['error' => $msg], $code); }

set_exception_handler(function ($e) {
    error_log('[goud-marriage] ' . $e);
    if (!headers_sent()) { fail('Something went wrong. Please try again later.', 500); }
});

function cfg(string $key, $default = null) {
    static $c = null;
    if ($c === null) {
        $f = GM_ROOT . '/config/config.php';
        $c = is_file($f) ? (array) require $f : [];
    }
    return $c[$key] ?? $default;
}
function plans(): array { return require GM_ROOT . '/config/plans.php'; }

function require_post() {
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { header('Allow: POST'); fail('Method not allowed.', 405); }
}
function json_body(): array {
    $raw = file_get_contents('php://input', false, null, 0, 20000);
    $d = json_decode((string) $raw, true);
    if (!is_array($d)) { fail('Bad request.'); }
    return $d;
}

function keys_ready(): bool {
    return preg_match('/^rzp_(test|live)_[A-Za-z0-9]+$/', (string) cfg('razorpay_key_id', '')) === 1
        && strlen((string) cfg('razorpay_key_secret', '')) >= 10;
}

/* Calls the Razorpay REST API. Returns [http_status, decoded_json]. */
function rzp(string $method, string $path, ?array $body = null): array {
    $ch = curl_init(rtrim((string) cfg('razorpay_api_base', 'https://api.razorpay.com/v1'), '/') . $path);
    $opt = [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 20,
        CURLOPT_CONNECTTIMEOUT => 8,
        CURLOPT_USERPWD => cfg('razorpay_key_id') . ':' . cfg('razorpay_key_secret'),
        CURLOPT_CUSTOMREQUEST => $method,
    ];
    if ($body !== null) {
        $opt[CURLOPT_POSTFIELDS] = json_encode($body);
        $opt[CURLOPT_HTTPHEADER] = ['Content-Type: application/json'];
    }
    curl_setopt_array($ch, $opt);
    $res = curl_exec($ch);
    $code = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    if ($res === false) { error_log('[goud-marriage] curl: ' . curl_error($ch)); }
    curl_close($ch);
    $j = json_decode((string) $res, true);
    return [$code, is_array($j) ? $j : []];
}

function db(): PDO {
    static $pdo = null;
    if ($pdo) { return $pdo; }
    $dir = (string) cfg('data_dir', GM_ROOT . '/data');
    if (!is_dir($dir)) { mkdir($dir, 0750, true); }
    $pdo = new PDO('sqlite:' . $dir . '/gm.sqlite');
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->exec('PRAGMA busy_timeout=5000');
    $pdo->exec('CREATE TABLE IF NOT EXISTS orders(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_id TEXT UNIQUE NOT NULL,
        plan TEXT NOT NULL,
        duration TEXT NOT NULL,
        amount INTEGER NOT NULL,
        currency TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT "created",
        payment_id TEXT,
        email TEXT,
        contact TEXT,
        created_at TEXT NOT NULL,
        paid_at TEXT)');
    return $pdo;
}

function find_order(string $orderId) {
    $s = db()->prepare('SELECT * FROM orders WHERE order_id = ?');
    $s->execute([$orderId]);
    return $s->fetch(PDO::FETCH_ASSOC) ?: null;
}
/* Safe to call more than once (the browser and the webhook can both report the same payment). */
function mark_paid(string $orderId, string $paymentId, $email = null, $contact = null) {
    $s = db()->prepare('UPDATE orders SET status="paid", payment_id=?, email=COALESCE(?,email), contact=COALESCE(?,contact),
        paid_at=COALESCE(paid_at,?) WHERE order_id=?');
    $s->execute([$paymentId, $email, $contact, gmdate('c'), $orderId]);
}
