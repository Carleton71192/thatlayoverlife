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

  for (const w of [390, 1440]) for (let i = 0; i < 4; i++) { const K = (x) => x + '@' + w + '#' + i;
    const o = await open('edit-profile', 'after', w, { signedIn: { ...base }, hash: '#ep-expat', wait: 1200 });
    const a1 = await at(o.pg); const cov = await o.pg.evaluate(() => { const r = document.getElementById('ep-expat'), b = r.getBoundingClientRect(), e = document.elementFromPoint(innerWidth / 2, b.top + 10); return e && !r.contains(e) ? String(e.className || e.tagName).slice(0, 50) : null; });
    if (a1 && a1.top < 60) await o.pg.screenshot({ path: path.join(OUT, 'p3-top-' + w + '-' + i + '.png') });
    await o.pg.waitForTimeout(2600); res[K('hash')] = [a1, cov, await at(o.pg)]; await done(o, K('hash')); }
  /* against what Node gives (printed by the caller)
  { const c = await browser.newContext(); const pg = await c.newPage(); res['chrome region names'] = await pg.evaluate(() => { const d = new Intl.DisplayNames(['en'], { type: 'region' }), o = {}; for (let a = 65; a < 91; a++) for (let b = 65; b < 91; b++) { const k = String.fromCharCode(a, b), n = d.of(k); if (n !== k) o[k] = n; } return o; }); await c.close(); }
  */
  await browser.close();
  const errs = {}; for (const [k, v] of Object.entries(allErrs)) { const f = v.filter((e) => !/WebFont is not defined/.test(e)); if (f.length) errs[k] = f; }
  console.log(JSON.stringify({ res, loads, aborted, nonGetHosts, otherErrors: errs, webfontOnly: Object.values(allErrs).flat().filter((e) => /WebFont/.test(e)).length }, null, 1));
})();
