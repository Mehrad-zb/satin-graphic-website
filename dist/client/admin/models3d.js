/* Satin Admin — 3D models: which vehicles the 3D Studio and the home page 3D section offer.
   Add a model (.satin3d file from the "Satin 3D Models" folder), turn models on/off, rename, reorder, remove.
   Needs app.js (window.SatinAdmin). API: /api/admin/wrap3d… (satin-new/wrap3d_admin.php). */
(() => {
'use strict';
const A = () => window.SatinAdmin;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (s, r = document) => r.querySelector(s);
let LIST = [];
const CSS = `.m3-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}
.m3-card{display:flex;flex-direction:column;gap:8px;padding:12px;border:1px solid var(--line,#e3e6ea);border-radius:14px;background:var(--card,#fff)}
.m3-card.off{opacity:.55}.m3-card img{width:100%;aspect-ratio:16/9;object-fit:contain;background:#f3f5f8;border-radius:10px}
.m3-card .m3-noimg{width:100%;aspect-ratio:16/9;display:grid;place-items:center;background:#f3f5f8;border-radius:10px;color:#8a929c;font-size:13px}
.m3-row{display:flex;gap:6px;align-items:center;flex-wrap:wrap}.m3-row .input{flex:1;min-width:0}
.m3-tag{font-size:11px;font-weight:700;padding:3px 8px;border-radius:999px;background:#e4f0fb;color:#2a6aa8}
.m3-drop{border:2px dashed #b9c6d4;border-radius:14px;padding:18px;text-align:center;color:#5b6472;margin-bottom:14px;cursor:pointer}
.m3-drop.on{border-color:#3b82c4;background:#eef6fd}`;

async function route() {
  if (!document.getElementById('m3-css')) { const st = document.createElement('style'); st.id = 'm3-css'; st.textContent = CSS; document.head.append(st); }
  const c = A().shell('3D models', 'Website', '<div class="card empty">Loading…</div>', '/models3d');
  $('[data-actions]').innerHTML = '<button class="btn sm" data-save>Save changes</button>';
  try { LIST = (await A().api('/wrap3d')).models; } catch (e) { c.innerHTML = `<div class="card err">${esc(e.message)}</div>`; return; }
  const draw = () => {
    c.innerHTML = `<label class="m3-drop" data-drop><input type="file" accept=".satin3d" multiple hidden data-file><b>+ Add 3D models</b><br>Drop .satin3d files here or click to choose (folder “Satin 3D Models” on your computer).</label>
      <p class="hint">${LIST.filter(m => m.enabled).length} of ${LIST.length} models are shown on the website. Use the arrows to change the order; “Ready-made designs” is available for vans and pickups that have a design layout.</p>
      <div class="m3-grid">${LIST.map((m, i) => `<div class="m3-card ${m.enabled ? '' : 'off'}" data-i="${i}">
        ${m.thumb ? `<img src="/satin/wrap3d/${esc(m.thumb)}" alt="" loading="lazy">` : '<div class="m3-noimg">No picture</div>'}
        <div class="m3-row"><input class="input" data-name value="${esc(m.name)}" aria-label="Name"><span class="m3-tag">${esc(m.kind || '3D')}</span></div>
        <div class="m3-row"><label><input type="checkbox" data-on ${m.enabled ? 'checked' : ''}> Show on website</label><label title="The car of the home page 3D hero"><input type="radio" name="m3hero" data-hero ${m.hero ? 'checked' : ''}> Home page car</label>${m.hasLayout ? `<label><input type="checkbox" data-des ${m.designs ? 'checked' : ''}> Ready-made designs</label>` : ''}</div>
        <div class="m3-row"><button class="btn sm ghost" data-up ${i ? '' : 'disabled'}>↑</button><button class="btn sm ghost" data-down ${i < LIST.length - 1 ? '' : 'disabled'}>↓</button><span style="flex:1"></span><button class="btn sm ghost" data-rm>Remove</button></div></div>`).join('')}</div>`;
    const drop = $('[data-drop]', c), file = $('[data-file]', c);
    file.onchange = () => add([...file.files]);
    drop.ondragover = e => { e.preventDefault(); drop.classList.add('on'); }; drop.ondragleave = () => drop.classList.remove('on');
    drop.ondrop = e => { e.preventDefault(); drop.classList.remove('on'); add([...e.dataTransfer.files]); };
    c.querySelectorAll('.m3-card').forEach(card => {
      const i = +card.dataset.i, m = LIST[i];
      $('[data-name]', card).oninput = e => { m.name = e.target.value; };
      $('[data-on]', card).onchange = e => { m.enabled = e.target.checked; card.classList.toggle('off', !m.enabled); };
      const d = $('[data-des]', card); if (d) d.onchange = e => { m.designs = e.target.checked; };
      $('[data-hero]', card).onchange = () => { LIST.forEach(x => { x.hero = x === m; }); };
      $('[data-up]', card).onclick = () => { [LIST[i - 1], LIST[i]] = [LIST[i], LIST[i - 1]]; draw(); };
      $('[data-down]', card).onclick = () => { [LIST[i + 1], LIST[i]] = [LIST[i], LIST[i + 1]]; draw(); };
      $('[data-rm]', card).onclick = () => A().confirmBox('Remove ' + m.name + '?', 'It disappears from the website. The file is kept on the server (models/_removed), so it can be added again.', async () => {
        try { LIST = (await A().api('/wrap3d/remove', {key: m.key})).models; A().toast('Removed.'); draw(); } catch (e) { A().toast(e.message); }
      }, {yesLabel: 'Remove', danger: true});
    });
  };
  async function add(files) {
    for (const f of files) {
      if (!/\.satin3d$/i.test(f.name)) { A().toast(f.name + ': choose a .satin3d file.'); continue; }
      A().toast('Uploading ' + f.name + '…');
      const fd = new FormData(); fd.append('file', f);
      try { LIST = (await A().apiForm('/wrap3d/upload', fd)).models; A().toast(f.name + ' added.'); } catch (e) { A().toast(f.name + ': ' + e.message); }
    }
    draw();
  }
  $('[data-save]').onclick = async () => {
    try { LIST = (await A().api('/wrap3d/save', {models: LIST.map(m => ({key: m.key, name: m.name, kind: m.kind, enabled: m.enabled, designs: m.designs, hero: !!m.hero}))})).models; A().toast('Saved. The website shows the new list now.'); draw(); }
    catch (e) { A().toast(e.message); }
  };
  draw();
}
window.SatinModels3D = { route };
})();