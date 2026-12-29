<?php
declare(strict_types=1);
// Customer list for the shop phone system (phone.satingraphic.ca): when a customer calls, the phones
// show their name and a link back to their record here.
//   GET  /api/phone/customers     key in "Authorization: Bearer <key>" or "X-Api-Key: <key>"
//   GET  /api/phone/orders        same key: online orders changed in the last 60 days (status + stage), so the
//                                 phone system can text the customer when their order moves along
//   GET  /api/admin/phone-key     signed-in owner: shows the key (creates it the first time)
//   GET  /api/admin/phone-sms     signed-in staff: texts with a customer (?phone=), through the phone system
//   POST /api/admin/phone-sms     signed-in staff: {phone, text} texts the customer, {resend: id} retries one
//   POST /api/admin/phone-key     signed-in owner: makes a new key (the old one stops working)
// The key lives in storage/phone-feed.key (storage/ is not in git and not under public_html).

const PHONE_KEY_FILE = __DIR__ . '/storage/phone-feed.key';

function phone_key(bool $create = false): string {
    $k = is_file(PHONE_KEY_FILE) ? trim((string)file_get_contents(PHONE_KEY_FILE)) : '';
    if ($k === '' && $create) {
        $k = bin2hex(random_bytes(24));
        @mkdir(dirname(PHONE_KEY_FILE), 0700, true);
        file_put_contents(PHONE_KEY_FILE, $k);
        @chmod(PHONE_KEY_FILE, 0600);
    }
    return $k;
}

function phone_digits(string $p): string {
    $d = preg_replace('/\D+/', '', $p) ?? '';
    if (strlen($d) === 11 && $d[0] === '1') $d = substr($d, 1);
    return $d;
}

function phone_feed_route(string $path, string $method): void {
    require_once __DIR__ . '/auth.php';
    if ($path === '/api/admin/phone-sms') phone_feed_sms($method);
    if ($path === '/api/admin/phone-key') {
        $u = require_user('members.manage');
        if ($method === 'POST') { @unlink(PHONE_KEY_FILE); audit($u, 'new phone system key'); }
        elseif ($method !== 'GET') json_out(['error' => 'Method not allowed'], 405);
        json_out(['key' => phone_key(true), 'feed' => 'https://' . ($_SERVER['HTTP_HOST'] ?? 'satingraphic.ca') . '/api/phone/customers',
            'customerLink' => 'https://' . ($_SERVER['HTTP_HOST'] ?? 'satingraphic.ca') . '/admin/#/customers?q={phone}']);
    }
    if (($path !== '/api/phone/customers' && $path !== '/api/phone/orders') || $method !== 'GET') json_out(['error' => 'Not found'], 404);

    $given = (string)($_SERVER['HTTP_X_API_KEY'] ?? '');
    $auth = (string)($_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '');
    if ($given === '' && stripos($auth, 'Bearer ') === 0) $given = trim(substr($auth, 7));
    $key = phone_key();
    $rl = 'phonefeed:' . client_ip();
    if (rate_limited($rl, 10, 900)) json_out(['error' => 'Too many attempts. Try again later.'], 429);
    if ($key === '' || $given === '' || !hash_equals($key, $given)) { note_attempt($rl); json_out(['error' => 'Wrong key'], 401); }
    if ($path === '/api/phone/orders') phone_feed_orders();

    $pdo = adb();
    $out = []; $seen = [];
    // 1) Customers (Admin → Customers / invoices). These win over requests with the same number.
    try {
        require_once __DIR__ . '/invoices_api.php';
        migrate_inv($pdo);
        foreach ($pdo->query("SELECT id, name, company, email, phone, address, notes FROM inv_customers WHERE phone != '' ORDER BY updated_at DESC LIMIT 5000") as $c) {
            $d = phone_digits((string)$c['phone']);
            if (strlen($d) < 7 || isset($seen[$d]) || trim((string)$c['name']) === '') continue;
            $seen[$d] = true;
            $out[] = ['id' => $c['id'], 'name' => $c['name'], 'phone' => $d, 'business' => $c['company'], 'email' => $c['email'], 'address' => $c['address'], 'notes' => mb_substr((string)$c['notes'], 0, 1000), 'source' => 'customer'];
        }
    } catch (Throwable $e) { }
    // 2) People who sent a quote or booking request from the website (latest request per number).
    try {
        foreach ($pdo->query("SELECT id, type, service, name, email, phone, created_at FROM service_requests WHERE phone != '' ORDER BY created_at DESC LIMIT 3000") as $r) {
            $d = phone_digits((string)$r['phone']);
            if (strlen($d) < 7 || isset($seen[$d]) || trim((string)$r['name']) === '') continue;
            $seen[$d] = true;
            $out[] = ['id' => $r['id'], 'name' => $r['name'], 'phone' => $d, 'business' => '', 'email' => $r['email'], 'address' => '',
                'notes' => ucfirst((string)$r['type']) . ' request ' . substr((string)$r['created_at'], 0, 10) . ': ' . $r['service'], 'source' => 'request'];
        }
    } catch (Throwable $e) { }
    json_out(['customers' => $out, 'count' => count($out)]);
}

/** Online shop orders changed in the last 60 days: number, customer, phone, payment status and production stage. */
function phone_feed_orders(): void {
    require_once __DIR__ . '/commerce.php';
    $out = [];
    try {
        $since = gmdate('Y-m-d\\TH:i:s', time() - 60 * 86400);
        $q = shop_db()->prepare('SELECT id, number, name, phone, status, stage, updated_at FROM shop_orders WHERE updated_at >= ? ORDER BY updated_at DESC LIMIT 2000');
        $q->execute([$since]);
        foreach ($q as $o) {
            $stage = isset(SHOP_STAGES[$o['stage'] ?? '']) ? $o['stage']
                : (['in_production' => 'in_production', 'ready' => 'ready', 'completed' => 'completed', 'cancelled' => 'cancelled', 'refunded' => 'cancelled'][$o['status']] ?? 'new');
            $out[] = ['id' => (string)$o['id'], 'number' => (string)$o['number'], 'name' => (string)$o['name'], 'phone' => phone_digits((string)$o['phone']),
                'status' => (string)$o['status'], 'stage' => $stage, 'updatedAt' => (string)$o['updated_at']];
        }
    } catch (Throwable $e) { json_out(['error' => 'Orders are not available'], 500); }
    json_out(['orders' => $out]);
}

/** Texts with one customer, read and sent through the shop phone system with this site's phone key. */
function phone_feed_sms(string $method): void {
    if ($method !== 'GET' && $method !== 'POST') json_out(['error' => 'Method not allowed'], 405);
    $u = require_user($method === 'POST' ? 'orders.edit' : 'orders.view');
    $key = phone_key();
    if ($key === '') json_out(['error' => 'The phone system is not connected yet (Admin → phone key).'], 503);
    $url = 'https://phone.satingraphic.ca/api/site/sms';
    $ch = curl_init();
    if ($method === 'POST') {
        $v = body_json(8000);
        $payload = json_encode(['phone' => phone_digits((string)($v['phone'] ?? '')), 'text' => mb_substr((string)($v['text'] ?? ''), 0, 900),
            'resend' => (int)($v['resend'] ?? 0), 'by' => (string)($u['name'] ?? 'staff')], JSON_UNESCAPED_UNICODE);
        curl_setopt_array($ch, [CURLOPT_URL => $url, CURLOPT_POST => true, CURLOPT_POSTFIELDS => $payload]);
        audit($u, 'text message', phone_digits((string)($v['phone'] ?? '')) ?: ('resend #' . (int)($v['resend'] ?? 0)));
    } else {
        curl_setopt($ch, CURLOPT_URL, $url . '?phone=' . rawurlencode(phone_digits((string)($_GET['phone'] ?? ''))));
    }
    curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 90, CURLOPT_CONNECTTIMEOUT => 10,
        CURLOPT_HTTPHEADER => ['X-Api-Key: ' . $key, 'Content-Type: application/json', 'Accept: application/json']]);
    $res = curl_exec($ch);
    $code = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    if ($res === false || $code === 0) json_out(['error' => 'Couldn’t reach the phone system. Try again in a minute.'], 502);
    $d = json_decode((string)$res, true);
    if (!is_array($d)) json_out(['error' => 'The phone system gave an unexpected answer.'], 502);
    json_out($d, $code >= 400 ? $code : 200);
}