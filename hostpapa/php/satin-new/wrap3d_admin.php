<?php
// Admin › 3D models: the vehicles of the 3D Studio and the home page "See your vehicle wrapped" section.
// List: <docroot>/satin/wrap3d/models.json  {models:[{key,name,kind,file,thumb,enabled,designs,meta,layout?}]}
// Files: <docroot>/satin/wrap3d/models/<key>.satin3d (b"SAT3D1\n" + uint32 LE json length + JSON + gzip model) or <key>.m3d,
//        thumbnails <key>.webp. Removed models are moved to models/_removed/ (never deleted outright).
//   GET  /api/admin/wrap3d             → list
//   POST /api/admin/wrap3d/save        {models:[{key,name,kind,enabled,designs}]} → order / names / on-off
//   POST /api/admin/wrap3d/upload      multipart file=<.satin3d> → add or replace one model
//   POST /api/admin/wrap3d/remove      {key} → take a model out (file kept in models/_removed)
function w3_dir(): string { require_once __DIR__ . '/site_api.php'; return rtrim(docroot(), '/') . '/satin/wrap3d'; }
function w3_key(string $k): string { $k = strtolower(preg_replace('/[^a-zA-Z0-9_-]+/', '', $k)); return substr($k, 0, 48); }
function w3_read(): array {
    $d = w3_dir(); $j = @json_decode((string)@file_get_contents("$d/models.json"), true);
    if (is_array($j) && isset($j['models'])) return $j;
    // first run: start from meta.json (the nine models of the home page)
    $m = @json_decode((string)@file_get_contents("$d/meta.json"), true) ?: []; $out = [];
    foreach ($m as $k => $v) $out[] = ['key' => $k, 'name' => $v['name'] ?? $k, 'kind' => $v['kind'] ?? '', 'file' => "models/$k.m3d", 'thumb' => is_file("$d/models/$k.webp") ? "models/$k.webp" : '', 'enabled' => true, 'designs' => !empty($v['layout']), 'meta' => $v['meta'] ?? null, 'layout' => $v['layout'] ?? null];
    return ['models' => $out];
}
function w3_write(array $j): void {
    $d = w3_dir(); $tmp = "$d/models.json." . bin2hex(random_bytes(4));
    if (@file_put_contents($tmp, json_encode($j, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE)) === false || !@rename($tmp, "$d/models.json")) { @unlink($tmp); json_out(['error' => 'Could not save the model list.'], 500); }
}
function w3_public(array $j): array { // the list without the heavy meta, for the admin screen
    return ['models' => array_map(fn($m) => array_diff_key($m, ['meta' => 1, 'layout' => 1]) + ['hasLayout' => !empty($m['layout'])], $j['models'])];
}
function wrap3d_admin_route(string $r, string $method): void {
    if ($r === '/wrap3d' && $method === 'GET') { require_user('site.edit'); json_out(w3_public(w3_read())); }
    if ($r === '/wrap3d/save' && $method === 'POST') {
        $u = require_user('site.edit'); $in = body_json(); $j = w3_read(); $by = [];
        foreach ($j['models'] as $m) $by[$m['key']] = $m;
        $out = [];
        foreach (($in['models'] ?? []) as $x) {
            $k = w3_key((string)($x['key'] ?? '')); if (!$k || !isset($by[$k])) continue;
            $m = $by[$k]; unset($by[$k]);
            $m['name'] = mb_substr(trim((string)($x['name'] ?? $m['name'])), 0, 80) ?: $m['name'];
            $m['kind'] = mb_substr(trim((string)($x['kind'] ?? $m['kind'])), 0, 40);
            $m['enabled'] = !empty($x['enabled']); $m['designs'] = !empty($x['designs']) && !empty($m['layout']);
            if (!empty($x['hero'])) $m['hero'] = true; else unset($m['hero']); // the car of the home page 3D hero
            $out[] = $m;
        }
        foreach ($by as $m) $out[] = $m; // anything not sent keeps its place at the end
        $j['models'] = $out; w3_write($j); audit($u, 'saved 3D models', count($out) . ' models');
        json_out(w3_public($j));
    }
    if ($r === '/wrap3d/upload' && $method === 'POST') {
        $u = require_user('site.edit');
        if (rate_limited('w3-upload:' . $u['id'], 60, 3600)) json_out(['error' => 'Too many uploads. Try again later.'], 429);
        note_attempt('w3-upload:' . $u['id']);
        $f = $_FILES['file'] ?? null;
        if (!$f || ($f['error'] ?? 1) !== UPLOAD_ERR_OK || !is_uploaded_file((string)$f['tmp_name'])) json_out(['error' => 'Upload failed. The file may be larger than the server allows.'], 400);
        if ((int)$f['size'] > 40 * 1024 * 1024) json_out(['error' => 'Models must be under 40 MB.'], 400);
        $b = (string)file_get_contents($f['tmp_name']);
        if (substr($b, 0, 7) !== "SAT3D1\n") json_out(['error' => 'Choose a .satin3d model file (from the "Satin 3D Models" folder).'], 400);
        $n = unpack('V', substr($b, 7, 4))[1]; $info = json_decode(substr($b, 11, $n), true); $gz = substr($b, 11 + $n);
        if (!is_array($info) || empty($info['meta']['parts']) || substr($gz, 0, 2) !== "\x1f\x8b") json_out(['error' => 'This model file is damaged.'], 400);
        $raw = @gzdecode($gz); if ($raw === false) json_out(['error' => 'This model file is damaged.'], 400);
        $need = 0; foreach ($info['meta']['parts'] as $p) { $need = max($need, (int)$p['pos'] + (int)$p['nv'] * 6, (int)$p['idx'] + (int)$p['nt'] * 3 * (!empty($p['i32']) ? 4 : 2)); }
        if ($need !== strlen($raw)) json_out(['error' => 'The model and its description do not match.'], 400);
        $k = w3_key((string)($_POST['key'] ?? '') ?: (string)($info['key'] ?? '')); if (!$k) json_out(['error' => 'The model has no name.'], 400);
        $d = w3_dir() . '/models'; if (!is_dir($d)) @mkdir($d, 0755, true);
        if (!@file_put_contents("$d/$k.satin3d", $b)) json_out(['error' => 'Could not save the model.'], 500);
        $thumb = '';
        if (!empty($info['thumb']) && ($t = base64_decode((string)$info['thumb'], true)) && substr($t, 0, 4) === 'RIFF') { @file_put_contents("$d/$k.webp", $t); $thumb = "models/$k.webp"; }
        $j = w3_read(); $entry = ['key' => $k, 'name' => mb_substr((string)($info['name'] ?? $k), 0, 80), 'kind' => mb_substr((string)($info['kind'] ?? ''), 0, 40), 'file' => "models/$k.satin3d", 'thumb' => $thumb, 'enabled' => true, 'designs' => false, 'meta' => null, 'layout' => null];
        $found = false; foreach ($j['models'] as &$m) if ($m['key'] === $k) { $m = array_merge($m, ['file' => $entry['file'], 'thumb' => $thumb ?: $m['thumb'], 'meta' => null]); $found = true; } unset($m);
        if (!$found) $j['models'][] = $entry;
        w3_write($j); audit($u, 'added 3D model', $k);
        json_out(w3_public($j));
    }
    if ($r === '/wrap3d/remove' && $method === 'POST') {
        $u = require_user('site.edit'); $k = w3_key((string)(body_json()['key'] ?? '')); $j = w3_read();
        $j['models'] = array_values(array_filter($j['models'], fn($m) => $m['key'] !== $k));
        $d = w3_dir() . '/models'; @mkdir("$d/_removed", 0755, true);
        foreach (["$k.satin3d", "$k.webp"] as $f) if (is_file("$d/$f")) @rename("$d/$f", "$d/_removed/" . gmdate('Ymd-His') . "-$f");
        w3_write($j); audit($u, 'removed 3D model', $k);
        json_out(w3_public($j));
    }
    json_out(['error' => 'Not found'], 404);
}
