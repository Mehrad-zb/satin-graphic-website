/* Satin Admin — text messages with a customer, sent through the shop phone system (phone.satingraphic.ca).
   Shown on an online order: every automatic text (order updates, appointment texts) and the customer's
   replies, plus a box to text them from the shop number. Needs app.js (window.SatinAdmin). */
(function () {
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const when = (ts) => new Date(ts).toLocaleString('en-CA', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  const REPLY = { confirmed: 'Confirmed', stop: 'Opted out (STOP)', start: 'Opted back in', reply: 'Reply' };

  const css = document.createElement('style');
  css.textContent = `.sms-card h3{display:flex;gap:8px;align-items:baseline;margin:0 0 10px}
.sms-thread{display:flex;flex-direction:column;gap:10px;max-height:380px;overflow-y:auto;padding:2px}
.sms-msg{max-width:85%;display:flex;flex-direction:column;gap:3px}.sms-msg.out{align-self:flex-end;align-items:flex-end}.sms-msg.in{align-self:flex-start}
.sms-bubble{padding:9px 13px;border-radius:14px;background:#EEF2F7;white-space:pre-wrap;line-height:1.45;font-size:14px}
.sms-msg.in .sms-bubble{background:#F1F1EF}.sms-bubble.failed{background:#FDECEA}
.sms-meta{font-size:12px;color:var(--mut,#737378);display:flex;gap:6px;align-items:center;flex-wrap:wrap}
.sms-meta .ok{color:#1F7A4D}.sms-meta .bad{color:#B3261E}.sms-meta .conf{color:#1F7A4D;font-weight:600}
.sms-send{display:flex;gap:8px;margin-top:12px;align-items:flex-end}.sms-send textarea{flex:1;min-height:44px}`;
  document.head.append(css);

  function mount(host, phone, name) {
    const A = window.SatinAdmin;
    if (!host || !A) return;
    let box = host.querySelector('[data-sms-card]');
    if (!box) { box = document.createElement('section'); box.className = 'card sms-card'; box.setAttribute('data-sms-card', '1'); host.append(box); }
    const digits = String(phone || '').replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
    if (digits.length !== 10) { box.innerHTML = '<h3>Text messages</h3><p class="hint">This order has no 10-digit phone number, so the customer can’t be texted.</p>'; return; }

    const load = async () => {
      let d;
      try { d = await A.api('/phone-sms?phone=' + digits); } catch (e) { box.innerHTML = `<h3>Text messages</h3><p class="err">${esc(e.message)}</p>`; return; }
      const canSend = A.can('orders.edit') && !d.optedOut;
      const meta = (m) => {
        if (m.direction === 'in') return `<span class="${m.reply === 'confirmed' ? 'conf' : ''}">${esc(REPLY[m.reply] || 'Reply')}</span>`;
        if (m.status === 'failed') return `<b class="bad">Not sent${m.detail ? ' – ' + esc(m.detail) : ''}</b>${canSend ? ` <button type="button" class="btn ghost sm" data-resend="${m.id}">Send again</button>` : ''}`;
        if (m.status === 'resent') return '<span>Not sent at first · sent again below</span>';
        return '<b class="ok">Sent</b>';
      };
      box.innerHTML = `<h3>Text messages <span class="hint">${esc(d.phoneFormatted)}</span></h3>
        <div class="sms-thread">${d.messages.length ? d.messages.map((m) => `<div class="sms-msg ${m.direction === 'in' ? 'in' : 'out'}">
          <div class="sms-bubble ${m.status === 'failed' ? 'failed' : ''}" dir="auto">${esc(m.body)}</div>
          <div class="sms-meta">${m.label ? esc(m.label) + ' ·' : ''} <span>${when(m.ts)}</span> · ${meta(m)}</div></div>`).join('') : '<p class="hint">No texts with this customer yet.</p>'}</div>
        ${d.optedOut ? '<p class="hint">This customer replied STOP, so they can’t be texted.</p>' : ''}
        ${canSend ? `<div class="sms-send"><textarea rows="2" dir="auto" data-sms-text placeholder="Write a text to ${esc(name || 'the customer')}…"></textarea><button type="button" class="btn" data-sms-send>Send text</button></div>
        <div class="hint" data-sms-count>Sent from the shop number (905) 695-9147. Replies show up here and in Satin Phone → Texts.</div>` : ''}`;
      const th = box.querySelector('.sms-thread'); th.scrollTop = th.scrollHeight;
      box.querySelectorAll('[data-resend]').forEach((b) => { b.onclick = async () => {
        b.disabled = true;
        try { await A.api('/phone-sms', { resend: Number(b.dataset.resend) }); A.toast('Text sent'); load(); } catch (e) { A.toast(e.message); b.disabled = false; }
      }; });
      const ta = box.querySelector('[data-sms-text]'), btn = box.querySelector('[data-sms-send]'), cnt = box.querySelector('[data-sms-count]');
      if (ta && cnt) ta.oninput = () => { cnt.textContent = `${ta.value.length} characters${ta.value.length > 160 ? ' — sends as more than one text' : ''}. Sent from the shop number (905) 695-9147.`; };
      if (btn) btn.onclick = async () => {
        const t = ta.value.trim(); if (!t) return;
        btn.disabled = true; btn.textContent = 'Sending…';
        try { await A.api('/phone-sms', { phone: digits, text: t }); A.toast('Text sent'); load(); } catch (e) { A.toast(e.message); btn.disabled = false; btn.textContent = 'Send text'; }
      };
    };
    box.innerHTML = '<h3>Text messages</h3><p class="hint">Loading…</p>';
    load();
  }
  window.SatinPhoneSms = { mount };
})();