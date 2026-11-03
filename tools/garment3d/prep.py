#!/usr/bin/env python3
"""Turns a garment .glb (Sketchfab / Marvelous Designer export) into a small .g3d file for the Design Studio 3D view.
 - all meshes are merged in world space (UVs and textures dropped: the colour and the customer's artwork are applied live),
 - the model is turned to face +z, stood on y = 0, centred, and scaled to inches (--height = real garment height),
 - heavy meshes are simplified by vertex clustering to about --tris triangles,
 - positions are stored as int16, normals as int8, indices as uint32 → ~10× smaller than the source.
usage: prep.py in.glb out.g3d --height 29 --yaw 0 [--tris 70000]"""
import argparse, json, struct, numpy as np

CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}

def read_glb(path):
    d = open(path, 'rb').read(); jl = struct.unpack('<I', d[12:16])[0]
    j = json.loads(d[20:20 + jl]); bin_ = d[20 + jl + 8:]
    def acc(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t = np.dtype(CT[a['componentType']]); n = NC[a['type']]
        off = v.get('byteOffset', 0) + a.get('byteOffset', 0); stride = v.get('byteStride', 0) or t.itemsize * n
        raw = np.frombuffer(bin_, dtype=np.uint8, count=stride * (a['count'] - 1) + t.itemsize * n, offset=off)
        out = np.lib.stride_tricks.as_strided(raw, shape=(a['count'], t.itemsize * n), strides=(stride, 1)).copy().view(t).reshape(a['count'], n)
        if a.get('normalized'): out = out.astype(np.float32) / np.iinfo(t).max
        return out.astype(np.float64 if t == np.float32 else out.dtype)
    return j, acc

def quat_mat(q):
    x, y, z, w = q
    return np.array([[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w), 0], [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w), 0], [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y), 0], [0, 0, 0, 1]])

def node_mat(n):
    if 'matrix' in n: return np.array(n['matrix']).reshape(4, 4).T
    T = np.eye(4); T[:3, 3] = n.get('translation', [0, 0, 0])
    S = np.diag(list(n.get('scale', [1, 1, 1])) + [1])
    return T @ quat_mat(n.get('rotation', [0, 0, 0, 1])) @ S

def gather(j, acc, skip=()):
    P, N, I = [], [], []; base = 0
    def walk(i, M):
        nonlocal base
        n = j['nodes'][i]; M = M @ node_mat(n)
        if 'mesh' in n:
            for p in j['meshes'][n['mesh']]['primitives']:
                if p.get('mode', 4) != 4: continue
                mname = j['materials'][p['material']].get('name', '') if 'material' in p else ''
                if any(k.lower() in mname.lower() for k in skip): continue  # e.g. a print patch that came with the model
                pos = acc(p['attributes']['POSITION'])[:, :3]
                pw = (np.c_[pos, np.ones(len(pos))] @ M.T)[:, :3]
                if 'NORMAL' in p['attributes']:
                    nr = acc(p['attributes']['NORMAL'])[:, :3] @ np.linalg.inv(M[:3, :3])
                    nr /= np.linalg.norm(nr, axis=1, keepdims=True) + 1e-12
                else: nr = np.zeros_like(pw)
                idx = acc(p['indices']).ravel().astype(np.int64) if 'indices' in p else np.arange(len(pos))
                P.append(pw); N.append(nr); I.append(idx + base); base += len(pw)
        for c in n.get('children', []): walk(c, M)
    for r in j['scenes'][j.get('scene', 0)]['nodes']: walk(r, np.eye(4))
    return np.concatenate(P), np.concatenate(N), np.concatenate(I).reshape(-1, 3)

def face_normals(P, F):
    return np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]])

def cluster(P, N, F, target):
    """vertex clustering: snap vertices to a grid, merge each cell, drop collapsed triangles; grid refined until ≤ target"""
    span = (P.max(0) - P.min(0)).max(); lo, hi = span / 2000, span / 40; best = None
    for _ in range(14):
        h = (lo * hi) ** .5
        key = np.floor((P - P.min(0)) / h).astype(np.int64)
        sgn = 0
        k = (key[:, 0] * 73856093) ^ (key[:, 1] * 19349663) ^ (key[:, 2] * 83492791) ^ (sgn * 1000003)
        uniq, inv = np.unique(k, return_inverse=True)
        f = inv[F]; ok = (f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2]); f = f[ok]
        f = np.unique(np.sort(f, 1), axis=0, return_index=True)[1]; nf = len(f)
        if nf > target: lo = h          # too many triangles: bigger cells
        else: hi = h; best = h          # small enough: try finer cells for more detail
        if best and abs(nf - target) / target < .08: break
    h = best or hi
    key = np.floor((P - P.min(0)) / h).astype(np.int64); sgn = 0
    k = (key[:, 0] * 73856093) ^ (key[:, 1] * 19349663) ^ (key[:, 2] * 83492791) ^ (sgn * 1000003)
    uniq, inv = np.unique(k, return_inverse=True); m = len(uniq)
    cnt = np.bincount(inv, minlength=m)[:, None]
    P2 = np.zeros((m, 3)); np.add.at(P2, inv, P); P2 /= cnt
    N2 = np.zeros((m, 3)); np.add.at(N2, inv, N)
    F2 = inv[F]; ok = (F2[:, 0] != F2[:, 1]) & (F2[:, 1] != F2[:, 2]) & (F2[:, 0] != F2[:, 2]); F2 = F2[ok]
    # keep triangle winding consistent with the original surface normals
    fn = face_normals(P2, F2); avg = N2[F2].sum(1); flip = (fn * avg).sum(1) < 0; F2[flip] = F2[flip][:, [0, 2, 1]]
    _, keep = np.unique(np.sort(F2, 1), axis=0, return_index=True); F2 = F2[np.sort(keep)]
    used = np.unique(F2); remap = -np.ones(m, np.int64); remap[used] = np.arange(len(used))
    return P2[used], N2[used], remap[F2]

def visible_faces(P, F, dirs=160, res=900, tol=0.0):
    """faces that are the nearest surface from at least one of many view directions (orthographic, z-buffer on
    triangle samples). The inside layer of a garment sits a few mm behind the outside one and is never nearest."""
    span = (P.max(0) - P.min(0)).max(); cell = span / res
    # sample each triangle at its centroid and its 3 edge midpoints (dense meshes: enough for full coverage)
    A, B, C = P[F[:, 0]], P[F[:, 1]], P[F[:, 2]]
    S = np.concatenate([(A + B + C) / 3, (A + B) / 2, (B + C) / 2, (C + A) / 2]); fid = np.tile(np.arange(len(F)), 4)
    vis = np.zeros(len(F), bool); k = np.arange(dirs) + .5
    phi = np.arccos(1 - 2 * k / dirs); th = np.pi * (1 + 5 ** .5) * k
    D = np.c_[np.cos(th) * np.sin(phi), np.cos(phi), np.sin(th) * np.sin(phi)]
    for d in D:
        u = np.cross(d, [0, 1, 0] if abs(d[1]) < .9 else [1, 0, 0]); u /= np.linalg.norm(u); v = np.cross(d, u)
        iu = np.floor(S @ u / cell).astype(np.int64); iv = np.floor(S @ v / cell).astype(np.int64); z = S @ d
        key = (iu - iu.min()) * (iv.max() - iv.min() + 1) + (iv - iv.min())
        order = np.lexsort((-z, key)); ks = key[order]; first = np.r_[True, ks[1:] != ks[:-1]]
        best = np.zeros(key.max() + 1); best[ks[first]] = z[order][first]
        near = z >= best[key] - (tol or cell * 0.6)
        vis[fid[near]] = True
    return vis

def vertex_normals(P, F):
    fn = face_normals(P, F); N = np.zeros_like(P)
    for c in range(3): np.add.at(N, F[:, c], fn)
    return N / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-12)

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('src'); ap.add_argument('dst')
    ap.add_argument('--height', type=float, default=29); ap.add_argument('--yaw', type=float, default=0); ap.add_argument('--pitch', type=float, default=0)
    ap.add_argument('--tris', type=int, default=70000); ap.add_argument('--outer', action='store_true'); ap.add_argument('--width', type=float, default=0, help='torso width (inches) at --width-at of the height; overrides --height');  ap.add_argument('--width-at', type=float, default=.45); ap.add_argument('--skip', default=''); ap.add_argument('--res', type=int, default=900); ap.add_argument('--v2', action='store_true'); ap.add_argument('--tol', type=float, default=0.0004); a = ap.parse_args()
    j, acc = read_glb(a.src); P, N, F = gather(j, acc, [k for k in a.skip.split(',') if k])
    for ang, axis in ((a.pitch, 0), (a.yaw, 1)):
        if not ang: continue
        t = np.radians(ang); c, s = np.cos(t), np.sin(t)
        R = np.array([[1, 0, 0], [0, c, -s], [0, s, c]]) if axis == 0 else np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
        P = P @ R.T; N = N @ R.T
    if not np.abs(N).sum(): N = vertex_normals(P, F)
    src_tris = len(F)
    if a.outer:  # cloth exported with thickness: keep only what can be seen from outside (the inside is drawn as its back face)
        sp = (P.max(0) - P.min(0)).max(); keep = visible_faces(P, F, res=a.res, tol=sp * a.tol)
        F = F[keep]
        used = np.unique(F); remap = -np.ones(len(P), np.int64); remap[used] = np.arange(len(used)); P, N, F = P[used], N[used], remap[F]
    if len(F) > a.tris: P, N, F = cluster(P, N, F, a.tris)
    N = vertex_normals(P, F)  # smooth normals of the final surface
    lo, hi = P.min(0), P.max(0); s = a.height / (hi[1] - lo[1])
    if a.width:  # scale by the body width (matches the flat print-area proportions of the 2D studio)
        y = lo[1] + a.width_at * (hi[1] - lo[1]); m = np.abs(P[:, 1] - y) < 0.012 * (hi[1] - lo[1]); xs = np.sort(P[m][:, 0])
        c = (lo[0] + hi[0]) / 2; gap = 0.03 * (hi[1] - lo[1]); i = min(np.searchsorted(xs, c), len(xs) - 1); l = r = i
        while l > 0 and xs[l] - xs[l - 1] < gap: l -= 1
        while r < len(xs) - 1 and xs[r + 1] - xs[r] < gap: r += 1
        s = a.width / (xs[r] - xs[l])
    P = (P - [(lo[0] + hi[0]) / 2, lo[1], (lo[2] + hi[2]) / 2]) * s
    lo, hi = P.min(0), P.max(0); ext = np.maximum(np.abs(lo), np.abs(hi)).max()
    q = np.round(P / ext * 32767).astype(np.int16); n8 = np.round(N * 127).astype(np.int8)
    if a.v2:  # weld equal positions, delta-code positions and triangle indices; normals are computed in the browser
        u, inv = np.unique(q, axis=0, return_inverse=True); inv = inv.ravel(); F2 = inv[F]
        # vertex order = first use by the triangles (keeps index deltas small)
        order = np.unique(F2.ravel(), return_index=True)[1]; first = F2.ravel()[np.sort(order)]
        remap = np.empty(len(u), np.int64); remap[first] = np.arange(len(first)); qv = u[first]; F2 = remap[F2]
        F2 = F2[(F2[:, 0] != F2[:, 1]) & (F2[:, 1] != F2[:, 2]) & (F2[:, 0] != F2[:, 2])]
        dq = np.diff(np.vstack([np.zeros((1, 3), np.int64), qv.astype(np.int64)]), axis=0).astype(np.int16)  # wraps like int16
        di = np.diff(np.r_[0, F2.ravel()]); zz = ((di << 1) ^ (di >> 63)).astype(np.uint64); vb = bytearray()
        for v in zz.tolist():
            while v >= 128: vb.append((v & 127) | 128); v >>= 7
            vb.append(v)
        head = json.dumps({'v': 2, 'verts': len(qv), 'tris': len(F2), 'idxBytes': len(vb), 'scale': float(ext), 'min': lo.round(3).tolist(), 'max': hi.round(3).tolist()}).encode()
        head += b' ' * (-len(head) % 4)
        # byte planes (low bytes, then high bytes) compress much better
        pl = dq.view(np.uint8).reshape(-1, 2)
        with open(a.dst, 'wb') as o:
            o.write(b'G3D1'); o.write(struct.pack('<I', len(head))); o.write(head); o.write(pl[:, 0].tobytes()); o.write(pl[:, 1].tobytes()); o.write(bytes(vb))
        print(f'{a.src}: {src_tris} → {len(F2)} triangles, {len(qv)} vertices (v2), size {hi - lo} in, {round(len(open(a.dst, "rb").read()) / 1e6, 2)} MB')
        return
    head = json.dumps({'v': 1, 'verts': len(P), 'tris': len(F), 'scale': float(ext), 'min': lo.round(3).tolist(), 'max': hi.round(3).tolist()}).encode()
    head += b' ' * (-len(head) % 4)
    with open(a.dst, 'wb') as o:
        o.write(b'G3D1'); o.write(struct.pack('<I', len(head))); o.write(head)
        o.write(q.tobytes()); o.write(b'\0' * (-q.nbytes % 4)); o.write(np.c_[n8, np.zeros(len(n8), np.int8)].tobytes()); o.write(F.astype(np.uint32).tobytes())
    print(f'{a.src}: {src_tris} → {len(F)} triangles, {len(P)} vertices, size {hi - lo} in, {round(len(open(a.dst, "rb").read()) / 1e6, 2)} MB')

main()
