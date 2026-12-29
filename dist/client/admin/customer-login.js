/* Satin Admin — Customer login (Google / Facebook / email settings) and website customer accounts. Needs app.js (window.SatinAdmin). */
(() => {
'use strict';
const A = () => window.SatinAdmin;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (s, r = document) => r.querySelector(s);
const METHOD = { email: 'Email', password: 'Email', google: 'Google', facebook: 'Facebook' };
const methodPills = list => list.length ? list.map(m => `<span class="pill ${m === 'google' ? 'confirmed' : m === 'facebook' ? 'contacted' : ''}">${METHOD[m] || esc(m)}</span>`).join(' ') : '<span class="hint">—</span>';

async function route(path) {
  if (path === '/customer-login') return view();
}

async function view() {
  const c = A().shell('Customer login & accounts', 'Website', '<div class="card empty">Loading…</div>', '/customer-login');
  const canSet = A().can('settings.edit'), canList = A().can('invoices.view');
  const [st, acc] = await Promise.all([canSet ? A().api('/customer-login') : null, canList ? A().api('/customer-accounts') : null]);
  const s = st && st.settings;
  const copy = (v, key) => `<div class="copy"><input class="input" readonly value="${esc(v)}" data-copyval="${key}"><button class="btn ghost sm" type="button" data-copy="${key}">Copy</button></div>`;
  c.innerHTML = `${s ? `<div class="grid g2 shop-provs">
      <div class="card shop-prov"><b>Google</b> ${s.google.ready ? '<span class="pill confirmed">On</span>' : '<span class="pill">Not configured</span>'}<small>${s.google.ready ? 'Customers see “Continue with Google” on the sign-in page.' : 'The Google button stays hidden until the Client ID and secret are saved.'}</small></div>
      <div class="card shop-prov"><b>Facebook</b> ${s.facebook.ready ? '<span class="pill confirmed">On</span>' : '<span class="pill">Not configured</span>'}<small>${s.facebook.ready ? 'Customers see “Continue with Facebook”.' : 'The Facebook button stays hidden until the App ID and secret are saved.'}</small></div></div>
    <div class="grid g2 shop-pay"><div class="card"><h2>Sign-in options</h2><div data-msg></div><form data-f>
      <label class="field"><span><input type="checkbox" name="emailEnabled" ${s.emailEnabled ? 'checked' : ''} style="width:auto"> Email &amp; password sign-up and sign-in</span><div class="hint">New accounts must confirm their email before they can sign in. Orders and invoices are matched to an account by its confirmed email.</div></label>
      <h3 style="margin:18px 0 6px">Google</h3>
      <label class="field"><span>Client ID</span><input name="googleClientId" value="${esc(s.google.clientId)}" placeholder="1234567890-abc….apps.googleusercontent.com" autocomplete="off"></label>
      <label class="field"><span>Client secret ${s.google.secretSet ? `<small class="pill">${esc(s.google.secretHint)}</small>` : ''}</span><input name="googleClientSecret" type="password" autocomplete="new-password" placeholder="${s.google.secretSet ? 'Saved — leave empty to keep it' : 'Paste the client secret (GOCSPX-…)'}"><div class="hint">Write-only: after saving, only the last 4 characters are shown.</div></label>
      <label class="field"><span>Authorized redirect URI — paste this in Google Cloud</span>${copy(s.google.redirectUri, 'g')}</label>
      <label class="field"><span>Authorized JavaScript origin</span>${copy(s.google.origin, 'go')}</label>
      <label class="field"><span><input type="checkbox" name="googleEnabled" ${s.google.enabled ? 'checked' : ''} style="width:auto"> Show “Continue with Google”</span></label>
      <h3 style="margin:18px 0 6px">Facebook</h3>
      <label class="field"><span>App ID</span><input name="facebookAppId" value="${esc(s.facebook.appId)}" placeholder="e.g. 1234567890123456" autocomplete="off"></label>
      <label class="field"><span>App secret ${s.facebook.secretSet ? `<small class="pill">${esc(s.facebook.secretHint)}</small>` : ''}</span><input name="facebookAppSecret" type="password" autocomplete="new-password" placeholder="${s.facebook.secretSet ? 'Saved — leave empty to keep it' : 'Paste the App secret'}"></label>
      <label class="field"><span>Valid OAuth Redirect URI — paste this in Meta for Developers</span>${copy(s.facebook.redirectUri, 'f')}</label>
      <label class="field"><span><input type="checkbox" name="facebookEnabled" ${s.facebook.enabled ? 'checked' : ''} style="width:auto"> Show “Continue with Facebook”</span></label>
      <div class="shop-acts"><button class="btn" type="submit">Save</button>${s.google.secretSet ? '<button class="btn danger sm" type="button" data-clear="Google">Remove Google secret</button>' : ''}${s.facebook.secretSet ? '<button class="btn danger sm" type="button" data-clear="Facebook">Remove Facebook secret</button>' : ''}</div>
      ${s.updatedAt ? `<p class="hint">Last saved ${esc(A().fmtDate(s.updatedAt))} by ${esc(s.updatedBy || '—')}</p>` : ''}
      <p class="hint">Test: open <a href="/satin/login/" target="_blank" rel="noopener">/satin/login/</a> in a private window after saving.</p>
    </form></div>
    <div class="card shop-help"><h2>Google setup / راه‌اندازی Google</h2>
      <ol><li>Open <a href="https://console.cloud.google.com/auth/overview" target="_blank" rel="noopener">console.cloud.google.com</a> and create (or pick) a project, e.g. “Satin Website”.</li>
      <li><b>Google Auth Platform → Branding</b> (OAuth consent screen): app name <b>Satin Graphic</b>, support email, logo, home page <code>https://satingraphic.ca</code>, privacy policy and terms links; <b>Authorized domains</b>: <code>satingraphic.ca</code>. <b>Audience</b>: External, then <b>Publish app</b>. Scopes needed: only <code>openid</code>, <code>email</code>, <code>profile</code>.</li>
      <li><b>Clients → Create client</b> → type <b>Web application</b>. Add the <b>Authorized JavaScript origin</b> and the <b>Authorized redirect URI</b> shown here (exactly, including https and the path).</li>
      <li>Copy the <b>Client ID</b> and <b>Client secret</b>, paste them here and Save.</li></ol>
      <div dir="rtl" lang="fa" class="shop-fa"><ol><li>به <a href="https://console.cloud.google.com/auth/overview" target="_blank" rel="noopener">console.cloud.google.com</a> بروید و یک پروژه بسازید (مثلاً Satin Website).</li>
      <li>در <b>Google Auth Platform → Branding</b> نام اپ را <b>Satin Graphic</b> بگذارید، ایمیل پشتیبانی، لوگو، آدرس سایت و لینک Privacy Policy و Terms را وارد کنید و در <b>Authorized domains</b> دامنهٔ <code>satingraphic.ca</code> را اضافه کنید. در <b>Audience</b> گزینهٔ External را انتخاب و <b>Publish app</b> را بزنید. فقط دسترسی‌های openid، email و profile لازم است.</li>
      <li>در <b>Clients → Create client</b> نوع <b>Web application</b> را انتخاب کنید. <b>Authorized JavaScript origin</b> و <b>Authorized redirect URI</b> همین صفحه را دقیقاً کپی کنید.</li>
      <li><b>Client ID</b> و <b>Client secret</b> را کپی کنید، اینجا وارد کنید و ذخیره بزنید.</li></ol></div>
      <h2 style="margin-top:22px">Facebook setup / راه‌اندازی Facebook</h2>
      <ol><li>Open <a href="https://developers.facebook.com/apps" target="_blank" rel="noopener">developers.facebook.com/apps</a> → <b>Create app</b> → use case <b>Authenticate and request data from users with Facebook Login</b>.</li>
      <li><b>Use cases → Facebook Login → Customize</b>: add the <b>email</b> permission (public_profile is included).</li>
      <li><b>Facebook Login → Settings</b>: paste the <b>Valid OAuth Redirect URI</b> shown here. Keep Client OAuth login, Web OAuth login, Enforce HTTPS and Strict Mode <b>on</b>.</li>
      <li><b>App settings → Basic</b>: App domains <code>satingraphic.ca</code>, Privacy Policy URL, Terms of Service URL, User data deletion → instructions URL (your privacy policy page), category and icon. Copy the <b>App ID</b> and the <b>App secret</b> (Show) and paste them here.</li>
      <li>Switch the app to <b>Live</b> (Publish). In development mode only people with a role on the app can sign in.</li></ol>
      <div dir="rtl" lang="fa" class="shop-fa"><ol><li>به <a href="https://developers.facebook.com/apps" target="_blank" rel="noopener">developers.facebook.com/apps</a> بروید ← <b>Create app</b> ← کاربرد <b>Authenticate and request data from users with Facebook Login</b>.</li>
      <li>در <b>Use cases → Facebook Login → Customize</b> مجوز <b>email</b> را اضافه کنید.</li>
      <li>در <b>Facebook Login → Settings</b> آدرس <b>Valid OAuth Redirect URI</b> همین صفحه را وارد کنید؛ گزینه‌های Client OAuth login، Web OAuth login، Enforce HTTPS و Strict Mode روشن بمانند.</li>
      <li>در <b>App settings → Basic</b> دامنهٔ <code>satingraphic.ca</code>، لینک Privacy Policy، Terms و User data deletion (صفحهٔ حریم خصوصی) را وارد کنید. <b>App ID</b> و <b>App secret</b> را کپی و اینجا ذخیره کنید.</li>
      <li>اپ را <b>Live</b> کنید؛ در حالت Development فقط افرادی که روی اپ نقش دارند می‌توانند وارد شوند.</li></ol>
      <p>کلیدهای مخفی (Secret) فقط در دیتابیس سرور ذخیره می‌شوند و دیگر نمایش داده نمی‌شوند (فقط ۴ رقم آخر). دکمه‌های Google و Facebook تا وقتی تنظیم نشده‌اند به مشتری نشان داده نمی‌شوند.</p></div></div></div>` : ''}
    ${acc ? resellerCard(acc.accounts) : ''}
    ${acc ? '<div class="card" style="margin-top:18px" data-rsd><h2>Reseller discounts</h2><p class="hint">Loading…</p></div>' : ''}
    ${acc ? `<div class="card" style="margin-top:18px"><h2>Website accounts <small class="hint">${acc.accounts.length}</small> <a class="btn ghost sm" href="#/web-members" style="float:right">Open Website members (filters, designs) →</a></h2><div class="toolbar"><input class="input" data-q placeholder="Search name, email, phone"></div><div data-list></div></div>` : ''}`;
  c.querySelectorAll('[data-copy]').forEach(b => b.onclick = () => { navigator.clipboard.writeText($(`[data-copyval="${b.dataset.copy}"]`, c).value); A().toast('Copied'); });
  const f = $('[data-f]', c);
  const msg = t => { $('[data-msg]', c).innerHTML = `<div class="err">${esc(t)}</div>`; };
  if (f) {
    f.onsubmit = async e => { e.preventDefault();
      try { await A().api('/customer-login', { emailEnabled: f.emailEnabled.checked, googleClientId: f.googleClientId.value.trim(), googleClientSecret: f.googleClientSecret.value.trim(), googleEnabled: f.googleEnabled.checked,
          facebookAppId: f.facebookAppId.value.trim(), facebookAppSecret: f.facebookAppSecret.value.trim(), facebookEnabled: f.facebookEnabled.checked });
        A().toast('Customer login settings saved'); view(); } catch (er) { msg(er.message); } };
    c.querySelectorAll('[data-clear]').forEach(b => b.onclick = () => A().confirmBox(`Remove the ${b.dataset.clear} secret?`, `“Continue with ${b.dataset.clear}” disappears from the sign-in page until you enter it again.`, async () => {
      try { await A().api('/customer-login', b.dataset.clear === 'Google' ? { clearGoogle: true } : { clearFacebook: true }); view(); } catch (er) { msg(er.message); } }));
  }
  if (acc) {
    const draw = () => {
      const q = $('[data-q]', c).value.trim().toLowerCase();
      const rows = acc.accounts.filter(a => !q || [a.name, a.email, a.phone, a.company].join(' ').toLowerCase().includes(q));
      $('[data-list]', c).innerHTML = rows.length ? `<table class="table"><thead><tr><th>Customer</th><th>Sign-in</th><th>Email</th><th>Reseller</th><th class="num">Orders</th><th>Joined</th><th>Last sign-in</th><th></th></tr></thead><tbody>${rows.slice(0, 500).map(a => `<tr>
        <td><b>${esc(a.name)}</b><small>${esc([a.email, a.phone].filter(Boolean).join(' · '))}</small></td><td>${methodPills(a.methods)}</td>
        <td>${a.verified ? '<span class="pill confirmed">Confirmed</span>' : '<span class="pill">Not confirmed</span>'}${a.status !== 'active' ? ' <span class="pill cancelled">Disabled</span>' : ''}</td>
        <td>${resellerCell(a)}</td>
        <td class="num">${a.orders ? `<a href="#/orders?q=${encodeURIComponent(a.email)}">${a.orders}</a>` : '0'}</td><td>${esc(A().fmtDate(a.createdAt))}</td><td>${a.lastLogin ? esc(A().fmtDate(a.lastLogin)) + (a.lastMethod ? ` <small>${esc(METHOD[a.lastMethod] || a.lastMethod)}</small>` : '') : '—'}</td>
        <td style="text-align:right">${A().can('members.manage') ? `<button class="btn ghost sm" data-st="${esc(a.id)}" data-to="${a.status === 'active' ? 'disabled' : 'active'}">${a.status === 'active' ? 'Disable' : 'Enable'}</button>` : ''}</td></tr>`).join('')}</tbody></table>`
        : `<div class="empty">${acc.accounts.length ? 'No accounts match.' : 'No customer has created a website account yet.'}</div>`;
      bindReseller(c);
      c.querySelectorAll('[data-st]').forEach(b => b.onclick = () => A().confirmBox(b.dataset.to === 'disabled' ? 'Disable this account?' : 'Enable this account?', b.dataset.to === 'disabled' ? 'The customer is signed out and cannot sign in until you enable the account again. Orders are kept.' : 'The customer can sign in again.', async () => {
        try { await A().api('/customer-accounts/status', { id: b.dataset.st, status: b.dataset.to }); view(); } catch (er) { A().toast(er.message); } }));
    };
    $('[data-q]', c).oninput = draw; draw(); bindReseller(c); discounts($('[data-rsd]', c));
  }
}
/* Reseller (trade) accounts, Dec 2026: customers apply when they sign up or from My account; approved ones see reseller prices
   (regular − 10 %) and the trade shop. Approve / decline here; the customer gets an email. */
const RS_TYPE = { installer: 'Wrap installer', 'sign-shop': 'Sign shop', 'print-shop': 'Print shop', dealer: 'Car dealer', designer: 'Designer / agency', other: 'Other' };
function resellerCell(a) {
  const st = a.reseller || '', can = A().can('invoices.edit');
  const pill = st === 'approved' ? '<span class="pill confirmed">Reseller</span>' : st === 'pending' ? '<span class="pill contacted">Applied</span>' : st === 'rejected' ? '<span class="pill cancelled">Declined</span>' : '<span class="hint">—</span>';
  const btns = !can ? '' : st === 'approved' ? `<button class="btn ghost sm" data-rs="${esc(a.id)}" data-rs-to="">Remove</button>`
    : `<button class="btn sm" data-rs="${esc(a.id)}" data-rs-to="approved">Approve</button>${st === 'pending' ? ` <button class="btn ghost sm" data-rs="${esc(a.id)}" data-rs-to="rejected">Decline</button>` : ''}`;
  return `${pill} ${btns}`;
}
function resellerCard(list) {
  const p = list.filter(a => a.reseller === 'pending');
  if (!p.length) return '';
  const tel = n => n ? `<a href="tel:${esc(String(n).replace(/[^\d+]/g, ''))}"><b>${esc(n)}</b></a>` : '<span class="pill cancelled">No phone</span>';
  return `<div class="card" style="margin-top:18px"><h2>Reseller applications <span class="pill contacted">${p.length}</span></h2>
    <p class="hint">Before approving: call the business phone, check the website and that the email belongs to the company. Write what you found in the note — it is saved with the account.</p>
    <table class="table"><thead><tr><th>Business</th><th>Contact & checks</th><th>Website / business no.</th><th>Applied</th><th style="min-width:260px">Note & decision</th></tr></thead><tbody>${p.map(a => { const i = a.resellerInfo || {};
    const emailPill = i.freeEmail ? '<span class="pill cancelled">Personal email</span>' : '<span class="pill confirmed">Company email</span>';
    const match = i.domainMatch ? ' <span class="pill confirmed">Email = website domain</span>' : (i.website && !i.freeEmail ? ' <span class="pill">Domain differs</span>' : '');
    return `<tr><td><b>${esc(i.company || a.company || '—')}</b><small>${esc(RS_TYPE[i.type] || i.type || '')}</small>${i.note ? `<small>“${esc(i.note)}”</small>` : ''}</td>
      <td>${esc(a.name)}<br>${tel(i.phone || a.phone)}<small>${esc(a.email)}</small><div style="margin-top:4px">${emailPill}${match}${a.verified ? '' : ' <span class="pill">Email not confirmed</span>'}</div></td>
      <td>${i.website ? `<a href="${esc(i.website)}" target="_blank" rel="noopener noreferrer">${esc(i.website.replace(/^https?:\/\//, ''))}</a>` : '<span class="hint">no website</span>'}<small>${esc(i.businessNumber || '')}</small></td>
      <td>${esc(A().fmtDate(i.appliedAt || a.resellerAt))}</td>
      <td><textarea class="input" rows="2" data-rs-note="${esc(a.id)}" placeholder="e.g. Called 3 Dec, spoke to owner, real shop">${esc(i.adminNote || '')}</textarea>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">${A().can('invoices.edit') ? `<button class="btn sm" data-rs="${esc(a.id)}" data-rs-to="approved">Approve</button><button class="btn ghost sm" data-rs="${esc(a.id)}" data-rs-to="rejected">Decline</button><button class="btn ghost sm" data-rs-save="${esc(a.id)}">Save note</button>` : ''}</div>
        ${i.adminNoteBy ? `<small class="hint">Note by ${esc(i.adminNoteBy)} · ${esc(A().fmtDate(i.adminNoteAt))}</small>` : ''}</td></tr>`; }).join('')}</tbody></table>
    <p class="hint">Approved resellers see prices 10 % lower everywhere on the site, the discount is applied at checkout, and the trade shop (wrap prints, materials, wrap designs, templates, design services) opens for them. They get an email when you approve or decline.</p></div>`;
}
function bindReseller(c) {
  c.querySelectorAll('[data-rs]').forEach(b => b.onclick = () => {
    const to = b.dataset.rsTo, T = { approved: ['Approve this reseller?', 'They get reseller prices and the trade shop, and an email saying the account is approved.'], rejected: ['Decline this application?', 'They get a polite email. Their regular account keeps working.'], '': ['Remove reseller access?', 'They go back to regular prices. No email is sent.'] }[to];
    const n = c.querySelector(`[data-rs-note="${b.dataset.rs}"]`);
    A().confirmBox(T[0], T[1], async () => { try { await A().api('/customer-accounts/reseller', { id: b.dataset.rs, status: to, ...(n ? { note: n.value } : {}) }); A().toast('Saved'); view(); } catch (er) { A().toast(er.message); } });
  });
  c.querySelectorAll('[data-rs-save]').forEach(b => b.onclick = async () => {
    const n = c.querySelector(`[data-rs-note="${b.dataset.rsSave}"]`);
    try { await A().api('/customer-accounts/reseller', { id: b.dataset.rsSave, status: 'pending', note: n ? n.value : '', noteOnly: true }); A().toast('Note saved'); } catch (er) { A().toast(er.message); }
  });
}

/* Reseller discounts (Dec 2026): a default %, and a different % for any category or product. A reseller can also get their own %
   (Website members → View). Per cart line: product % → else category % → else default %; a reseller's own % wins when it is higher. */
async function discounts(box) {
  if (!box) return;
  let d; try { d = await A().api('/customer-accounts/reseller-rules'); } catch (e) { box.innerHTML = `<h2>Reseller discounts</h2><div class="err">${esc(e.message)}</div>`; return; }
  const R = d.rules, can = A().can('invoices.edit'), dis = can ? '' : ' disabled';
  const inp = (k, v, ph) => `<input class="input" type="number" min="0" max="60" step="0.5" ${k} value="${v ?? ''}" placeholder="${ph}" style="width:90px"${dis}>`;
  box.innerHTML = `<h2>Reseller discounts</h2>
    <p class="hint">What approved resellers save. Leave a box empty to use the default. For each item in the cart the product % is used, otherwise its category %, otherwise the default. A reseller with their own % (set in Website members → View) gets their own % when it is higher.</p>
    <label class="field" style="max-width:260px"><span>Default reseller discount (%)</span>${inp('data-def', R.default, '10')}</label>
    <h3 style="margin:16px 0 6px">By category</h3>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px">${d.categories.map(c => `<label style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 10px;border:1px solid var(--line,#e5e7eb);border-radius:10px"><span>${esc(c.name)}</span><span style="white-space:nowrap">${inp(`data-cat="${esc(c.id)}"`, R.categories[c.id], 'default')} %</span></label>`).join('')}</div>
    <h3 style="margin:16px 0 6px">By product <small class="hint" data-pc></small></h3>
    <div class="toolbar" style="display:flex;gap:8px;flex-wrap:wrap"><input class="input" data-pq placeholder="Search products" style="flex:1;min-width:200px"><label style="display:flex;align-items:center;gap:6px"><input type="checkbox" data-ponly style="width:auto"> Only products with their own %</label></div>
    <div data-plist style="max-height:420px;overflow:auto;margin-top:8px"></div>
    ${can ? '<div class="shop-acts" style="margin-top:12px"><button class="btn" data-rsd-save>Save discounts</button> <span class="hint" data-rsd-msg></span></div>' : ''}`;
  const P = { ...R.products }, cat = Object.fromEntries(d.categories.map(c => [c.id, c.name]));
  const drawP = () => {
    const q = box.querySelector('[data-pq]').value.trim().toLowerCase(), only = box.querySelector('[data-ponly]').checked;
    const rows = d.products.filter(p => (!only || P[p.id] !== undefined) && (!q || (p.name + ' ' + p.id + ' ' + (cat[p.cat] || '')).toLowerCase().includes(q)));
    box.querySelector('[data-pc]').textContent = `${Object.keys(P).length} with their own %`;
    box.querySelector('[data-plist]').innerHTML = `<table class="table"><thead><tr><th>Product</th><th>Category</th><th style="width:130px">Reseller %</th></tr></thead><tbody>${rows.slice(0, 300).map(p => `<tr><td><b>${esc(p.name)}</b><small>${esc(p.path || p.id)}</small></td><td>${esc(cat[p.cat] || p.cat)}</td><td>${inp(`data-prod="${esc(p.id)}"`, P[p.id], R.categories[p.cat] ?? 'default')} %</td></tr>`).join('')}</tbody></table>${rows.length > 300 ? '<p class="hint">Showing 300 — search to narrow.</p>' : ''}`;
    box.querySelectorAll('[data-prod]').forEach(i => i.oninput = () => { if (i.value === '') delete P[i.dataset.prod]; else P[i.dataset.prod] = i.value; box.querySelector('[data-pc]').textContent = `${Object.keys(P).length} with their own %`; });
  };
  box.querySelector('[data-pq]').oninput = drawP; box.querySelector('[data-ponly]').onchange = drawP; drawP();
  const sv = box.querySelector('[data-rsd-save]');
  if (sv) sv.onclick = async () => {
    const cats = {}; box.querySelectorAll('[data-cat]').forEach(i => { if (i.value !== '') cats[i.dataset.cat] = i.value; });
    sv.disabled = true; const msg = box.querySelector('[data-rsd-msg]'); msg.textContent = 'Saving…';
    try { const r = await A().api('/customer-accounts/reseller-rules', { default: box.querySelector('[data-def]').value, categories: cats, products: P }); Object.assign(R, r.rules); msg.textContent = 'Saved — the website uses the new discounts now.'; A().toast('Reseller discounts saved'); }
    catch (e) { msg.textContent = ''; A().toast(e.message); } finally { sv.disabled = false; }
  };
}

window.SatinCustLogin = { route, methodPills };
})();

