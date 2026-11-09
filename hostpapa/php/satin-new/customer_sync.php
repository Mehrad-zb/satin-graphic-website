<?php
declare(strict_types=1);
// Website contacts -> Admin › Customers (inv_customers).
// Everyone who signs up for an account, sends a quote / service request or places an online order is added to the
// customer list with whatever they gave us (name, company, email, phone). Matching is by email, then by phone
// (last 10 digits). An existing customer is never overwritten: only empty fields are filled in.
// Runs incrementally from idb() (at most every 15 s); the first run also brings in everyone from before.

function sg_digits(string $p): string { return (string)preg_replace('/\D+/', '', $p); }

function sg_customer_capture(PDO $pdo, array $c, string $source, string $when = ''): void {
    $email = strtolower(trim((string)($c['email'] ?? '')));
    if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) $email = '';
    $phone = trim((string)($c['phone'] ?? '')); $d = sg_digits($phone); if (strlen($d) < 7) { $phone = ''; $d = ''; }
    $name = trim((string)($c['name'] ?? '')); $company = trim((string)($c['company'] ?? ''));
    if ($email === '' && $d === '') return;
    $row = null;
    if ($email !== '') { $q = $pdo->prepare('SELECT * FROM inv_customers WHERE lower(email) = ? LIMIT 1'); $q->execute([$email]); $row = $q->fetch(PDO::FETCH_ASSOC) ?: null; }
    if (!$row && $d !== '') {
        foreach ($pdo->query("SELECT * FROM inv_customers WHERE phone != ''")->fetchAll(PDO::FETCH_ASSOC) as $r)
            if (substr(sg_digits((string)$r['phone']), -10) === substr($d, -10)) { $row = $r; break; }
    }
    $now = now_iso();
    if ($row) {
        $set = [];
        foreach (['name' => $name, 'company' => $company, 'email' => $email, 'phone' => $phone] as $k => $v)
            if ($v !== '' && trim((string)($row[$k] ?? '')) === '') $set[$k] = mb_substr($v, 0, 200);
        if ($set) $pdo->prepare('UPDATE inv_customers SET ' . implode(', ', array_map(fn($k) => "$k = ?", array_keys($set))) . ', updated_at = ? WHERE id = ?')
            ->execute([...array_values($set), $now, $row['id']]);
        return;
    }
    if ($name === '') $name = $email !== '' ? explode('@', $email)[0] : $phone;
    $pdo->prepare('INSERT INTO inv_customers (id,name,company,email,phone,address,notes,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?)')
        ->execute([uuid(), mb_substr($name, 0, 200), mb_substr($company, 0, 200), $email, mb_substr($phone, 0, 40), '', 'Added automatically from the website: ' . $source, $when !== '' ? $when : $now, $now]);
}

function sg_customer_sync(PDO $pdo, bool $force = false): void {
    try {
        $pdo->exec('CREATE TABLE IF NOT EXISTS sg_sync_state (k VARCHAR(64) PRIMARY KEY, v VARCHAR(255) NOT NULL)');
        $get = function (string $k) use ($pdo): string { $q = $pdo->prepare('SELECT v FROM sg_sync_state WHERE k = ?'); $q->execute([$k]); return (string)($q->fetch(PDO::FETCH_ASSOC)['v'] ?? ''); };
        $put = function (string $k, string $v) use ($pdo): void { $pdo->prepare('DELETE FROM sg_sync_state WHERE k = ?')->execute([$k]); $pdo->prepare('INSERT INTO sg_sync_state (k, v) VALUES (?, ?)')->execute([$k, $v]); };
        $ran = (int)$get('customers_ran');
        if (!$force && $ran && time() - $ran < 15) return;
        $put('customers_ran', (string)time());
        $since = $get('customers_at'); $max = $since;
        $sources = [
            ['SELECT name, email, phone, company, created_at FROM customer_accounts WHERE created_at > ? ORDER BY created_at', fn($r) => 'account sign-up'],
            ['SELECT name, email, phone, details, type, service, created_at FROM service_requests WHERE created_at > ? ORDER BY created_at', function (array &$r) {
                $dt = json_decode((string)($r['details'] ?? ''), true); if (is_array($dt) && empty($r['company'])) $r['company'] = (string)($dt['company'] ?? $dt['business'] ?? '');
                return trim(($r['type'] ?: 'quote') . ' request' . ($r['service'] ? ': ' . $r['service'] : '')); }],
            ['SELECT name, email, phone, company, created_at FROM shop_orders WHERE created_at > ? ORDER BY created_at', fn($r) => 'online order'],
        ];
        foreach ($sources as [$sql, $label]) {
            try { $q = $pdo->prepare($sql); $q->execute([$since]); } catch (Throwable $e) { continue; } // table not there yet
            foreach ($q->fetchAll(PDO::FETCH_ASSOC) as $r) {
                try { $src = $label($r); sg_customer_capture($pdo, $r, $src, (string)$r['created_at']); } catch (Throwable $e) { }
                if ((string)$r['created_at'] > $max) $max = (string)$r['created_at'];
            }
        }
        if ($max !== $since) $put('customers_at', $max);
    } catch (Throwable $e) { error_log('customer sync: ' . $e->getMessage()); }
}
