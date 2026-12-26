<?php
declare(strict_types=1);

/**
 * ── پرداخت زرین‌پال (نسخهٔ v4) ───────────────────────────────────────────
 *
 * جریان:
 *   1. کاربر در صفحهٔ آکادمی ثبت‌نام می‌کند؛ رزرو با paymentRequired ساخته می‌شود.
 *   2. GET /api/payments/zarinpal/start?reservation=ID
 *      مبلغ فقط از محتوای سرور خوانده می‌شود (نه از مرورگر)، درخواست پرداخت ساخته
 *      و کاربر به درگاه زرین‌پال فرستاده می‌شود.
 *   3. GET /api/payments/zarinpal/callback?Authority=...&Status=OK|NOK
 *      پرداخت فقط با verify سمت سرور تأیید می‌شود (کدهای 100 و 101). سپس دسترسی باز می‌شود.
 *
 * تنظیمات (ترجیحاً در متغیر محیطی سرور؛ یا در api/config.php روی سرور که در Git نیست):
 *   ZARINPAL_MERCHANT_ID   کد ۳۶ کاراکتری پذیرنده (بدون این مقدار، جریان خودکار غیرفعال است)
 *   ZARINPAL_SANDBOX       1 = محیط آزمایشی زرین‌پال
 *   PUBLIC_SITE_URL        آدرس کامل سایت، مثل https://rosyatelier.com (اختیاری)
 */

require_once __DIR__ . '/core.php';
require_once __DIR__ . '/reservations.php';

const ZARINPAL_MIN_TOMAN = 1000;

function zarinpal_setting(string $key): string
{
    $fromEnv = getenv($key);
    if (is_string($fromEnv) && trim($fromEnv) !== '') return trim($fromEnv);
    $cfg = rosie_config();
    return isset($cfg[$key]) && is_string($cfg[$key]) ? trim($cfg[$key]) : '';
}

function zarinpal_merchant_id(): ?string
{
    $id = zarinpal_setting('ZARINPAL_MERCHANT_ID');
    return $id !== '' ? $id : null;
}

function zarinpal_enabled(): bool
{
    return zarinpal_merchant_id() !== null;
}

function zarinpal_api(string $method): string
{
    $sandbox = zarinpal_setting('ZARINPAL_SANDBOX') === '1';
    $host = $sandbox ? 'https://sandbox.zarinpal.com' : 'https://payment.zarinpal.com';
    return $host . '/pg/v4/payment/' . $method;
}

function zarinpal_start_url(string $authority): string
{
    $sandbox = zarinpal_setting('ZARINPAL_SANDBOX') === '1';
    $host = $sandbox ? 'https://sandbox.zarinpal.com' : 'https://payment.zarinpal.com';
    return $host . '/pg/StartPay/' . rawurlencode($authority);
}

function zarinpal_site_origin(): string
{
    $configured = zarinpal_setting('PUBLIC_SITE_URL');
    if ($configured !== '' && preg_match('#^https://#i', $configured)) {
        return rtrim($configured, '/');
    }
    return 'https://' . request_host_name();
}

/** درخواست JSON به زرین‌پال. در صورت خطای شبکه null برمی‌گرداند. */
function zarinpal_post(string $url, array $payload): ?array
{
    if (!function_exists('curl_init')) return null;
    $ch = curl_init($url);
    if ($ch === false) return null;
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
        CURLOPT_HTTPHEADER => ['Content-Type: application/json', 'Accept: application/json'],
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 10,
        CURLOPT_TIMEOUT => 25,
        CURLOPT_FOLLOWLOCATION => false,
        CURLOPT_SSL_VERIFYPEER => true,
    ]);
    $raw = curl_exec($ch);
    curl_close($ch);
    if (!is_string($raw) || $raw === '') return null;
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : null;
}

function payment_redirect(string $location): RosieHttpResponse
{
    $r = new RosieHttpResponse();
    $r->status = 302;
    $r->withHeader('Location', $location);
    $r->withHeader('Cache-Control', 'private, no-store');
    return $r;
}

function payment_load_reservation(string $id): ?array
{
    $stmt = db()->prepare('SELECT * FROM rozie_reservations WHERE id = ?');
    $stmt->execute([$id]);
    $row = $stmt->fetch();
    return $row ? row_to_reservation($row) : null;
}

function payment_find(string $authority): ?array
{
    $stmt = db()->prepare('SELECT * FROM rozie_payments WHERE authority = ?');
    $stmt->execute([$authority]);
    $row = $stmt->fetch();
    return $row ? $row : null;
}

function payment_set_status(string $authority, string $status, ?string $refId = null): void
{
    $stmt = db()->prepare('UPDATE rozie_payments SET status = ?, ref_id = ?, paid_at = ? WHERE authority = ?');
    $stmt->execute([$status, $refId, $status === 'paid' ? now_iso() : null, $authority]);
}

/** پس از تأیید پرداخت: دسترسی رزرو باز می‌شود. */
function payment_grant_reservation(string $reservationId): void
{
    $stmt = db()->prepare('UPDATE rozie_reservations SET access_granted = 1, payment_required = 0 WHERE id = ?');
    $stmt->execute([$reservationId]);
}

function payment_academy_url(string $slug, string $result): string
{
    return '/academy/' . rawurlencode($slug) . '?payment=' . $result;
}

/**
 * مسیرهای پرداخت. اگر مسیر شناخته نشود null برمی‌گرداند تا بقیهٔ مسیرها ادامه پیدا کنند.
 */
function handle_payment_routes(string $method, string $subPath, array $query): ?RosieHttpResponse
{
    if ($subPath === '/payments/zarinpal/start' && $method === 'GET') {
        $rate = rate_limit_check_and_record('zarinpal-start:' . client_ip(), 30, 600, true);
        if ($rate['limited']) {
            return RosieHttpResponse::json(['ok' => false, 'error' => 'too_many_attempts'], 429)
                ->withHeader('Retry-After', (string)$rate['retry_after']);
        }
        if (!zarinpal_enabled()) {
            return RosieHttpResponse::json(['ok' => false, 'error' => 'payment_not_configured'], 503);
        }

        $reservationId = trim((string)($query['reservation'] ?? ''));
        $reservation = $reservationId !== '' ? payment_load_reservation($reservationId) : null;
        if (!$reservation || $reservation['status'] === 'cancelled') {
            return RosieHttpResponse::json(['ok' => false, 'error' => 'not_found'], 404);
        }
        $slug = (string)$reservation['eventSlug'];
        if (!empty($reservation['accessGranted'])) {
            return payment_redirect(payment_academy_url($slug, 'ok'));
        }

        // مبلغ فقط از محتوای سرور خوانده می‌شود؛ هیچ مقداری از مرورگر پذیرفته نمی‌شود.
        $item = find_education_by_slug(get_content(), $slug);
        if (!$item) {
            return RosieHttpResponse::json(['ok' => false, 'error' => 'not_found'], 404);
        }
        $amount = (int)floor((float)($item['price']['fa'] ?? 0));
        if ($amount < ZARINPAL_MIN_TOMAN) {
            return RosieHttpResponse::json(['ok' => false, 'error' => 'not_payable'], 409);
        }

        $response = zarinpal_post(zarinpal_api('request.json'), [
            'merchant_id' => zarinpal_merchant_id(),
            'currency' => 'IRT',
            'amount' => $amount,
            'callback_url' => zarinpal_site_origin() . '/api/payments/zarinpal/callback',
            'description' => 'رزرو ' . mb_substr((string)($item['title']['fa'] ?? $slug), 0, 80, 'UTF-8'),
            'metadata' => ['email' => (string)$reservation['email']],
        ]);
        $authority = (string)($response['data']['authority'] ?? '');
        if ((int)($response['data']['code'] ?? 0) !== 100 || $authority === '') {
            error_log('[zarinpal] request failed: code=' . (int)($response['data']['code'] ?? 0) . ' sandbox=' . zarinpal_setting('ZARINPAL_SANDBOX') . ' network=' . ($response === null ? 'yes' : 'no'));
            return payment_redirect(payment_academy_url($slug, 'failed'));
        }

        // قبل از هدایت کاربر، تراکنش در پایگاه داده ثبت می‌شود.
        $ins = db()->prepare(
            'INSERT INTO rozie_payments (authority, reservation_id, event_slug, amount, status, ref_id, created_at, paid_at)
             VALUES (?, ?, ?, ?, ?, NULL, ?, NULL)'
        );
        $ins->execute([$authority, (string)$reservation['id'], $slug, $amount, 'pending', now_iso()]);

        return payment_redirect(zarinpal_start_url($authority));
    }

    if ($subPath === '/payments/zarinpal/callback' && $method === 'GET') {
        $authority = trim((string)($query['Authority'] ?? ''));
        $status = (string)($query['Status'] ?? '');
        $payment = $authority !== '' ? payment_find($authority) : null;
        if (!$payment) {
            return payment_redirect('/academy?payment=unknown');
        }
        $slug = (string)$payment['event_slug'];

        // تأیید دوباره (کاربر صفحه را رفرش کرده): پرداخت قبلی معتبر است.
        if ($payment['status'] === 'paid') {
            return payment_redirect(payment_academy_url($slug, 'ok'));
        }
        if ($status !== 'OK') {
            payment_set_status($authority, 'cancelled');
            return payment_redirect(payment_academy_url($slug, 'failed'));
        }

        // تأیید نهایی سمت سرور با مبلغ ذخیره‌شده در پایگاه داده (نه مبلغ ارسالی از مرورگر).
        $verify = zarinpal_post(zarinpal_api('verify.json'), [
            'merchant_id' => zarinpal_merchant_id(),
            'currency' => 'IRT',
            'amount' => (int)$payment['amount'],
            'authority' => $authority,
        ]);
        $code = (int)($verify['data']['code'] ?? 0);
        error_log('[zarinpal] verify: code=' . $code . ' authority=' . substr($authority, 0, 8) . '…');
        if ($code === 100 || $code === 101) {
            $refId = isset($verify['data']['ref_id']) ? (string)$verify['data']['ref_id'] : null;
            payment_set_status($authority, 'paid', $refId);
            payment_grant_reservation((string)$payment['reservation_id']);
            return payment_redirect(payment_academy_url($slug, 'ok'));
        }

        payment_set_status($authority, 'failed');
        return payment_redirect(payment_academy_url($slug, 'failed'));
    }

    return null;
}

/**
 * فهرست همهٔ پرداخت‌های زرین‌پال برای پنل ادمین (فقط خواندنی).
 * هر ردیف: نام و ایمیل و شناسهٔ کاربر، محتوا و نوع آن، مبلغ به تومان، وضعیت و کد پیگیری.
 */
function payments_admin_list(): array
{
    $sql = 'SELECT p.authority, p.reservation_id, p.event_slug, p.amount, p.status, p.ref_id,
                   p.created_at, p.paid_at, r.name, r.email, r.user_id, r.event_type, r.event_title
            FROM rozie_payments p
            LEFT JOIN rozie_reservations r ON r.id = p.reservation_id
            ORDER BY p.created_at DESC';
    $rows = db()->query($sql)->fetchAll();
    $out = [];
    foreach ($rows ?: [] as $row) {
        $title = json_decode((string)($row['event_title'] ?? ''), true);
        $out[] = [
            'authority' => (string)$row['authority'],
            'reservationId' => (string)$row['reservation_id'],
            'userId' => $row['user_id'] !== null && $row['user_id'] !== '' ? (string)$row['user_id'] : null,
            'name' => $row['name'] !== null ? (string)$row['name'] : null,
            'email' => $row['email'] !== null ? (string)$row['email'] : null,
            'eventSlug' => (string)$row['event_slug'],
            'eventType' => $row['event_type'] !== null ? (string)$row['event_type'] : null,
            'eventTitle' => is_array($title) ? (string)($title['fa'] ?? $title['en'] ?? '') : '',
            'amountToman' => (int)$row['amount'],
            'status' => (string)$row['status'],
            'refId' => $row['ref_id'] !== null ? (string)$row['ref_id'] : null,
            'createdAt' => (string)$row['created_at'],
            'paidAt' => $row['paid_at'] !== null ? (string)$row['paid_at'] : null,
        ];
    }
    return $out;
}
