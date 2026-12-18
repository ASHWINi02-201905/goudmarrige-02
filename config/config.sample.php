<?php
/* Copy this file to config/config.php and fill it in. config.php is ignored by git: never commit real keys. */
return [
    /* Razorpay Dashboard > Account & Settings > API Keys. Use rzp_test_ keys first, rzp_live_ when ready. */
    'razorpay_key_id'     => 'rzp_test_XXXXXXXXXXXXXX',
    'razorpay_key_secret' => 'PUT_YOUR_KEY_SECRET_HERE',

    /* Razorpay Dashboard > Webhooks: URL https://YOUR-SITE/api/webhook.php, events payment.captured, order.paid, payment.failed.
       Paste the webhook secret you choose there. */
    'webhook_secret'      => '',

    /* Admin page (/admin/). Make the hash with:  php -r "echo password_hash('YOUR-PASSWORD', PASSWORD_DEFAULT);" */
    'admin_password_hash' => '',

    /* Optional: keep the order database outside the web folder, e.g. '/home/you/goud-data'. */
    // 'data_dir' => '/home/you/goud-data',
];
