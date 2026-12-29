<?php
// Admin › Apparel products: the garments the website sells (apparel page rack and cards, Design Studio product list).
// List: <docroot>/satin/apparel/lineup.json  {items:[{id,name,fa,kind,product,colour,note,model,thumb,enabled}], updatedAt}
// Files: <docroot>/satin/apparel/media/<name>.(glb|g3dz|webp|png|jpg) — 3D models and pictures uploaded here.
//   GET  /api/admin/apparel          → {items, saved}   (items = [] until the first save: the screen then starts from the built-in list)
//   POST /api/admin/apparel/save     {items:[…]} → writes lineup.json
//   POST /api/admin/apparel/upload   multipart file=<.g3dz | image> → {url}
// Prices are not stored here: each garment points at a catalog product (Admin › Catalog), which keeps the authoritative price.
function ap_dir(): string { require_once __DIR__ . '/site_api.php'; return rtrim(docroot(), '/') . '/satin/apparel'; }
function ap_read(): array { $j = @json_decode((string)@file_get_contents(ap_dir() . '/lineup.json'), true); return is_array($j) && isset($j['items']) ? $j : ['items' => []]; }
function ap_str($v, int $n): string { return mb_substr(trim(preg_replace('/[\x00-\x1f<>]+/u', ' ', (string)$v)), 0, $n); }
function ap_url($v): string { $v = (string)$v; return preg_match('#^/(?:satin/apparel/(?:media|models)|studio/models)/[A-Za-z0-9._-]{1,120}$#', $v) ? $v : ''; }
// print areas of an inkdin model: {front|back: [[w,h] inches, [cx,cy] centre, [sw,sh] size] in model units}
function ap_ink($v): ?array { if (!is_array($v)) return null; $o = [];
    foreach (['front', 'back'] as $k) { $a = $v[$k] ?? null; if (!is_array($a) || count($a) !== 3) continue; $ok = true; $r = [];
        foreach ($a as $pair) { if (!is_array($pair) || count($pair) !== 2 || !is_numeric($pair[0]) || !is_numeric($pair[1])) { $ok = false; break; } $r[] = [round((float)$pair[0], 4), round((float)$pair[1], 4)]; }
        if ($ok) $o[$k] = $r; }
    return $o ?: null; }
function apparel_admin_route(string $r, string $method): void {
    if ($r === '/apparel' && $method === 'GET') { require_user('site.edit'); $j = ap_read(); json_out(['items' => $j['items'], 'saved' => is_file(ap_dir() . '/lineup.json')]); }
    if ($r === '/apparel/save' && $method === 'POST') {
        $u = require_user('site.edit'); $in = body_json(); $out = []; $seen = [];
        $kinds = ['tshirt', 'vneck', 'polo', 'sweatshirt', 'hoodie', 'cap', 'beanie', 'tank', 'joggers', 'bucket'];
        foreach (array_slice((array)($in['items'] ?? []), 0, 60) as $x) {
            if (!is_array($x)) continue;
            $id = substr(strtolower(preg_replace('/[^a-z0-9-]+/i', '-', (string)($x['id'] ?? ''))), 0, 60); $id = trim($id, '-');
            $product = (string)($x['product'] ?? '');
            if (!$id || isset($seen[$id]) || !preg_match('/^apparel-[a-z0-9-]{2,60}$/', $product)) continue; $seen[$id] = 1;
            $out[] = ['id' => $id, 'name' => ap_str($x['name'] ?? $id, 80) ?: $id, 'fa' => ap_str($x['fa'] ?? '', 80),
                'kind' => in_array($x['kind'] ?? '', $kinds, true) ? $x['kind'] : 'tshirt', 'product' => $product,
                'colour' => ap_str($x['colour'] ?? '', 40), 'note' => ap_str($x['note'] ?? '', 120),
                'model' => ap_url($x['model'] ?? ''), 'rot' => in_array((int)($x['rot'] ?? 0), [0, 90, 180, 270], true) ? (int)$x['rot'] : 0, 'ink' => ap_ink($x['ink'] ?? null), 'thumb' => ap_url($x['thumb'] ?? ''), 'enabled' => !empty($x['enabled'])];
        }
        if (!$out) json_out(['error' => 'Add at least one garment.'], 400);
        $d = ap_dir(); if (!is_dir($d)) @mkdir($d, 0755, true);
        $j = ['items' => $out, 'updatedAt' => now_iso()]; $tmp = "$d/lineup.json." . bin2hex(random_bytes(4));
        if (@file_put_contents($tmp, json_encode($j, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT)) === false || !@rename($tmp, "$d/lineup.json")) { @unlink($tmp); json_out(['error' => 'Could not save the list.'], 500); }
        audit($u, 'saved apparel products', count($out) . ' garments');
        json_out(['items' => $out, 'saved' => true]);
    }
    if ($r === '/apparel/upload' && $method === 'POST') {
        $u = require_user('site.edit');
        if (rate_limited('ap-upload:' . $u['id'], 80, 3600)) json_out(['error' => 'Too many uploads. Try again later.'], 429);
        note_attempt('ap-upload:' . $u['id']);
        $f = $_FILES['file'] ?? null;
        if (!$f || ($f['error'] ?? 1) !== UPLOAD_ERR_OK || !is_uploaded_file((string)$f['tmp_name'])) json_out(['error' => 'Upload failed. The file may be larger than the server allows.'], 400);
        if ((int)$f['size'] > 30 * 1024 * 1024) json_out(['error' => 'Files must be under 30 MB.'], 400);
        $b = (string)file_get_contents($f['tmp_name'], false, null, 0, 16); $ext = '';
        if (substr($b, 0, 4) === 'glTF') $ext = 'glb';
        elseif (substr($b, 0, 2) === "\x1f\x8b" || substr($b, 0, 4) === 'G3D1') $ext = 'g3dz';
        elseif (substr($b, 0, 8) === "\x89PNG\r\n\x1a\n") $ext = 'png';
        elseif (substr($b, 0, 3) === "\xff\xd8\xff") $ext = 'jpg';
        elseif (substr($b, 0, 4) === 'RIFF' && substr($b, 8, 4) === 'WEBP') $ext = 'webp';
        if (!$ext) json_out(['error' => 'Choose a .glb or .g3dz 3D model, or a PNG / JPG / WebP picture.'], 400);
        if ($ext === 'g3dz' && substr($b, 0, 2) === "\x1f\x8b") { $raw = @gzdecode((string)file_get_contents($f['tmp_name'])); if ($raw === false || substr($raw, 0, 4) !== 'G3D1') json_out(['error' => 'This 3D model file is damaged.'], 400); }
        $base = substr(strtolower(preg_replace('/[^a-z0-9]+/i', '-', pathinfo((string)$f['name'], PATHINFO_FILENAME))), 0, 50) ?: 'file';
        $d = ap_dir() . '/media'; if (!is_dir($d)) @mkdir($d, 0755, true);
        $name = trim($base, '-') . '-' . bin2hex(random_bytes(3)) . '.' . $ext;
        if (!@move_uploaded_file((string)$f['tmp_name'], "$d/$name")) json_out(['error' => 'Could not save the file.'], 500);
        @chmod("$d/$name", 0644); audit($u, 'uploaded apparel file', $name);
        json_out(['url' => '/satin/apparel/media/' . $name, 'type' => in_array($ext, ['g3dz', 'glb'], true) ? 'model' : 'image']);
    }
    json_out(['error' => 'Not found'], 404);
}
