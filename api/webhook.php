<?php
/* Razorpay webhook: records the payment even if the visitor closed the browser before verification. */
define('GM_API', 1);
require __DIR__ . '/_bootstrap.php';
require_post();

$raw = (string) file_get_contents('php://input', false, null, 0, 200000);
$secret = (string) cfg('webhook_secret', '');
if ($secret === '') { fail('Webhook is not configured.', 503); }
$sig = (string) ($_SERVER['HTTP_X_RAZORPAY_SIGNATURE'] ?? '');
if (!hash_equals(hash_hmac('sha256', $raw, $secret), $sig)) { fail('Bad signature.', 400); }

$ev = json_decode($raw, true);
if (!is_array($ev)) { fail('Bad request.'); }
$event = (string) ($ev['event'] ?? '');
$pay = $ev['payload']['payment']['entity'] ?? [];
$oid = (string) ($pay['order_id'] ?? ($ev['payload']['order']['entity']['id'] ?? ''));
$order = $oid !== '' ? find_order($oid) : null;

if ($order && in_array($event, ['payment.captured', 'order.paid'], true) && !empty($pay['id'])) {
    if ((int) ($pay['amount'] ?? -1) === (int) $order['amount']) {
        mark_paid($oid, (string) $pay['id'], $pay['email'] ?? null, $pay['contact'] ?? null);
    } else {
        error_log('[goud-marriage] webhook amount mismatch for ' . $oid);
    }
} elseif ($order && $event === 'payment.failed') {
    $s = db()->prepare('UPDATE orders SET status="failed" WHERE order_id=? AND status="created"');
    $s->execute([$oid]);
}
out(['ok' => true]);
