<?php
/* Creates a Razorpay order. The amount ALWAYS comes from config/plans.php, never from the browser. */
define('GM_API', 1);
require __DIR__ . '/_bootstrap.php';
require_post();
$in = json_body();

$plans = plans();
$plan = is_string($in['plan'] ?? null) ? $in['plan'] : '';
$duration = is_string($in['duration'] ?? null) ? $in['duration'] : '';
if (!isset($plans[$plan]) || $duration !== 'yearly') { fail('Please choose a valid plan.'); }
if (!keys_ready()) { fail('Online payment is not set up yet. Please contact us.', 503); }

$amount = (int) $plans[$plan]['yearly'] * 100; /* paise */
$receipt = 'gm_' . gmdate('ymdHis') . '_' . bin2hex(random_bytes(3));
list($code, $o) = rzp('POST', '/orders', [
    'amount' => $amount, 'currency' => 'INR', 'receipt' => $receipt,
    'notes' => ['plan' => $plan, 'duration' => $duration],
]);
if ($code !== 200 || empty($o['id'])) {
    error_log('[goud-marriage] order failed: HTTP ' . $code . ' ' . json_encode($o));
    fail('Could not start the payment. Please try again later.', 502);
}
$s = db()->prepare('INSERT INTO orders(order_id,plan,duration,amount,currency,status,created_at) VALUES(?,?,?,?,?,?,?)');
$s->execute([$o['id'], $plan, $duration, $amount, 'INR', 'created', gmdate('c')]);

out([
    'key_id' => cfg('razorpay_key_id'),
    'order_id' => $o['id'],
    'amount' => $amount,
    'currency' => 'INR',
    'plan_name' => $plans[$plan]['name'] . ' (Yearly)',
]);
