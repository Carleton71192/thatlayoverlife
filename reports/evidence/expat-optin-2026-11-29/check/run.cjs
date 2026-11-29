// Expat opt-in check (29 Nov 2026). One headless Chrome; saved www pages only (composed by compose.py into PAGES).
// Webflow hosts and every non-GET request are aborted; fonts and jsDelivr load live; the Webflow site stylesheet is a local copy.
// Memberstack is a stub (no Memberstack host is reached). The /profile/save call is answered inside the page by a fetch stub,
// so no request leaves the browser for it. Usage: node run.cjs PAGES_DIR SITE_CSS OUT_DIR
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [PAGES, CSS, OUT] = process.argv.slice(2);
const ALLOW = /(^|\.)(fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.jsdelivr\.net)$/i;
const log = [], res = {}; let loads = 0, aborted = { webflow: 0, nonGet: 0, other: 0 };
const WF = /(thatlayover\.life|webflow\.io|webflow\.com|website-files\.com|d3e54v103j8qbb\.cloudfront\.net)$/i;
function stub(cf, save) {
  return `(() => { const M={id:'mem_test',auth:{email:'test@example.invalid'},profileImage:'',customFields:${JSON.stringify(cf)}};const ok=v=>Promise.resolve(v);
  window.__writes=[];window.__posts=[];
  window.$memberstackDom={getCurrentMember:()=>ok({data:M}),getMemberJSON:()=>ok({data:{}}),getMemberToken:()=>'x',getMemberCookie:()=>'x',
    onAuthChange:(fn)=>{try{fn({data:M})}catch(e){}return{unsubscribe(){}}},updateMember:(o)=>{window.__writes.push(o);Object.assign(M.customFields,o.customFields);return ok({data:M})},
    updateMemberJSON:()=>ok({data:{}}),updateMemberProfileImage:()=>ok({data:M})};
  const F=window.fetch;window.fetch=function(u,o){if(String(u).indexOf('/profile/save')>-1){window.__posts.push(o&&o.body);
    const mode=${JSON.stringify(save)};const j=mode==='ok'?{ok:true,savedAt:new Date().toISOString(),slug:'test-member',fields:[],published:true}:mode==='404'?{error:'Your profile page has not been created yet. Give it a minute and reload.'}:{error:'save'};
    return new Promise(r=>setTimeout(()=>r(new Response(JSON.stringify(j),{status:mode==='ok'?200:mode==='404'?404:500,headers:{'content-type':'application/json'}})),250))}return F.apply(this,arguments)};
  document.addEventListener('DOMContentLoaded',()=>{document.querySelectorAll('input[data-ms-member],textarea[data-ms-member]').forEach(i=>{i.placeholder='';i.value=M.customFields[i.getAttribute('data-ms-member')]||''});const st=document.createElement('style');st.textContent='[data-ms-content="anonymous"],[data-ms-content="!members"]{display:none!important}';document.head.appendChild(st);document.documentElement.classList.add('ms-loaded')}); })();`;
}
const CLS = `(() => { window.__cls=0; window.__shifts=[]; try { new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) { window.__cls += e.value; window.__shifts.push(Math.round(e.startTime)+':'+e.value.toFixed(4)); } }).observe({ type:'layout-shift', buffered:true }); } catch (e) {} })();`;
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  async function open(page, ver, w, opts = {}) {
    const c = await browser.newContext({ viewport: { width: w, height: w < 500 ? 844 : 900 }, deviceScaleFactor: 1, isMobile: w < 500, hasTouch: w < 500, reducedMotion: opts.reduced ? 'reduce' : 'no-preference' });
    await c.addInitScript(CLS);
    if (opts.cf) await c.addInitScript(stub(opts.cf, opts.save || 'ok'));
    await c.route('**/*', async (route) => {
      const r = route.request(), u = new URL(r.url());
      if (r.method() !== 'GET') { aborted.nonGet++; log.push('ABORT non-GET ' + r.method() + ' ' + u.host + u.pathname); return route.abort(); }
      if (u.host === 'www.thatlayover.life' && r.resourceType() === 'document') {
        const f = path.join(PAGES, u.pathname.replace(/^\/|\/$/g, '') + '.' + ver + '.html');
        if (fs.existsSync(f)) { loads++; return route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: fs.readFileSync(f) }); }
      }
      if (/webflow\.shared\.[a-z0-9]+\.css$/.test(u.pathname)) return route.fulfill({ status: 200, contentType: 'text/css', body: fs.readFileSync(CSS) });
      if (u.host === 'tll-travel-wire.thatlayoverlife.workers.dev' && u.pathname === '/expats-map') return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(opts.map || { v: 1, expats: [], countries: {} }) });
      if (ALLOW.test(u.host)) return route.continue();
      if (WF.test(u.host)) aborted.webflow++; else aborted.other++;
      return route.abort();
    });
    const pg = await c.newPage();
    const errs = [];
    pg.on('pageerror', (e) => errs.push(String(e.message).slice(0, 160)));
    await pg.goto('https://www.thatlayover.life/' + page + (opts.hash || ''), { waitUntil: 'load', timeout: 45000 }).catch((e) => log.push('goto ' + e.message));
    await pg.waitForTimeout(opts.wait || 3500);
    return { c, pg, errs };
  }
  const shot = (pg, n) => pg.screenshot({ path: path.join(OUT, n + '.png') });
  const cls = (pg) => pg.evaluate(() => ({ cls: +window.__cls.toFixed(4), shifts: window.__shifts.slice(0, 12) }));
  const xs = (pg) => pg.evaluate(() => { const x = document.querySelector('[data-ep-xs]'); if (!x) return null; return { hidden: x.hidden, text: x.innerText.replace(/\s+/g, ' ').trim(), busy: x.getAttribute('aria-busy') }; });
  const base = { name: 'Test Member', 'home-base': 'Lisbon, Portugal', 'from-and-lived-in': 'us,pt', visibility: 'public', 'list-expats': 'false' };
  async function openDirs(pg) { const t = pg.locator('#ep-dirs > .tll-eps-tog'); if ((await t.getAttribute('aria-expanded')) === 'false') await t.click(); await pg.waitForTimeout(300); }

  for (const w of [390, 1440]) {
    const K = (s) => s + '@' + w;
    // 1. CLS on load, before and after, signed in and out, for the three pages
    for (const page of ['edit-profile', 'for-expats', 'account']) for (const ver of ['before', 'after']) for (const who of ['member', 'anon']) {
      if (page !== 'for-expats' && who === 'anon') continue;
      const o = await open(page, ver, w, who === 'member' ? { cf: { ...base } } : {});
      res[K(`cls ${page} ${ver} ${who}`)] = { ...(await cls(o.pg)), errors: o.errs };
      if (page === 'for-expats' && ver === 'after') {
        res[K(`for-expats line ${who}`)] = await o.pg.evaluate(() => { const p = document.querySelector('.tllx-optin'); return p ? { text: p.innerText, links: [...p.querySelectorAll('a')].map((a) => a.getAttribute('href')), h: Math.round(p.getBoundingClientRect().height), top: Math.round(p.getBoundingClientRect().top + scrollY) } : null; });
        await shot(o.pg, K(`fe-hero-${who}`));
        if (who === 'anon') {
          const inp = o.pg.locator('[data-tll-x="finder-input"]'); await inp.fill('Portugal'); await inp.press('Enter'); await o.pg.waitForTimeout(1200);
          res[K('for-expats finder Portugal')] = await o.pg.evaluate(() => { const r = document.querySelector('[data-tll-x="finder-result"] .tllx-empty'); return r ? { text: r.innerText.replace(/\s+/g, ' '), links: [...r.querySelectorAll('a')].map((a) => a.getAttribute('href')) } : null; });
          await o.pg.locator('[data-tll-x="finder-result"]').scrollIntoViewIfNeeded().catch(() => {}); await shot(o.pg, K('fe-finder'));
        }
      }
      if (page === 'account' && ver === 'after') { res[K('account chips off')] = await o.pg.evaluate(() => [...document.querySelectorAll('.a3-status li')].map((l) => l.innerText + (l.querySelector('a') ? ' -> ' + l.querySelector('a').getAttribute('href') : ''))); await shot(o.pg, K('ac-chips-off')); }
      await o.c.close();
    }
    // signed in and listed: /for-expats and /account wording
    { const o = await open('for-expats', 'after', w, { cf: { ...base, 'list-expats': 'true' } }); res[K('for-expats line member on')] = await o.pg.evaluate(() => document.querySelector('.tllx-optin').innerText); await o.c.close(); }
    { const o = await open('account', 'after', w, { cf: { ...base, 'list-expats': 'true', visibility: 'unlisted' } }); res[K('account chips on unlisted')] = await o.pg.evaluate(() => [...document.querySelectorAll('.a3-status li')].map((l) => l.innerText)); await shot(o.pg, K('ac-chips-on')); await o.c.close(); }
    { const o = await open('account', 'before', w, { cf: { ...base, 'list-expats': 'true' } }); res[K('account chips BEFORE on')] = await o.pg.evaluate(() => [...document.querySelectorAll('.a3-status li')].map((l) => l.innerText)); await o.c.close(); }

    // 2. switch on and off, save ok
    { const o = await open('edit-profile', 'after', w, { cf: { ...base } }); const pg = o.pg;
      await openDirs(pg);
      res[K('ep row')] = await pg.evaluate(() => { const r = document.getElementById('ep-expat'); return { title: r.querySelector('b').innerText, small: r.querySelector('small').innerText, aria: r.querySelector('[data-ep-list]').getAttribute('aria-label'), lede: document.querySelector('#ep-dirs .ep-lede').innerText }; });
      res[K('ep line on load (off)')] = await xs(pg);
      const sw = pg.locator('[data-ep-list="list-expats"]'); await sw.scrollIntoViewIfNeeded(); await shot(pg, K('ep-off'));
      await sw.click(); await pg.waitForTimeout(150); res[K('ep line saving')] = await xs(pg);
      await pg.waitForTimeout(1600); res[K('ep line saved on')] = await xs(pg);
      res[K('ep writes on')] = await pg.evaluate(() => ({ ms: JSON.stringify(window.__writes), worker: window.__posts }));
      await sw.scrollIntoViewIfNeeded(); await shot(pg, K('ep-on-saved'));
      await sw.click(); await pg.waitForTimeout(1800); res[K('ep line saved off')] = await xs(pg);
      res[K('ep writes off')] = await pg.evaluate(() => window.__posts.slice(-1));
      res[K('ep errors')] = o.errs; await o.c.close(); }
    // 3. on, page Unlisted: the line names it; the button jumps to Visibility (keyboard)
    { const o = await open('edit-profile', 'after', w, { cf: { ...base, 'list-expats': 'true', visibility: 'unlisted' } }); const pg = o.pg;
      await openDirs(pg); res[K('ep line unlisted')] = await xs(pg);
      const sw = pg.locator('[data-ep-list="list-expats"]'); await sw.focus(); await pg.keyboard.press('Shift+Tab');
      res[K('ep shift-tab from switch')] = await pg.evaluate(() => document.activeElement && (document.activeElement.innerText || document.activeElement.tagName));
      await pg.keyboard.press('Enter'); await pg.waitForTimeout(900);
      res[K('ep after Make it Public')] = await pg.evaluate(() => { const a = document.activeElement, r = a.getBoundingClientRect(); return { focus: a.getAttribute('data-ep-vis'), hl: a.classList.contains('ep-hl'), inView: r.top >= 0 && r.bottom <= innerHeight, visOpen: !document.getElementById('ep-vis').classList.contains('tll-eps-shut') }; });
      await shot(pg, K('ep-jump-vis'));
      await pg.keyboard.press('Enter'); await pg.waitForTimeout(1800); res[K('ep line after Public by keyboard')] = await xs(pg);
      await o.c.close(); }
    // 4. home base the map cannot read, and empty home base
    for (const hb of ['Prague, Czech Republic', '']) { const o = await open('edit-profile', 'after', w, { cf: { ...base, 'list-expats': 'true', 'home-base': hb } }); const pg = o.pg;
      await openDirs(pg); res[K(`ep line home "${hb}"`)] = await xs(pg);
      await pg.locator('button[data-ep-xgo="home"]').click(); await pg.waitForTimeout(900);
      res[K(`ep after Go to home base "${hb}"`)] = await pg.evaluate(() => { const a = document.activeElement, r = a.getBoundingClientRect(); return { focusMs: a.getAttribute('data-ms-member'), wrapHl: !!(a.closest('.tll-edit-field') && a.closest('.tll-edit-field').classList.contains('ep-hl')), msAttrTouched: a.classList.contains('ep-hl'), inView: r.top >= 0 && r.bottom <= innerHeight }; });
      if (hb) { await shot(pg, K('ep-jump-home')); const i = pg.locator('input[data-ms-member="home-base"]'); await i.fill('Prague, Czechia'); await pg.waitForTimeout(2000); res[K('ep line after typing Prague, Czechia')] = await xs(pg); }
      await o.c.close(); }
    // 5. save fails (public page did not update)
    for (const mode of ['fail', '404']) { const o = await open('edit-profile', 'after', w, { cf: { ...base }, save: mode }); const pg = o.pg;
      await openDirs(pg); await pg.locator('[data-ep-list="list-expats"]').click(); await pg.waitForTimeout(1800);
      res[K('ep line save ' + mode)] = await xs(pg); res[K('ep status save ' + mode)] = await pg.evaluate(() => document.querySelector('[data-ep-status]').innerText); await o.c.close(); }
    // 6. the hash link: opens Directories, scrolls to the switch, marks and focuses it; still in view after the page settles
    for (const reduced of [false, true]) { const o = await open('edit-profile', 'after', w, { cf: { ...base }, hash: '#ep-expat', wait: 1200, reduced }); const pg = o.pg;
      const at = async () => pg.evaluate(() => { const r = document.getElementById('ep-expat'), b = r.getBoundingClientRect(), s = document.querySelector('[data-ep-list="list-expats"]'); return { open: !document.getElementById('ep-dirs').classList.contains('tll-eps-shut'), hl: r.classList.contains('ep-hl'), focusSwitch: document.activeElement === s, top: Math.round(b.top), bottom: Math.round(b.bottom), vh: innerHeight }; });
      res[K('ep hash 1.2s' + (reduced ? ' reduced' : ''))] = await at(); await shot(pg, K('ep-hash' + (reduced ? '-reduced' : '')));
      await pg.waitForTimeout(2600); res[K('ep hash 3.8s' + (reduced ? ' reduced' : ''))] = await at();
      if (!reduced) { await pg.keyboard.press('Space'); await pg.waitForTimeout(1800); res[K('ep hash then Space')] = await xs(pg); await shot(pg, K('ep-hash-space')); }
      res[K('ep hash errors' + (reduced ? ' reduced' : ''))] = o.errs; await o.c.close(); }
  }
  await browser.close();
  console.log(JSON.stringify({ res, loads, aborted, log: log.slice(0, 20) }, null, 1));
})();
