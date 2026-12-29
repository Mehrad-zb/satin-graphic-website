<?php
declare(strict_types=1);
// Stripe — used for Affirm (pay over time, 3–36 monthly payments) on checkout and on invoice pages.
// Hosted Stripe Checkout: the customer is sent to Stripe / Affirm and comes back; every payment is confirmed with Stripe
// itself (on return and by the signed webhook) before an order or invoice is marked paid. Keys are kept in site_settings
// ('shop.stripe'); the secret key and webhook secret are never sent back to the browser.
// Loaded by commerce.php. Settings: Admin → Payments → Stripe.

const STRIPE_AFFIRM_MIN = 5000;      // CA$50   — Affirm on Stripe, Canada (monthly payments up to CA$30,000)
const STRIPE_AFFIRM_MAX = 3000000;   // CA$30,000
const STRIPE_API_VERSION = '2024-06-20';

function shop_stripe(): array {
    $c = shop_setting('shop.stripe'); $c = is_array($c) ? $c : [];
    return ['publishableKey' => (string)($c['publishableKey'] ?? ''), 'secretKey' => (string)($c['secretKey'] ?? ''), 'webhookSecret' => (string)($c['webhookSecret'] ?? ''),
        'enabled' => ($c['enabled'] ?? true) !== false, 'affirm' => ($c['affirm'] ?? true) !== false, 'updatedAt' => $c['updatedAt'] ?? null, 'updatedBy' => $c['updatedBy'] ?? null];
}
function shop_stripe_live(array $c): bool { return (bool)preg_match('/^(sk|rk)_live_/', $c['secretKey']); }
function shop_stripe_ready(?array $c = null): bool { $c = $c ?? shop_stripe(); return $c['enabled'] && $c['affirm'] && $c['secretKey'] !== ''; }
function shop_affirm_ok(int $cents): bool { return $cents >= STRIPE_AFFIRM_MIN && $cents <= STRIPE_AFFIRM_MAX; }
function shop_stripe_webhook_url(): string { return site_url() . '/api/payments/webhook/stripe'; }
function shop_stripe_public(): array {
    $c = shop_stripe(); $h = fn(string $s) => $s === '' ? '' : '•••• ' . substr($s, -4);
    return ['publishableKey' => $c['publishableKey'], 'secretSet' => $c['secretKey'] !== '', 'secretHint' => $h($c['secretKey']), 'webhookSecretSet' => $c['webhookSecret'] !== '', 'webhookSecretHint' => $h($c['webhookSecret']),
        'mode' => $c['secretKey'] === '' ? '' : (shop_stripe_live($c) ? 'live' : 'test'), 'enabled' => $c['enabled'], 'affirm' => $c['affirm'], 'ready' => shop_stripe_ready($c),
        'webhookUrl' => shop_stripe_webhook_url(), 'updatedAt' => $c['updatedAt'], 'updatedBy' => $c['updatedBy']];
}

/** Stripe REST call (form-encoded). Returns [httpStatus, decodedJson]. */
function shop_stripe_call(array $c, string $method, string $path, array $params = [], string $idem = ''): array {
    $h = ['Authorization: Bearer ' . $c['secretKey'], 'Stripe-Version: ' . STRIPE_API_VERSION, 'Accept: application/json'];
    if ($idem !== '') $h[] = 'Idempotency-Key: ' . $idem;
    $url = 'https://api.stripe.com' . $path; $body = null;
    if ($method === 'GET') { if ($params) $url .= '?' . http_build_query($params); }
    else { $body = http_build_query($params); $h[] = 'Content-Type: application/x-www-form-urlencoded'; }
    return shop_http($method, $url, $h, $body);
}
function shop_stripe_err(array $j, int $code): string { return mb_substr((string)($j['error']['message'] ?? ('HTTP ' . $code)), 0, 220); }

/** Starts a Stripe Checkout Session that only offers Affirm. Returns [sessionId, url]. The amount always comes from the server. */
function shop_stripe_session(int $amount, string $label, string $email, string $success, string $cancel, array $meta): array {
    $c = shop_stripe();
    if (!shop_stripe_ready($c)) throw new ShopError('Affirm is not available right now. Please choose another payment method.');
    if (!shop_affirm_ok($amount)) throw new ShopError('Affirm is available for amounts from $50 to $30,000.');
    $p = ['mode' => 'payment', 'payment_method_types' => ['affirm'], 'success_url' => $success, 'cancel_url' => $cancel, 'locale' => 'en',
        'line_items' => [['quantity' => 1, 'price_data' => ['currency' => 'cad', 'unit_amount' => $amount, 'product_data' => ['name' => mb_substr($label, 0, 250)]]]],
        'metadata' => $meta, 'payment_intent_data' => ['metadata' => $meta, 'description' => mb_substr($label, 0, 250)]];
    if (filter_var($email, FILTER_VALIDATE_EMAIL)) $p['customer_email'] = $email;
    [$code, $j] = shop_stripe_call($c, 'POST', '/v1/checkout/sessions', $p, 'cs-' . bin2hex(random_bytes(12)));
    if ($code !== 200 || empty($j['id']) || empty($j['url'])) { error_log('satin stripe session: ' . shop_stripe_err($j, $code)); throw new ShopError('Affirm could not start: ' . shop_stripe_err($j, $code)); }
    if (strtolower((string)parse_url((string)$j['url'], PHP_URL_HOST)) !== 'checkout.stripe.com') throw new ShopError('Stripe did not return a checkout link.');
    return [(string)$j['id'], (string)$j['url']];
}
/** The Checkout Session from Stripe if it is paid in CAD (and, when given, for exactly $amount); otherwise null. */
function shop_stripe_paid_session(string $sid, int $amount = -1): ?array {
    if (!preg_match('/^cs_(test|live)_[A-Za-z0-9]{10,250}$/', $sid)) return null;
    $c = shop_stripe(); if ($c['secretKey'] === '') return null;
    [$code, $j] = shop_stripe_call($c, 'GET', '/v1/checkout/sessions/' . rawurlencode($sid));
    if ($code !== 200 || ($j['payment_status'] ?? '') !== 'paid' || strtolower((string)($j['currency'] ?? '')) !== 'cad') return null;
    if ($amount >= 0 && (int)($j['amount_total'] ?? -1) !== $amount) return null;
    return $j;
}

/* ---------- online orders ---------- */
function shop_stripe_order_link(array $o, string $return): array {
    [$sid, $url] = shop_stripe_session((int)$o['total'], 'Satin Graphic order ' . $o['number'], (string)$o['email'], $return, site_url() . '/satin/checkout/', ['kind' => 'order', 'order' => $o['id'], 'number' => $o['number']]);
    shop_db()->prepare("UPDATE shop_orders SET provider = 'stripe', card = 'Affirm', provider_order_id = ?, payment_url = ?, deposit = ?, updated_at = ? WHERE id = ?")->execute([$sid, $url, (int)$o['total'], now_iso(), $o['id']]);
    return shop_order($o['id']);
}
/** Back from Affirm: ask Stripe whether the order's session is paid. */
function shop_stripe_order_verify(array $o): bool {
    if ($o['provider'] !== 'stripe' || $o['provider_order_id'] === '' || $o['status'] !== 'awaiting_payment') return false;
    if (rate_limited('stverify:' . $o['id'], 6, 60)) return false;
    note_attempt('stverify:' . $o['id']);
    try { return shop_stripe_settle($o['provider_order_id']); } catch (Throwable $e) { error_log('satin stripe verify: ' . $e->getMessage()); return false; }
}

/** Confirms a session with Stripe, then marks the order paid or records the invoice payment (once). */
function shop_stripe_settle(string $sid): bool {
    $s = shop_stripe_paid_session($sid); if (!$s) return false;
    $m = is_array($s['metadata'] ?? null) ? $s['metadata'] : []; $pi = (string)($s['payment_intent'] ?? $sid);
    if (($m['kind'] ?? '') === 'order') {
        $o = shop_order((string)($m['order'] ?? ''));
        if (!$o || (int)$o['total'] !== (int)$s['amount_total']) return false;
        return shop_mark_paid($o, $pi, 'Affirm (Stripe)');
    }
    if (($m['kind'] ?? '') === 'invoice') {
        require_once __DIR__ . '/invoices_api.php';
        $r = inv_get_row((string)($m['invoice'] ?? '')); if (!$r) return false;
        return inv_record_online($r, 'stripe', $pi, (int)$s['amount_total'], 'Affirm · ' . mb_substr((string)($m['label'] ?? 'payment'), 0, 80), 'Customer (online)', 'payment', '', 'affirm');
    }
    return false;
}

/* ---------- invoices ---------- */
function inv_stripe_create(array $r, string $option): string {
    [$amt, $label] = inv_pay_amount($r, $option);
    $back = site_url() . '/invoice/?t=' . rawurlencode((string)$r['token']);
    $cu = json_decode((string)$r['customer'], true) ?: [];
    [, $url] = shop_stripe_session($amt, 'Invoice #' . $r['number_text'] . ' — ' . $label, (string)($cu['email'] ?? ''), $back . '&affirm={CHECKOUT_SESSION_ID}', $back,
        ['kind' => 'invoice', 'invoice' => $r['id'], 'number' => $r['number_text'], 'label' => mb_substr($label, 0, 100)]);
    return $url;
}
function inv_stripe_confirm(array $r, string $sid): bool {
    $s = shop_stripe_paid_session($sid);
    if (!$s || (($s['metadata']['kind'] ?? '') !== 'invoice') || (($s['metadata']['invoice'] ?? '') !== $r['id'])) return false;
    shop_stripe_settle($sid);
    return true;
}
/** Refund of an invoice payment made with Affirm. Returns [refundId, amount]. */
function inv_stripe_refund(string $paymentIntent, int $amt, string $idem): array {
    $c = shop_stripe(); if ($c['secretKey'] === '') throw new ShopError('Stripe is not connected (Admin → Payments).');
    [$code, $j] = shop_stripe_call($c, 'POST', '/v1/refunds', ['payment_intent' => $paymentIntent, 'amount' => $amt], 'rf-' . $idem);
    if ($code !== 200 || empty($j['id'])) throw new ShopError('Stripe refused the refund: ' . shop_stripe_err($j, $code));
    if (in_array($j['status'] ?? '', ['failed', 'canceled'], true)) throw new ShopError('Stripe could not refund this payment (' . $j['status'] . ').');
    return [(string)$j['id'], (int)($j['amount'] ?? $amt)];
}

/* ---------- webhook: POST /api/payments/webhook/stripe (signed with the endpoint's signing secret) ---------- */
function shop_stripe_webhook(): void {
    $c = shop_stripe(); $raw = (string)file_get_contents('php://input');
    if ($c['webhookSecret'] === '') json_out(['error' => 'Stripe webhook is not configured'], 503);
    $t = 0; $sigs = [];
    foreach (explode(',', (string)($_SERVER['HTTP_STRIPE_SIGNATURE'] ?? '')) as $part) {
        [$k, $v] = array_pad(explode('=', trim($part), 2), 2, '');
        if ($k === 't') $t = (int)$v; elseif ($k === 'v1') $sigs[] = $v;
    }
    $exp = hash_hmac('sha256', $t . '.' . $raw, $c['webhookSecret']); $ok = false;
    foreach ($sigs as $s) if (hash_equals($exp, $s)) $ok = true;
    if (!$ok || abs(time() - $t) > 600) json_out(['error' => 'Invalid signature'], 400);
    $e = json_decode($raw, true); $e = is_array($e) ? $e : [];
    $type = (string)($e['type'] ?? ''); $obj = is_array($e['data']['object'] ?? null) ? $e['data']['object'] : [];
    try {
        if (in_array($type, ['checkout.session.completed', 'checkout.session.async_payment_succeeded'], true) && ($obj['payment_status'] ?? '') === 'paid') shop_stripe_settle((string)($obj['id'] ?? ''));
        if ($type === 'charge.refunded') shop_stripe_refunded($obj);
    } catch (Throwable $x) { error_log('satin stripe webhook: ' . $x->getMessage()); json_out(['error' => 'Try again'], 500); }
    json_out(['received' => true]);
}
/** A refund made in the Stripe dashboard (or by us): records it on the invoice once, or updates the order. */
function shop_stripe_refunded(array $ch): void {
    $pi = (string)($ch['payment_intent'] ?? ''); $done = (int)($ch['amount_refunded'] ?? 0);
    if ($pi === '' || $done <= 0) return;
    require_once __DIR__ . '/invoices_api.php';
    $parent = inv_payment_row('stripe', $pi);
    if ($parent && ($r = inv_get_row($parent['invoice_id']))) {
        $q = idb()->prepare('SELECT COALESCE(SUM(-amount),0) s FROM inv_payments WHERE parent_id = ?'); $q->execute([$parent['id']]);
        $delta = $done - (int)$q->fetch()['s'];
        if ($delta > 0) inv_record_online($r, 'stripe', 'rf-' . (string)($ch['id'] ?? $pi) . '-' . $done, -$delta, 'Refund (made in Stripe)', 'Stripe webhook', 'refund', $parent['id'], 'affirm');
        return;
    }
    $q = shop_db()->prepare("SELECT * FROM shop_orders WHERE provider = 'stripe' AND payment_id = ?"); $q->execute([$pi]); $o = $q->fetch();
    if (!$o) return;
    $tag = '[stripe-refund:' . $done . ']';
    if (str_contains((string)$o['admin_notes'], $tag)) return;
    $full = $done >= (int)$o['total'];
    shop_db()->prepare('UPDATE shop_orders SET status = ?, admin_notes = ?, updated_at = ? WHERE id = ?')->execute([$full ? 'refunded' : $o['status'], trim($o['admin_notes'] . "\n$tag Stripe refunded " . shop_money($done) . ($full ? ' (full)' : ' (partial)')), now_iso(), $o['id']]);
    notify_owner("Stripe refund: order {$o['number']} — {$o['name']}", "Stripe refund (Affirm)\nOrder: {$o['number']}\nRefunded so far: " . shop_money($done) . ($full ? ' (full)' : ' (partial)') . "\n\n" . shop_owner_customer_text($o) . "\n\nOpen order in admin: " . site_url() . '/admin/#/orders?id=' . $o['id']);
}
