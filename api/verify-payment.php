<?php
/* Called by the browser after Razorpay checkout succeeds. Confirms the payment signature before activating. */
define('GM_API', 1);
require __DIR__ . '/_bootstrap.php';
require_post();
$in = json_body();

$pid = (string) ($in['razorpay_payment_id'] ?? '');
$oid = (string) ($in['razorpay_order_id'] ?? '');
$sig = (string) ($in['razorpay_signature'] ?? '');
if (!preg_match('/^[A-Za-z0-9_]{5,60}$/', $pid) || !preg_match('/^[A-Za-z0-9_]{5,60}$/', $oid) || !preg_match('/^[a-f0-9]{64}$/', $sig)) {
    fail('Payment could not be verified.');
}
if (!keys_ready()) { fail('Online payment is not set up yet.', 503); }

$order = find_order($oid);
if (!$order) { fail('Order not found.', 404); }

$expected = hash_hmac('sha256', $oid . '|' . $pid, (string) cfg('razorpay_key_secret'));
if (!hash_equals($expected, $sig)) { fail('Payment could not be verified.'); }

/* Best effort: read the payment from Razorpay to double-check the amount and save the payer's email/phone. */
$email = $contact = null;
list($code, $p) = rzp('GET', '/payments/' . $pid);
if ($code === 200) {
    if (($p['order_id'] ?? '') !== $oid || (int) ($p['amount'] ?? -1) !== (int) $order['amount']) {
        error_log('[goud-marriage] amount/order mismatch for ' . $pid);
        fail('Payment could not be verified.');
    }
    $email = isset($p['email']) ? (string) $p['email'] : null;
    $contact = isset($p['contact']) ? (string) $p['contact'] : null;
}
mark_paid($oid, $pid, $email, $contact);
out(['message' => 'Payment successful. Membership active. Receipt: ' . $oid, 'plan' => $order['plan']]);
