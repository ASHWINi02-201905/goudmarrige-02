<?php
/* Admin: sign in, see every membership order and payment, download CSV. Password hash lives in config/config.php. */
define('GM_API', 1);
require __DIR__ . '/../api/_bootstrap.php';
set_exception_handler(function ($e) { error_log('[goud-marriage] ' . $e); http_response_code(500); echo 'Something went wrong.'; });

header('Cache-Control: no-store');
header('X-Robots-Tag: noindex, nofollow');
header('X-Frame-Options: DENY');
header("Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'");
session_set_cookie_params(['httponly' => true, 'samesite' => 'Strict', 'secure' => !empty($_SERVER['HTTPS'])]);
session_start();
if (empty($_SESSION['csrf'])) { $_SESSION['csrf'] = bin2hex(random_bytes(16)); }
$csrf = $_SESSION['csrf'];
$h = function ($s) { return htmlspecialchars((string) $s, ENT_QUOTES, 'UTF-8'); };
$hash = (string) cfg('admin_password_hash', '');
$err = '';

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
    if (!hash_equals($csrf, (string) ($_POST['csrf'] ?? ''))) { http_response_code(400); exit('Bad request.'); }
    if (($_POST['do'] ?? '') === 'logout') {
        $_SESSION = []; session_destroy(); header('Location: ./'); exit;
    }
    if (($_POST['do'] ?? '') === 'login') {
        if ($hash !== '' && password_verify((string) ($_POST['password'] ?? ''), $hash)) {
            session_regenerate_id(true);
            $_SESSION['admin'] = true;
            $_SESSION['csrf'] = bin2hex(random_bytes(16));
            header('Location: ./'); exit;
        }
        sleep(1);
        $err = 'Wrong password.';
    }
}

$page = function ($title, $body) use ($h) {
    echo '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
        . '<title>' . $h($title) . '</title><style>'
        . 'body{margin:0;background:#FFF9E8;color:#183B27;font:15px/1.5 system-ui,sans-serif}main{max-width:1100px;margin:auto;padding:24px 18px}'
        . 'h1{color:#075329;margin:0 0 12px}table{border-collapse:collapse;width:100%;background:#fff;box-shadow:0 2px 10px #07532918}'
        . 'th,td{padding:8px 10px;text-align:left;border-bottom:1px solid #eee;font-size:14px;vertical-align:top}th{background:#075329;color:#fff}'
        . '.wide{overflow-x:auto}.cards{display:flex;gap:14px;flex-wrap:wrap;margin:14px 0}.c{background:#fff;padding:12px 18px;border-top:3px solid #D6A72C;box-shadow:0 2px 10px #07532918}'
        . '.c b{display:block;font-size:22px;color:#075329}.paid{color:#075329;font-weight:700}.failed{color:#a00}.created{color:#888}'
        . 'input,button,.btn{font:inherit;padding:9px 14px;border:1px solid #075329}button,.btn{background:#075329;color:#fff;cursor:pointer;text-decoration:none;display:inline-block}'
        . '.bar{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap}.err{color:#a00}'
        . '</style></head><body><main>' . $body . '</main></body></html>';
};

if (empty($_SESSION['admin'])) {
    if ($hash === '') {
        $page('Admin', '<h1>Admin not set up</h1><p>Add <code>admin_password_hash</code> to <code>config/config.php</code> (see <code>config/config.sample.php</code>).</p>');
        exit;
    }
    $page('Admin sign in', '<h1>Goud Marriage admin</h1><form method="post"><input type="hidden" name="do" value="login"><input type="hidden" name="csrf" value="' . $h($csrf) . '">'
        . '<p><input type="password" name="password" placeholder="Password" autofocus required> <button>Sign in</button></p>'
        . ($err ? '<p class="err">' . $h($err) . '</p>' : '') . '</form>');
    exit;
}

$rows = db()->query('SELECT * FROM orders ORDER BY id DESC LIMIT 1000')->fetchAll(PDO::FETCH_ASSOC);
$plans = plans();

if (($_GET['export'] ?? '') === 'csv') {
    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename="goud-orders-' . gmdate('Ymd') . '.csv"');
    $f = fopen('php://output', 'w');
    fputcsv($f, ['Order', 'Plan', 'Duration', 'Amount (INR)', 'Status', 'Payment', 'Email', 'Phone', 'Created (UTC)', 'Paid (UTC)']);
    $safe = function ($v) { $v = (string) $v; return ($v !== '' && strpos("=+-@\t\r", $v[0]) !== false) ? "'" . $v : $v; }; /* blocks spreadsheet formula injection */
    foreach ($rows as $r) {
        fputcsv($f, array_map($safe, [$r['order_id'], $r['plan'], $r['duration'], $r['amount'] / 100, $r['status'], $r['payment_id'], $r['email'], $r['contact'], $r['created_at'], $r['paid_at']]));
    }
    exit;
}

$ok = function ($v) { return $v ? '<span class="paid">OK</span>' : '<span class="failed">Fix needed</span>'; };
$kid = (string) cfg('razorpay_key_id', '');
$dd = (string) cfg('data_dir', GM_ROOT . '/data');
$checks = [
    'PHP ' . PHP_VERSION . ' (7.4 or newer)' => version_compare(PHP_VERSION, '7.4', '>='),
    'curl extension' => function_exists('curl_init'),
    'sqlite database folder is writable' => is_dir($dd) && is_writable($dd),
    'config/config.php found' => is_file(GM_ROOT . '/config/config.php'),
    'Razorpay keys set (' . (strpos($kid, 'rzp_live_') === 0 ? 'LIVE mode' : (strpos($kid, 'rzp_test_') === 0 ? 'test mode' : 'not set')) . ')' => keys_ready(),
    'Webhook secret set' => (string) cfg('webhook_secret', '') !== '',
    'Site served over HTTPS' => !empty($_SERVER['HTTPS']) || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https'),
];
$sys = '<details' . (in_array(false, $checks, true) ? ' open' : '') . '><summary><b>System check</b></summary><table>';
foreach ($checks as $label => $v) { $sys .= '<tr><td>' . $h($label) . '</td><td>' . $ok($v) . '</td></tr>'; }
$sys .= '</table></details>';

$paid = array_filter($rows, function ($r) { return $r['status'] === 'paid'; });
$sum = 0; foreach ($paid as $r) { $sum += $r['amount']; }
$b = '<div class="bar"><h1>Orders</h1><form method="post"><input type="hidden" name="do" value="logout"><input type="hidden" name="csrf" value="' . $h($csrf) . '"><a class="btn" href="?export=csv">Download CSV</a> <button>Sign out</button></form></div>';
$b .= $sys;
$b .= '<div class="cards"><div class="c">Paid orders<b>' . count($paid) . '</b></div><div class="c">Total received<b>₹' . number_format($sum / 100) . '</b></div>';
foreach ($plans as $k => $p) { $b .= '<div class="c">' . $h($p['name']) . '<b>₹' . number_format($p['yearly']) . '/yr</b></div>'; }
$b .= '</div><p>Prices are changed in <code>config/plans.php</code>.</p><div class="wide"><table><tr><th>Date (UTC)</th><th>Plan</th><th>Amount</th><th>Status</th><th>Payer</th><th>Order / Payment</th></tr>';
foreach ($rows as $r) {
    $b .= '<tr><td>' . $h(substr($r['created_at'], 0, 16)) . '</td><td>' . $h($plans[$r['plan']]['name'] ?? $r['plan']) . ' (' . $h($r['duration']) . ')</td><td>₹'
        . number_format($r['amount'] / 100) . '</td><td class="' . $h($r['status']) . '">' . $h($r['status']) . '</td><td>' . $h($r['email']) . '<br>' . $h($r['contact'])
        . '</td><td>' . $h($r['order_id']) . '<br>' . $h($r['payment_id']) . '</td></tr>';
}
$b .= $rows ? '' : '<tr><td colspan="6">No orders yet.</td></tr>';
$page('Orders | Goud Marriage admin', $b . '</table></div>');
