# Payment backend (PHP + Razorpay)

Needs a host that runs **PHP 7.4+** with the `curl` and `pdo_sqlite` extensions, served over **HTTPS**.
(GitHub Pages and other static-only hosts cannot run PHP: use normal shared hosting, a VPS, etc.)

## Setup (once)
1. Copy `config/config.sample.php` to `config/config.php` and fill in:
   - `razorpay_key_id` / `razorpay_key_secret`: Razorpay Dashboard > Account & Settings > API Keys. Start with `rzp_test_` keys, switch to `rzp_live_` when ready.
   - `admin_password_hash`: run `php -r "echo password_hash('YOUR-PASSWORD', PASSWORD_DEFAULT);"` and paste the result.
   - `webhook_secret`: see step 2.
2. Razorpay Dashboard > Webhooks > add `https://YOUR-SITE/api/webhook.php`, events `payment.captured`, `order.paid`, `payment.failed`, and a secret of your choice (same value in `config.php`). Also keep **auto-capture** on (Settings > Payment Capture).
3. Make sure `config/` and `data/` cannot be downloaded. The included `.htaccess` files do this on Apache. On nginx add:
   `location ~ ^/(config|data)/ { deny all; }`
   Safer still: set `data_dir` in `config.php` to a folder outside the website folder.

## Running it
- **Prices:** edit `config/plans.php` (rupees per year). The website and the payment server both read it, so they always match.
- **Admin:** `https://YOUR-SITE/admin/` shows every order and payment, with a CSV download.
- **Files:** `api/create-order.php` (price is always taken from the server), `api/verify-payment.php` (checks Razorpay's signature), `api/webhook.php` (records payments even if the browser was closed), `api/plans.php` (public prices).
- Never commit `config/config.php` or anything in `data/` (already in `.gitignore`).
