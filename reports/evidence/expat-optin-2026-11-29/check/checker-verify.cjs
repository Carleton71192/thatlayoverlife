// Independent check of the expat opt-in blocks (29 Nov 2026). One headless Chrome, saved www pages composed with the after blocks.
// Webflow hosts aborted, every non-GET aborted, other hosts aborted except fonts and jsDelivr. Memberstack is a stub.
// Usage: node verify.cjs PAGES_DIR SITE_CSS SHOTS_DIR > result.json
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const fs = require('fs'), path = require('path');
const [PAGES, CSS, OUT] = process.argv.slice(2);
const ALLOW = /(^|\.)(fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.jsdelivr\.net)$/i;
const WF = /(thatlayover\.life|webflow\.io|webflow\.com|website-files\.com|d3e54v103j8qbb\.cloudfront\.net)$/i;
const res = {}; let loads = 0; const aborted = { webflow: 0, nonGet: 0, other: 0 }, nonGetHosts = {}, allErrs = {};
function stub(cf, o) {
  // cf null: Memberstack present, nobody signed in. o.ms: 'ok' | 'fail' (updateMember rejects). o.save: 'ok' | 'fail' | '404'
  return `(() => { const M=${cf ? `{id:'mem_test',auth:{email:'test@example.invalid'},profileImage:'',customFields:${JSON.stringify(cf)}}` : 'null'};const ok=v=>Promise.resolve(v);
  window.__writes=[];window.__posts=[];
  window.$memberstackDom={getCurrentMember:()=>new Promise(r=>setTimeout(()=>r({data:M}),${o.msDelay || 0})),getMemberJSON:()=>ok({data:{}}),getMemberToken:()=>M?'x':null,getMemberCookie:()=>M?'x':null,
    onAuthChange:(fn)=>{try{fn({data:M})}catch(e){}return{unsubscribe(){}}},
    updateMember:(x)=>{window.__writes.push(x);if(${JSON.stringify(o.ms || 'ok')}==='fail')return Promise.reject(new Error('ms'));Object.assign(M.customFields,x.customFields);return ok({data:M})},
    updateMemberJSON:()=>ok({data:{}}),updateMemberProfileImage:()=>ok({data:M})};
  const F=window.fetch;window.fetch=function(u,op){if(String(u).indexOf('/profile/save')>-1){window.__posts.push(op&&op.body);
    const mode=${JSON.stringify(o.save || 'ok')};const j=mode==='ok'?{ok:true,savedAt:new Date().toISOString(),slug:'test-member',fields:[],published:true}:mode==='404'?{error:'Your profile page has not been created yet. Give it a minute and reload.'}:{error:'save'};
    return new Promise(r=>setTimeout(()=>r(new Response(JSON.stringify(j),{status:mode==='ok'?200:mode==='404'?404:500,headers:{'content-type':'application/json'}})),250))}return F.apply(this,arguments)};
  document.addEventListener('DOMContentLoaded',()=>{const st=document.createElement('style');
    if(M){document.querySelectorAll('input[data-ms-member],textarea[data-ms-member]').forEach(i=>{i.placeholder='';i.value=M.customFields[i.getAttribute('data-ms-member')]||''});st.textContent='[data-ms-content="anonymous"],[data-ms-content="!members"]{display:none!important}'}
    else st.textContent='[data-ms-content="members"]{display:none!important}';
    document.head.appendChild(st);document.documentElement.classList.add('ms-loaded')}); })();`;
}
const CLS = `(() => { window.__cls=0; try { new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type:'layout-shift', buffered:true }); } catch (e) {} })();`;
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  async function open(page, ver, w, o = {}) {
    const c = await browser.newContext({ viewport: { width: w, height: w < 500 ? 844 : 900 }, isMobile: w < 500, hasTouch: w < 500, reducedMotion: o.reduced ? 'reduce' : 'no-preference', javaScriptEnabled: o.noJs ? false : true });
    await c.addInitScript(CLS);
    if (o.signedIn !== undefined) await c.addInitScript(stub(o.signedIn, o));
    await c.route('**/*', async (route) => {
      const r = route.request(), u = new URL(r.url());
      if (r.method() !== 'GET') { aborted.nonGet++; nonGetHosts[u.host] = (nonGetHosts[u.host] || 0) + 1; return route.abort(); }
      if (u.host === 'www.thatlayover.life' && r.resourceType() === 'document') {
        const f = path.join(PAGES, u.pathname.replace(/^\/|\/$/g, '') + '.' + ver + '.html');
        if (fs.existsSync(f)) { loads++; return route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: fs.readFileSync(f) }); }
      }
      if (/webflow\.shared\.[a-z0-9]+\.css$/.test(u.pathname)) return route.fulfill({ status: 200, contentType: 'text/css', body: fs.readFileSync(CSS) });
      if (u.host.endsWith('workers.dev') && u.pathname === '/expats-map') return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ v: 1, expats: [], countries: {} }) });
      if (ALLOW.test(u.host)) return route.continue();
      if (WF.test(u.host)) aborted.webflow++; else aborted.other++;
      return route.abort();
    });
    const pg = await c.newPage(); const errs = [];
    pg.on('pageerror', (e) => errs.push(String(e.message).slice(0, 140)));
    await pg.goto('https://www.thatlayover.life/' + page + (o.hash || ''), { waitUntil: 'load', timeout: 45000 }).catch((e) => errs.push('goto ' + e.message.slice(0, 80)));
    await pg.waitForTimeout(o.wait || 3500);
    return { c, pg, errs };
  }
  const done = async (o, key) => { allErrs[key] = o.errs.slice(); await o.c.close(); };
  const xs = (pg) => pg.evaluate(() => { const x = document.querySelector('[data-ep-xs]'); if (!x) return null; const b = [...x.querySelectorAll('[data-ep-xgo]')].filter((e) => !e.hidden).map((e) => e.getAttribute('data-ep-xgo') + (e.href ? '=' + e.getAttribute('href') : '')); return { hidden: x.hidden, text: x.innerText.replace(/\s+/g, ' ').trim(), go: b, busy: x.getAttribute('aria-busy') }; });
  const at = (pg) => pg.evaluate(() => { const r = document.getElementById('ep-expat'); if (!r) return null; const b = r.getBoundingClientRect(), s = r.querySelector('[data-ep-list]'); return { url: location.pathname + location.hash, open: !document.getElementById('ep-dirs').classList.contains('tll-eps-shut'), hl: r.classList.contains('ep-hl'), focusSwitch: document.activeElement === s, inView: b.top >= 0 && b.bottom <= innerHeight, top: Math.round(b.top), bottom: Math.round(b.bottom) }; });
  const base = { name: 'Test Member', 'home-base': 'Lisbon, Portugal', 'from-and-lived-in': 'us,pt', visibility: 'public', 'list-expats': 'false' };
  async function openDirs(pg) { const t = pg.locator('#ep-dirs > .tll-eps-tog'); if ((await t.count()) && (await t.getAttribute('aria-expanded')) === 'false') await t.click(); await pg.waitForTimeout(300); }
  const optin = (pg) => pg.evaluate(() => { const p = document.querySelector('.tllx-optin'), b = document.querySelector('[data-tll-x="btns"]'); if (!p) return { none: true, btnMb: b && getComputedStyle(b).marginBottom }; const lh = parseFloat(getComputedStyle(p).lineHeight); return { text: p.innerText.replace(/\s+/g, ' '), links: [...p.querySelectorAll('a')].map((a) => a.getAttribute('href')), h: Math.round(p.getBoundingClientRect().height), lines: Math.round(p.scrollHeight / lh), held: 61, cls: +window.__cls.toFixed(4) }; });

  for (const w of [390, 1440]) {
    const K = (s) => s + '@' + w;
    // /for-expats: no JS, signed out (no Memberstack), signed out (Memberstack, nobody), signed in off, signed in on, slow Memberstack
    { const o = await open('for-expats', 'after', w, { noJs: true, wait: 800 }); res[K('fe noJS')] = await o.pg.evaluate(() => { const b = document.querySelector('[data-tll-x="btns"]'); return { optin: !!document.querySelector('.tllx-optin'), btnMb: b && getComputedStyle(b).marginBottom }; }); await done(o, K('fe noJS')); }
    for (const [lab, opt] of [['no MS', {}], ['MS nobody', { signedIn: null }], ['member off', { signedIn: { ...base } }], ['member on', { signedIn: { ...base, 'list-expats': 'true' } }], ['member off slow MS 2s', { signedIn: { ...base }, msDelay: 2000, wait: 4500 }]]) {
      for (const ver of ['before', 'after']) {
        const o = await open('for-expats', ver, w, opt);
        if (ver === 'after') { res[K('fe ' + lab)] = await optin(o.pg); await o.pg.screenshot({ path: path.join(OUT, K('fe-' + lab.replace(/ /g, '_')) + '.png') }); }
        else res[K('fe ' + lab + ' BEFORE cls')] = await o.pg.evaluate(() => +window.__cls.toFixed(4));
        await done(o, K('fe ' + lab + ' ' + ver));
      }
    }
    // /for-expats finder, then click-through from the hero line to /edit-profile#ep-expat
    { const o = await open('for-expats', 'after', w, { signedIn: { ...base } }); const pg = o.pg;
      const inp = pg.locator('[data-tll-x="finder-input"]'); await inp.fill('Japan'); await inp.press('Enter'); await pg.waitForTimeout(1200);
      res[K('fe finder Japan')] = await pg.evaluate(() => { const r = document.querySelector('[data-tll-x="finder-result"]'); return r ? { text: r.innerText.replace(/\s+/g, ' ').slice(0, 300), links: [...r.querySelectorAll('a')].map((a) => a.getAttribute('href')) } : null; });
      await pg.locator('.tllx-optin a').click(); await pg.waitForTimeout(1500); res[K('fe click -> ep 1.5s')] = await at(pg);
      await pg.waitForTimeout(2600); res[K('fe click -> ep 4.1s')] = await at(pg);
      await pg.screenshot({ path: path.join(OUT, K('fe-click-ep') + '.png') }); await done(o, K('fe click')); }
    // /account: chips and link for off, on+public, visibility off; click-through
    for (const [lab, cf] of [['off', { ...base }], ['on public', { ...base, 'list-expats': 'true' }], ['vis off', { ...base, visibility: 'off' }], ['no visibility field', { name: 'Test Member' }]]) {
      const o = await open('account', 'after', w, { signedIn: cf });
      res[K('ac ' + lab)] = await o.pg.evaluate(() => [...document.querySelectorAll('.a3-status li')].map((l) => l.innerText + (l.querySelector('a') ? ' -> ' + l.querySelector('a').getAttribute('href') : '')));
      if (lab === 'off') { await o.pg.screenshot({ path: path.join(OUT, K('ac-off') + '.png') }); await o.pg.locator('.a3-status a').click(); await o.pg.waitForTimeout(1500); res[K('ac click -> ep 1.5s')] = await at(o.pg); await o.pg.waitForTimeout(2600); res[K('ac click -> ep 4.1s')] = await at(o.pg); }
      await done(o, K('ac ' + lab));
    }
    { const o = await open('account', 'before', w, { signedIn: { ...base } }); res[K('ac BEFORE cls')] = await o.pg.evaluate(() => +window.__cls.toFixed(4)); await done(o, K('ac before')); }
    { const o = await open('account', 'after', w, { signedIn: { ...base } }); res[K('ac AFTER cls')] = await o.pg.evaluate(() => +window.__cls.toFixed(4)); await done(o, K('ac after cls')); }
    // /edit-profile signed out: no errors, nothing shown
    for (const opt of [{}, { signedIn: null }]) { const o = await open('edit-profile', 'after', w, opt); res[K('ep signed out ' + (opt.signedIn === null ? 'MS' : 'noMS'))] = await xs(o.pg); await done(o, K('ep signed out ' + (opt.signedIn === null ? 'MS' : 'noMS'))); }
    // /edit-profile on load, already on: states by visibility and home base
    for (const [lab, cf] of [['on public Lisbon', {}], ['on unlisted', { visibility: 'unlisted' }], ['on off', { visibility: 'off' }], ['on bare city Lisbon', { 'home-base': 'Lisbon' }], ['on Portugal only', { 'home-base': 'Portugal' }], ['on Istanbul, Turkey', { 'home-base': 'Istanbul, Turkey' }], ['on London, England', { 'home-base': 'London, England' }], ['on empty home', { 'home-base': '' }], ['on html in home', { 'home-base': '<img src=x onerror=alert(1)>, Portugal' }], ['on no visibility field', { visibility: '' }], ['off public', { 'list-expats': 'false' }]]) {
      const cf2 = { ...base, 'list-expats': 'true', ...cf };
      const o = await open('edit-profile', 'after', w, { signedIn: cf2 }); await openDirs(o.pg); res[K('ep load ' + lab)] = await xs(o.pg);
      if (lab === 'on public Lisbon') { res[K('ep names')] = await o.pg.evaluate(() => { const r = document.getElementById('ep-expat'), s = r.querySelector('[data-ep-list]'), x = r.querySelector('[data-ep-xs]'); return { title: r.querySelector('b').innerText, switchName: s.getAttribute('aria-label'), role: s.getAttribute('role'), checked: s.getAttribute('aria-checked'), xsRole: x.getAttribute('role'), xsLive: x.getAttribute('aria-live'), lede: document.querySelector('#ep-dirs .ep-lede').innerText }; });
        res[K('ep a11y tree')] = await o.pg.locator('#ep-expat').ariaSnapshot().catch((e) => 'err ' + e.message.slice(0, 80));
        await o.pg.locator('#ep-expat').scrollIntoViewIfNeeded(); await o.pg.screenshot({ path: path.join(OUT, K('ep-on-load') + '.png') }); }
      await done(o, K('ep load ' + lab));
    }
    // switch on: Memberstack write fails (nothing saved) vs Worker fails vs no Contributors item (404); rapid on/off/on
    for (const [lab, opt] of [['ms fail', { ms: 'fail' }], ['worker 500', { save: 'fail' }], ['no Contributors item 404', { save: '404' }]]) {
      const o = await open('edit-profile', 'after', w, { signedIn: { ...base }, ...opt }); await openDirs(o.pg);
      await o.pg.locator('[data-ep-list="list-expats"]').click(); await o.pg.waitForTimeout(2000);
      res[K('ep switch on ' + lab)] = { line: await xs(o.pg), status: await o.pg.evaluate(() => document.querySelector('[data-ep-status]').innerText) };
      if (lab.startsWith('no Contrib')) { await o.pg.waitForTimeout(10500); res[K('ep 404 after retry 12s')] = { line: await xs(o.pg), posts: await o.pg.evaluate(() => window.__posts.length) }; }
      await done(o, K('ep switch ' + lab));
    }
    { const o = await open('edit-profile', 'after', w, { signedIn: { ...base } }); await openDirs(o.pg); const sw = o.pg.locator('[data-ep-list="list-expats"]');
      await sw.click(); await o.pg.waitForTimeout(80); await sw.click(); await o.pg.waitForTimeout(80); await sw.click(); await o.pg.waitForTimeout(2200);
      res[K('ep rapid on-off-on')] = { line: await xs(o.pg), checked: await sw.getAttribute('aria-checked'), lastPost: await o.pg.evaluate(() => window.__posts.slice(-1)[0]), ms: await o.pg.evaluate(() => JSON.stringify(window.__writes.slice(-1))) };
      // keyboard: Space toggles off, then on; then Shift+Tab reaches nothing new when listed (no jump button)
      await sw.focus(); await o.pg.keyboard.press('Space'); await o.pg.waitForTimeout(2000); res[K('ep space off')] = await xs(o.pg);
      // change home base to an unreadable one while on
      await sw.focus(); await o.pg.keyboard.press('Space'); await o.pg.waitForTimeout(2000);
      await o.pg.locator('input[data-ms-member="home-base"]').fill('Somewhere nice'); await o.pg.waitForTimeout(2200); res[K('ep typed unreadable home')] = await xs(o.pg);
      await o.pg.locator('#ep-expat').scrollIntoViewIfNeeded(); await o.pg.screenshot({ path: path.join(OUT, K('ep-unreadable') + '.png') });
      // Tab order: from the switch backwards
      await sw.focus(); await o.pg.keyboard.press('Shift+Tab'); res[K('ep shift-tab from switch (unreadable)')] = await o.pg.evaluate(() => document.activeElement.innerText || document.activeElement.tagName);
      await o.pg.keyboard.press('Enter'); await o.pg.waitForTimeout(900); res[K('ep Enter on Go to home base')] = await o.pg.evaluate(() => { const a = document.activeElement, r = a.getBoundingClientRect(); return { ms: a.getAttribute('data-ms-member'), cls: a.className, inView: r.top >= 0 && r.bottom <= innerHeight }; });
      await done(o, K('ep rapid')); }
    // hash: direct, reduced motion, and hashchange from the same page
    for (const reduced of [false, true]) { const o = await open('edit-profile', 'after', w, { signedIn: { ...base }, hash: '#ep-expat', wait: 1200, reduced });
      res[K('ep hash 1.2s' + (reduced ? ' reduced' : ''))] = await at(o.pg); await o.pg.waitForTimeout(2600); res[K('ep hash 3.8s' + (reduced ? ' reduced' : ''))] = await at(o.pg);
      if (!reduced) { await o.pg.evaluate(() => { location.hash = ''; scrollTo(0, 0); document.activeElement && document.activeElement.blur(); const t = document.querySelector('#ep-dirs > .tll-eps-tog'); if (t && t.getAttribute('aria-expanded') === 'true') t.click(); }); await o.pg.waitForTimeout(500);
        await o.pg.evaluate(() => { location.hash = '#ep-expat'; }); await o.pg.waitForTimeout(1500); res[K('ep hashchange same page')] = await at(o.pg); }
      await done(o, K('ep hash' + reduced)); }
    // hash while signed out
    { const o = await open('edit-profile', 'after', w, { signedIn: null, hash: '#ep-expat', wait: 5000 }); res[K('ep hash signed out')] = { at: await at(o.pg), y: await o.pg.evaluate(() => Math.round(scrollY)) }; await done(o, K('ep hash signed out')); }
    // CLS edit-profile before/after
    for (const ver of ['before', 'after']) { const o = await open('edit-profile', ver, w, { signedIn: { ...base, 'list-expats': 'true' } }); res[K('ep cls ' + ver)] = await o.pg.evaluate(() => +window.__cls.toFixed(4)); await done(o, K('ep cls ' + ver)); }
  }
  // Intl names in this Chrome against what Node gives (printed by the caller)
  { const c = await browser.newContext(); const pg = await c.newPage(); res['chrome region names'] = await pg.evaluate(() => { const d = new Intl.DisplayNames(['en'], { type: 'region' }), o = {}; for (let a = 65; a < 91; a++) for (let b = 65; b < 91; b++) { const k = String.fromCharCode(a, b), n = d.of(k); if (n !== k) o[k] = n; } return o; }); await c.close(); }
  await browser.close();
  const errs = {}; for (const [k, v] of Object.entries(allErrs)) { const f = v.filter((e) => !/WebFont is not defined/.test(e)); if (f.length) errs[k] = f; }
  console.log(JSON.stringify({ res, loads, aborted, nonGetHosts, otherErrors: errs, webfontOnly: Object.values(allErrs).flat().filter((e) => /WebFont/.test(e)).length }, null, 1));
})();
