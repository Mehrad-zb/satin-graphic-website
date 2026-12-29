<?php
declare(strict_types=1);
/*
 * Outgoing email for the whole site (invoices, order updates, account links, staff alerts).
 *
 * Why mail used to land in spam: PHP mail() went out with the hosting account as the envelope sender, a bare text body and
 * no Message-ID / Date, so receiving servers could not tie the message to satingraphic.ca (SPF / DMARC alignment failed).
 *
 * Now:
 *  - If Admin → Notifications & app → "Email delivery" has an SMTP account (recommended: the Google Workspace mailbox
 *    info@satingraphic.ca with an app password, smtp.gmail.com : 587), every email is sent through it, signed by Google.
 *  - Otherwise PHP mail() is used with the envelope sender set to the From address (-f), so SPF passes for satingraphic.ca
 *    (its SPF record includes this host), plus Date, Message-ID, Reply-To and a text + HTML body.
 * SMTP failures fall back to mail() and are logged (error_log), so an email is never silently dropped by a bad password.
 */

function mail_settings(): array {
    $v = [];
    try { $q = db()->prepare('SELECT v FROM site_settings WHERE k = ?'); $q->execute(['mail_delivery']); $r = $q->fetch(); $v = $r ? (json_decode((string)$r['v'], true) ?: []) : []; } catch (Throwable $e) {}
    $d = ['host' => (string)cfg('smtp_host', ''), 'port' => (int)cfg('smtp_port', 587), 'user' => (string)cfg('smtp_user', ''), 'pass' => (string)cfg('smtp_pass', ''),
        'from' => (string)cfg('mail_from', 'no-reply@satingraphic.ca'), 'fromName' => 'Satin Graphic', 'replyTo' => 'info@satingraphic.ca'];
    foreach ($d as $k => $x) if (isset($v[$k]) && $v[$k] !== '' && $v[$k] !== null) $d[$k] = is_int($x) ? (int)$v[$k] : (string)$v[$k];
    return $d;
}

/** Plain text → simple, readable HTML (links clickable). */
function mail_text_html(string $text): string {
    // Plain-text emails become a tidy card: first line = title, "Label: value" lines = a two-column table,
    // "- item" lines = item rows, "…: https://…" = a button, blank lines = a new section. Uses <br>/tables only
    // (Apple Mail / Outlook / Gmail ignore white-space:pre-line, which made every line run together).
    $e = fn($s) => htmlspecialchars($s, ENT_QUOTES, 'UTF-8');
    $ln = fn($h) => preg_replace('#(https?://[^\s<]+)#', '<a href="$1" style="color:#1d4ed8;word-break:break-all">$1</a>', $h);
    $text = trim(str_replace(["\r\n", "\r"], "\n", $text));
    $blocks = preg_split("/\n[ \t]*\n/", $text);
    $td = 'padding:7px 0;border-bottom:1px solid #eef0f3;vertical-align:top;font-size:14px;line-height:1.45';
    $body = ''; $first = true; $btns = 0;
    // a button: the first one red, the next ones outlined (e.g. "Sign in" + "Reset password")
    $btn = function (string $label, string $url) use ($e, &$btns): string {
        $label = rtrim(trim($label), ' ?:');
        $st = $btns++ === 0 ? 'background:#d71f3a;color:#ffffff;border:2px solid #d71f3a' : 'background:#ffffff;color:#16181d;border:2px solid #d4d7dd';
        return '<tr><td colspan="2" style="padding:8px 0 4px"><a href="' . $e($url) . '" style="display:inline-block;' . $st . ';text-decoration:none;font-weight:bold;font-size:14px;padding:10px 18px;border-radius:8px">' . $e($label) . ' →</a></td></tr>';
    };
    foreach ($blocks as $b) {
        $rows = ''; $lines = explode("\n", $b);
        foreach ($lines as $i => $l) {
            if (trim($l) === '') continue;
            if ($first) { // title
                $first = false;
                $body .= '<div style="font-size:18px;font-weight:bold;line-height:1.35;color:#16181d;margin:0 0 14px">' . $ln($e(trim($l))) . '</div>';
                continue;
            }
            if (preg_match('#^\s*([^:\n]{1,40}):\s*(https?://\S+)\s*$#', $l, $m) || preg_match('#^\s*((?:(?!https?:)[^\n]){1,50}?[?!])\s+(https?://\S+)\s*$#', $l, $m)) { // "Label: https://…" or "Question? https://…" = a button
                $rows .= $btn($m[1], $m[2]);
            } elseif (preg_match('#^\s*(https?://\S+)\s*$#', $l, $m)) { // a bare link on its own line = a button, never a raw address
                $rows .= $btn('Open link', $m[1]);
            } elseif (preg_match('/^\s*-\s+(.+)$/', $l, $m)) { // item
                $rows .= '<tr><td colspan="2" style="' . $td . ';font-weight:bold;color:#16181d;padding-top:10px">' . $ln($e($m[1])) . '</td></tr>';
            } elseif (preg_match('/^(\s*)([^:\n<>@]{1,40}):\s+(.+)$/', $l, $m) && !preg_match('#https?$#i', $m[2])) { // label: value
                $sub = $m[1] !== '';
                $rows .= '<tr><td style="' . $td . ';color:#6b7280;width:38%;padding-right:12px' . ($sub ? ';padding-left:12px' : '') . '">' . $e(trim($m[2])) . '</td><td style="' . $td . ';color:#16181d' . (preg_match('/^(Total|Status)$/i', trim($m[2])) ? ';font-weight:bold' : '') . '">' . $ln($e(trim($m[3]))) . '</td></tr>';
            } elseif (preg_match('/^\s*([^:\n]{1,40}):\s*$/', $l, $m)) { // section heading
                $rows .= '<tr><td colspan="2" style="padding:12px 0 4px;font-size:12px;font-weight:bold;letter-spacing:.06em;text-transform:uppercase;color:#d71f3a">' . $e($m[1]) . '</td></tr>';
            } else {
                $rows .= '<tr><td colspan="2" style="' . $td . ';color:#16181d">' . $ln($e(trim($l))) . '</td></tr>';
            }
        }
        if ($rows !== '') $body .= '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:0 0 14px">' . $rows . '</table>';
    }
    return '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;background:#f4f5f7;font-family:Arial,Helvetica,sans-serif;color:#16181d"><table role="presentation" width="100%" style="border-collapse:collapse"><tr><td align="center" style="padding:24px 12px">'
        . '<table role="presentation" width="100%" style="max-width:560px;background:#ffffff;border-radius:12px"><tr><td style="padding:24px 22px">' . $body
        . '</td></tr></table><p style="font-size:11px;color:#8a8f98;margin:14px 0 0">Satin Graphic · 50 Viceroy Rd, Unit 22–23, Vaughan, ON · (905) 695-9147</p></td></tr></table></body></html>';
}

/** Emails to customers always come from the company domain (never a personal mailbox). */
function mail_company(string $a): bool { return (bool)preg_match('/@(?:[a-z0-9-]+\.)*satingraphic\.ca$/i', trim($a)); }
/** SMTP is used only when it signs in as a company mailbox (info@ / no-reply@satingraphic.ca); otherwise the server sends as no-reply@satingraphic.ca. */
function mail_smtp_ok(array $s): bool { return $s['host'] !== '' && $s['user'] !== '' && $s['pass'] !== '' && mail_company($s['user']); }
/** The company signature under every website email. */
function mail_signature_html(): string {
    return '<table role="presentation" style="margin:22px 0 0;border-collapse:collapse;font-family:Arial,Helvetica,sans-serif"><tr>'
        . '<td style="padding:0 14px 0 0;border-right:3px solid #d71f3a;vertical-align:middle"><a href="https://satingraphic.ca/satin/"><img src="https://satingraphic.ca/satin/img/logo.png" width="150" alt="Satin Graphic" style="display:block;border:0"></a></td>'
        . '<td style="padding:0 0 0 14px;vertical-align:middle;font-size:12px;line-height:1.55;color:#4a5260"><b style="font-size:14px;color:#16181d">Satin Graphic</b><br>Vehicle wraps · Print · Signs · Apparel<br>'
        . '<a href="tel:+19056959147" style="color:#16181d;text-decoration:none">(905) 695-9147</a> · <a href="mailto:info@satingraphic.ca" style="color:#d71f3a;text-decoration:none">info@satingraphic.ca</a><br>'
        . '<a href="https://satingraphic.ca" style="color:#16181d;text-decoration:none">satingraphic.ca</a> · 50 Viceroy Rd, Unit 22–23, Vaughan, ON</td></tr></table>';
}
function mail_hdr(string $s): string { return preg_match('/[^\x20-\x7e]/', $s) ? '=?UTF-8?B?' . base64_encode($s) . '?=' : $s; }

/**
 * Sends one email. $html optional (made from the text when missing). $o: replyTo, fromName.
 * Returns true when the message was accepted by the SMTP server or by mail().
 */
function mail_out(string $to, string $subject, string $text, ?string $html = null, array $o = []): bool {
    if (!filter_var($to, FILTER_VALIDATE_EMAIL)) return false;
    $s = mail_settings();
    $from = filter_var($s['from'], FILTER_VALIDATE_EMAIL) ? $s['from'] : 'no-reply@satingraphic.ca';
    if (!mail_company($from)) $from = 'no-reply@satingraphic.ca';
    if (mail_smtp_ok($s)) $from = $s['user']; // Gmail / most SMTP servers only send as the signed-in mailbox (only a company mailbox is used)
    $name = str_replace(['"', "\r", "\n"], '', (string)($o['fromName'] ?? $s['fromName']));
    if ($name === '' || preg_match('/@/', $name)) $name = 'Satin Graphic';
    $reply = (string)($o['replyTo'] ?? $s['replyTo']);
    $html = $html ?? mail_text_html($text);
    if (stripos($html, 'satin/img/logo.png') === false) $html = preg_match('#</body>#i', $html) ? preg_replace('#</body>#i', '<div style="max-width:560px;margin:0 auto;padding:0 12px 20px">' . mail_signature_html() . '</div></body>', $html, 1) : $html . mail_signature_html();
    $text .= "\n\n--\nSatin Graphic · Vehicle wraps · Print · Signs · Apparel\n(905) 695-9147 · info@satingraphic.ca · satingraphic.ca\n50 Viceroy Rd, Unit 22–23, Vaughan, ON";
    $dom = substr(strrchr($from, '@'), 1) ?: 'satingraphic.ca';
    $b = 'satin-' . bin2hex(random_bytes(10));
    $qp = fn($x) => quoted_printable_encode(str_replace(["\r\n", "\r"], "\n", $x));
    $headers = [
        'Date: ' . date('r'),
        'From: ' . mail_hdr($name) . " <$from>",
        'Message-ID: <' . bin2hex(random_bytes(12)) . '@' . $dom . '>',
        'MIME-Version: 1.0',
        'Content-Type: multipart/alternative; boundary="' . $b . '"',
    ];
    if (filter_var($reply, FILTER_VALIDATE_EMAIL) && strcasecmp($reply, $from) !== 0) $headers[] = "Reply-To: $reply";
    $body = "--$b\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: quoted-printable\r\n\r\n" . $qp($text) . "\r\n"
        . "--$b\r\nContent-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: quoted-printable\r\n\r\n" . $qp($html) . "\r\n--$b--\r\n";
    $subj = mail_hdr($subject);
    if (mail_smtp_ok($s)) {
        try { smtp_send($s, $from, $to, array_merge(["To: $to", "Subject: $subj"], $headers), $body); return true; }
        catch (Throwable $e) { error_log('satin mail SMTP failed, using mail(): ' . $e->getMessage()); }
    }
    $body = str_replace("\r\n", "\n", $body); // mail() adds CR itself on most hosts
    return @mail($to, $subj, $body, implode("\r\n", $headers), '-f' . $from);
}

/** Minimal SMTP client: STARTTLS (587) or implicit TLS (465), AUTH LOGIN. Throws on any error. */
function smtp_send(array $s, string $from, string $to, array $headers, string $body): void {
    $port = (int)$s['port'] ?: 587; $host = (string)$s['host'];
    $ctx = stream_context_create(['ssl' => ['verify_peer' => true, 'verify_peer_name' => true, 'SNI_enabled' => true, 'peer_name' => $host]]);
    $fp = @stream_socket_client(($port === 465 ? 'ssl://' : 'tcp://') . $host . ':' . $port, $en, $es, 15, STREAM_CLIENT_CONNECT, $ctx);
    if (!$fp) throw new RuntimeException("connect $host:$port: $es");
    stream_set_timeout($fp, 20);
    $read = function () use ($fp): array { $all = ''; while (($l = fgets($fp, 2048)) !== false) { $all .= $l; if (strlen($l) < 4 || $l[3] === ' ') break; } return [(int)substr($all, 0, 3), $all]; };
    $cmd = function (string $c, array $ok) use ($fp, $read): string { if ($c !== '') fwrite($fp, $c . "\r\n"); [$code, $txt] = $read(); if (!in_array($code, $ok, true)) throw new RuntimeException(trim(preg_replace('/AUTH.*|[A-Za-z0-9+\/=]{20,}/', '', $c)) . ' → ' . trim($txt)); return $txt; };
    try {
        $cmd('', [220]);
        $ehlo = $cmd('EHLO satingraphic.ca', [250]);
        if ($port !== 465) {
            if (stripos($ehlo, 'STARTTLS') === false) throw new RuntimeException('server has no STARTTLS');
            $cmd('STARTTLS', [220]);
            if (!stream_socket_enable_crypto($fp, true, STREAM_CRYPTO_METHOD_TLS_CLIENT | (defined('STREAM_CRYPTO_METHOD_TLSv1_2_CLIENT') ? STREAM_CRYPTO_METHOD_TLSv1_2_CLIENT : 0))) throw new RuntimeException('TLS failed');
            $cmd('EHLO satingraphic.ca', [250]);
        }
        $cmd('AUTH LOGIN', [334]); $cmd(base64_encode((string)$s['user']), [334]); $cmd(base64_encode((string)$s['pass']), [235]);
        $cmd("MAIL FROM:<$from>", [250]); $cmd("RCPT TO:<$to>", [250, 251]); $cmd('DATA', [354]);
        $data = implode("\r\n", $headers) . "\r\n\r\n" . $body;
        $data = preg_replace('/^\./m', '..', str_replace(["\r\n", "\r"], ["\n", "\n"], $data));
        fwrite($fp, str_replace("\n", "\r\n", $data) . "\r\n.\r\n");
        $cmd('', [250]);
        @fwrite($fp, "QUIT\r\n");
    } finally { @fclose($fp); }
}

/** Pre-built MIME message (e.g. replies with attachments): same delivery path as mail_out (SMTP when set up, else mail() -f). */
function mail_raw(string $to, string $subject, string $headers, string $body): bool {
    if (!filter_var($to, FILTER_VALIDATE_EMAIL)) return false;
    $s = mail_settings();
    $from = filter_var($s['from'], FILTER_VALIDATE_EMAIL) ? $s['from'] : 'no-reply@satingraphic.ca';
    if (!mail_company($from)) $from = 'no-reply@satingraphic.ca';
    $useSmtp = mail_smtp_ok($s);
    if (!$useSmtp) $headers = preg_replace('/^From:\s*(.*?)<[^>]+>/mi', 'From: $1<' . $from . '>', $headers);
    if ($useSmtp && filter_var($s['user'], FILTER_VALIDATE_EMAIL)) { $from = $s['user']; $headers = preg_replace('/^From:\s*(.*?)<[^>]+>/mi', 'From: $1<' . $from . '>', $headers); }
    if (!preg_match('/^Date:/mi', $headers)) $headers = 'Date: ' . date('r') . "\r\n" . $headers;
    if (!preg_match('/^Message-ID:/mi', $headers)) $headers = 'Message-ID: <' . bin2hex(random_bytes(12)) . '@' . (substr(strrchr($from, '@'), 1) ?: 'satingraphic.ca') . ">\r\n" . $headers;
    if ($useSmtp) {
        try { smtp_send($s, $from, $to, array_merge(["To: $to", "Subject: $subject"], preg_split('/\r?\n(?![ \t])/', trim($headers))), $body); return true; }
        catch (Throwable $e) { error_log('satin mail SMTP failed, using mail(): ' . $e->getMessage()); }
    }
    return @mail($to, $subject, $body, $headers, '-f' . $from);
}