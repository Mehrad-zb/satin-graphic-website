// Summary dock: a slim bottom bar with the order total and the page's primary button.
// It appears only while the summary panel's own button is off-screen (phones, long apparel or
// checkout pages) and hides as soon as that button is fully visible. It never computes prices or
// submits anything itself: it mirrors the panel's total text, and its button scrolls to and clicks
// the real button, so every existing hook, validation and disabled state keeps working.
// Desktop sticky panels with a .sum-foot also get their height fitted to the visible screen.
const text = el => (el?.textContent || '').replace(/\s+/g, ' ').trim();

export function mountSummaryDock(box, o = {}) {
  if (!box || box._summaryDock) return;
  const panel = () => box.querySelector(o.panel || '.rule-summary');
  if (!o.primary && !panel()) return;
  const primary = o.primary || (() => {
    const a = panel(), add = a?.querySelector('[data-rule-add]');
    return add && !add.hidden ? add : a?.querySelector('[data-quote]') || add;
  });
  const totals = o.totals || (() => {
    const a = panel(), t = a?.querySelector('[data-order-total]'), grand = a?.querySelector('[data-rule-price] .total');
    if (text(t?.querySelector('b'))) return [text(t.querySelector('b')), text(t.querySelector('span'))];
    if (grand) return [text(grand.lastElementChild), text(grand.firstElementChild)];
    return [text(t), ''];
  });

  const dock = document.createElement('div');
  dock.className = 'sum-dock';
  dock.setAttribute('aria-hidden', 'true'); // a duplicate of the panel's own controls; assistive tech uses the real ones
  dock.setAttribute('data-no-translate', ''); // it copies text that is already translated
  dock.innerHTML = '<div class="sum-dock-t"><b></b><small></small></div><button type="button" class="btn" tabindex="-1"></button><div class="sum-dock-af" hidden></div>';
  const b = dock.querySelector('b'), small = dock.querySelector('small'), btn = dock.querySelector('button');
  // Affirm "as low as $X/month" under the docked price (Stripe's official messaging element; hidden when not eligible)
  if (!document.getElementById('sum-dock-af-css')) { const st = document.createElement('style'); st.id = 'sum-dock-af-css'; st.textContent = '.sum-dock{flex-wrap:wrap}.sum-dock-af{order:3;flex:1 0 100%;width:100%;margin-top:6px;padding:7px 10px 5px;border-radius:10px;background:#f5f5ff;border:1px solid #dcdffb}.sum-dock-af[hidden]{display:none}'; document.head.append(st); }
  const af = dock.querySelector('.sum-dock-af'); let afEl = null, afAmt = -1, afCfg = null;
  const stripeJs = () => window.Stripe ? Promise.resolve() : new Promise((res, rej) => { let s = document.querySelector('script[src^="https://js.stripe.com/v3"]'); if (!s) { s = document.createElement('script'); s.src = 'https://js.stripe.com/v3/'; document.head.append(s); } s.addEventListener('load', res); s.addEventListener('error', rej); setTimeout(() => window.Stripe ? res() : rej(new Error('timeout')), 15000); });
  const affirm = async big => {
    const m = String(big || '').replace(/\s/g, '').match(/\$([\d,]+\.\d{2})/), amt = m ? Math.round(parseFloat(m[1].replace(/,/g, '')) * 100) : 0;
    if (amt === afAmt) return; afAmt = amt;
    try {
      afCfg ||= await fetch('/api/payments/config', { credentials: 'same-origin' }).then(r => r.ok ? r.json() : {}).catch(() => ({}));
      const A = afCfg.affirm;
      if (!A?.pk || amt < A.min || amt > A.max) { af.hidden = true; return; }
      await stripeJs();
      if (amt !== afAmt || !window.Stripe) return;
      if (!afEl) { afEl = window.Stripe(A.pk).elements({ appearance: { variables: { fontSizeBase: '12.5px', colorText: '#172337', fontWeightNormal: '600' } } }).create('paymentMethodMessaging', { amount: amt, currency: 'CAD', paymentMethodTypes: ['affirm'], countryCode: 'CA' }); afEl.mount(af); }
      else afEl.update({ amount: amt });
      af.hidden = false;
    } catch { af.hidden = true; }
  };
  document.body.append(dock);
  box._summaryDock = dock;

  let boxOn = false, footOn = false, watched = null;
  const seen = new WeakMap();
  const show = () => {
    const on = boxOn && !footOn && box.isConnected && !!btn.textContent;
    dock.classList.toggle('on', on);
    document.documentElement.classList.toggle('sum-dock-on', on);
  };
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => {
    for (const e of es) seen.set(e.target, e.isIntersecting && e.intersectionRatio > 0.98);
    footOn = !!(watched && seen.get(watched)); show();
  }, { threshold: [0, 0.5, 0.99, 1] }) : null;

  // desktop: until the sticky panel reaches its resting place it starts lower on the screen, so its
  // height follows its real top edge; the pinned totals + button then never fall below the fold
  let fr = 0;
  const fit = () => {
    fr = 0;
    const a = panel();
    if (!a || !a.querySelector(':scope > .sum-foot')) return;
    if (innerWidth <= 800) { a.style.removeProperty('--sum-fit'); a.style.removeProperty('--sum-stick'); return; }
    // the panel keeps its natural height (no inner scrolling): while it fits under the header it sticks
    // there; when it is taller than the screen it scrolls with the page and sticks by its bottom edge
    const navTop = parseFloat(getComputedStyle(a).getPropertyValue('--sum-top')) || 170;
    a.style.setProperty('--sum-stick', Math.round(Math.min(navTop, innerHeight - a.offsetHeight - 16)) + 'px');
  };
  const req = () => { if (!fr) fr = requestAnimationFrame(fit); };
  addEventListener('scroll', req, { passive: true }); addEventListener('resize', req);
  try { const pa = panel(); if (pa && 'ResizeObserver' in window) new ResizeObserver(req).observe(pa); } catch {}

  let raf = 0;
  const update = () => {
    raf = 0;
    const [big, sub] = totals();
    b.textContent = big || ''; small.textContent = sub || '';
    affirm(big);
    dock.classList.toggle('no-total', !big);
    const p = primary();
    btn.textContent = text(p);
    btn.disabled = !!p?.disabled;
    if (p !== watched) { if (io) { if (watched) io.unobserve(watched); if (p) io.observe(p); } watched = p || null; footOn = !!(p && seen.get(p)); }
    show(); fit();
  };
  const schedule = () => { if (!raf) raf = requestAnimationFrame(update); };
  const mo = new MutationObserver(schedule);
  mo.observe(box, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['hidden', 'disabled'] });

  btn.onclick = () => {
    const p = primary();
    if (!p) return;
    p.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    p.click();
  };

  if (io) new IntersectionObserver(es => { for (const e of es) boxOn = e.isIntersecting; show(); }, { rootMargin: '-64px 0px -40px 0px' }).observe(box);
  update();

  // the configurator can be replaced (language switch, product change): drop the dock with it
  const gone = new MutationObserver(() => {
    if (box.isConnected) return;
    dock.remove(); document.documentElement.classList.remove('sum-dock-on');
    gone.disconnect(); mo.disconnect(); io?.disconnect();
    removeEventListener('scroll', req); removeEventListener('resize', req);
  });
  gone.observe(document.body, { childList: true, subtree: true });
}
