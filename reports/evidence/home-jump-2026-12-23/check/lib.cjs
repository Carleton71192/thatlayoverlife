// home jump link check: own copy of ../browser/lib.cjs (23 Dec 2026), origin www, the document comes from o.html, same-origin non-document requests are aborted.
// dec23 offline harness for the served test pages. One headless Chrome. The browser never reaches a Webflow host:
// every request is answered here (saved page, asset cache, git, or a small on-disk cache of jsDelivr npm / Google Fonts
// fetched once with curl) or aborted. Every non-GET is aborted. Memberstack is a stub; /profile/save is answered in the page.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), crypto = require('crypto'), cp = require('child_process');
const B = __dirname, REPO = '/home/user/thatlayoverlife';
const ORIGIN = 'https://www.thatlayover.life';
const PAGES = { '/': 'home.html', '/edit-profile': 'edit-profile.html', '/account': 'account.html', '/the-map': 'the-map.html', '/for-expats': 'for-expats.html' };
const sha1 = s => crypto.createHash('sha1').update(s).digest('hex');
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');
const IMG = /\.(avif|bmp|gif|heic|ico|jpe?g|png|svg|tiff?|webp)$/i, FONT = /\.(eot|otf|ttf|woff2?)$/i, VID = /\.(aac|flac|m3u8|m4a|m4v|mov|mp3|mp4|oga|ogg|ogv|wav|webm)$/i;
const WF = /(^|\.)(thatlayover\.life|webflow\.io|webflow\.com|website-files\.com|d3e54v103j8qbb\.cloudfront\.net)$/i;
const NETOK = /^(cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com|ajax\.googleapis\.com)$/i;
const CT = { js: 'application/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json; charset=utf-8', topojson: 'application/json; charset=utf-8', html: 'text/html; charset=utf-8', woff2: 'font/woff2', woff: 'font/woff', ttf: 'font/ttf', svg: 'image/svg+xml' };
const ctOf = p => CT[(p.split('?')[0].split('.').pop() || '').toLowerCase()] || 'application/octet-stream';
const stats = { loads: 0, wfCacheHit: 0, wfImgStub: 0, wfAbort: {}, git: 0, net: 0, netFetched: [], nonGet: {}, sameOriginAbort: {}, otherAbort: {}, misses: {} };
const bump = (o, k) => { o[k] = (o[k] || 0) + 1; };

// Webflow asset cache written by wf-get --cache (sha1(url).json/.b) plus the jquery file from the --out folder
function wfAsset(url) {
  const k = path.join(B, 'assets', sha1(url));
  try { const m = JSON.parse(fs.readFileSync(k + '.json', 'utf8')); return { body: fs.readFileSync(k + '.b'), ct: (m.headers && (m.headers['content-type'] || m.headers['Content-Type'])) || ctOf(new URL(url).pathname) }; } catch (e) { }
  try { const U = new URL(url); const m = /^\/(69d6145cf421c777840c1e25)\/(css|js)\/([^/]+)$/.exec(U.pathname); const f = m ? m[1] + '__' + m[2] + '__' + m[3] : U.pathname.slice(1).replace(/%2F/gi, '_2F'); const p = path.join(B, 'assets-carry', f); if (fs.existsSync(p)) return { body: fs.readFileSync(p), ct: ctOf(U.pathname) }; } catch (e) { }
  if (/d3e54v103j8qbb\.cloudfront\.net\/js\/jquery-3\.5\.1\.min\.dc5e7f18c8\.js/.test(url)) return { body: fs.readFileSync(path.join(B, 'assets-out', 'js__jquery-3.5.1.min.dc5e7f18c8.js__q_site=69d6145cf421c777840c1e25.html')), ct: CT.js };
  return null;
}
const gitMemo = new Map();
function gitShow(commit, p) {
  const k = commit + ':' + p; if (gitMemo.has(k)) return gitMemo.get(k);
  let b = null; try { b = cp.execFileSync('git', ['-C', REPO, 'show', k], { maxBuffer: 64e6, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { }
  gitMemo.set(k, b); return b;
}
// jsDelivr npm, Google Fonts: fetched once with curl (it honors the session proxy), then served from disk
function netGet(url) {
  const d = path.join(B, 'net'); fs.mkdirSync(d, { recursive: true });
  const k = path.join(d, sha1(url));
  if (fs.existsSync(k + '.json')) { const m = JSON.parse(fs.readFileSync(k + '.json', 'utf8')); return m.status === 200 ? { body: fs.readFileSync(k + '.b'), ct: m.ct } : null; }
  let status = 0, ct = '';
  try {
    const out = cp.execFileSync('curl', ['-sS', '-L', '--compressed', '--max-time', '40', '--max-filesize', '30000000', '-A', 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36', '-o', k + '.b', '-w', '%{http_code} %{content_type}', url], { stdio: ['ignore', 'pipe', 'ignore'] }).toString();
    status = +out.split(' ')[0]; ct = out.split(' ').slice(1).join(' ');
  } catch (e) { status = 0; }
  fs.writeFileSync(k + '.json', JSON.stringify({ url, status, ct }));
  stats.netFetched.push(status + ' ' + url);
  return status === 200 ? { body: fs.readFileSync(k + '.b'), ct: ct || ctOf(new URL(url).pathname) } : null;
}

// Memberstack stub, after reports/evidence/expat-optin-2026-11-29/check/checker-verify.cjs.
// cf null: Memberstack present, nobody signed in. o.ms 'ok'|'fail' (updateMember rejects). o.save 'ok'|'fail'|'404'. o.json: member JSON.
function stub(cf, o = {}) {
  return `(() => { const M=${cf ? `{id:'mem_test',auth:{email:'test@example.invalid'},profileImage:'',customFields:${JSON.stringify(cf)}}` : 'null'};const ok=v=>Promise.resolve(v);
  let J=${JSON.stringify(o.json || {})};
  window.__writes=[];window.__posts=[];window.__jsonWrites=[];
  window.$memberstackDom={getCurrentMember:()=>new Promise(r=>setTimeout(()=>r({data:M}),${o.msDelay || 0})),getMemberJSON:()=>ok({data:M?JSON.parse(JSON.stringify(J)):null}),getMemberToken:()=>M?'x':null,getMemberCookie:()=>M?'x':null,
    onAuthChange:(fn)=>{try{fn({data:M})}catch(e){}return{unsubscribe(){}}},
    updateMember:(x)=>{window.__writes.push(x);if(${JSON.stringify(o.ms || 'ok')}==='fail')return Promise.reject(new Error('ms'));Object.assign(M.customFields,x.customFields);return ok({data:M})},
    updateMemberJSON:(x)=>{window.__jsonWrites.push(x);return ok({data:J})},updateMemberProfileImage:()=>ok({data:M}),openModal:()=>ok({}),hideModal:()=>{},logout:()=>ok({})};
  const F=window.fetch;window.fetch=function(u,op){if(String(u&&u.url||u).indexOf('/profile/save')>-1){window.__posts.push(op&&op.body);
    const mode=${JSON.stringify(o.save || 'ok')};const j=mode==='ok'?{ok:true,savedAt:new Date().toISOString(),slug:'test-member',fields:[],published:true}:mode==='404'?{error:'Your profile page has not been created yet. Give it a minute and reload.'}:{error:'save'};
    return new Promise(r=>setTimeout(()=>r(new Response(JSON.stringify(j),{status:mode==='ok'?200:mode==='404'?404:500,headers:{'content-type':'application/json'}})),250))}return F.apply(this,arguments)};
  document.addEventListener('DOMContentLoaded',()=>{const st=document.createElement('style');
    if(M){document.querySelectorAll('input[data-ms-member],textarea[data-ms-member]').forEach(i=>{i.placeholder='';i.value=M.customFields[i.getAttribute('data-ms-member')]||''});st.textContent='[data-ms-content="anonymous"],[data-ms-content="!members"]{display:none!important}'}
    else st.textContent='[data-ms-content="members"]{display:none!important}';
    document.head.appendChild(st);document.documentElement.classList.add('ms-loaded')}); })();`;
}
const PROBE = `(() => { window.__cls=0; try { new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type:'layout-shift', buffered:true }); } catch (e) {}
  window.__beacons=0; try { const nb=navigator.sendBeacon; navigator.sendBeacon=function(){ window.__beacons++; return false; }; } catch(e) {} })();`;

let browser = null;
async function launch() { if (!browser) browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }); return browser; }
async function shutdown() { if (browser) await browser.close(); browser = null; }

/* o: signedIn (undefined = no Memberstack at all, null = nobody, object = custom fields), json, ms, save, msDelay, reduced, hash, query, wait,
   html: { '/path': string } page overrides (variants), sameOrigin: { '/stories': file } extra same-origin GETs, noWebflowJs */
async function open(pagePath, w, o = {}) {
  await launch();
  const c = await browser.newContext({ viewport: { width: w, height: o.h || (w < 500 ? 844 : 900) }, deviceScaleFactor: o.dsf || 1, isMobile: w < 500, hasTouch: w < 500, reducedMotion: o.reduced ? 'reduce' : 'no-preference', serviceWorkers: 'block' });
  await c.addInitScript(PROBE);
  if (o.signedIn !== undefined) await c.addInitScript(stub(o.signedIn, o));
  if (o.init) await c.addInitScript(o.init);
  const reqs = [];
  await c.route('**/*', async (route) => {
    const r = route.request(); let u; try { u = new URL(r.url()); } catch (e) { return route.abort(); }
    const host = u.host.toLowerCase(), rt = r.resourceType();
    const ful = (body, ct, extra) => route.fulfill({ status: 200, headers: Object.assign({ 'content-type': ct, 'access-control-allow-origin': '*', 'cache-control': 'no-store' }, extra || {}), body });
    if (u.protocol === 'data:' || u.protocol === 'blob:' || u.protocol === 'about:') return route.continue();
    reqs.push({ t: Date.now(), m: r.method(), host, path: u.pathname.slice(0, 120), rt });
    if (r.method() !== 'GET') { bump(stats.nonGet, r.method() + ' ' + host + u.pathname.slice(0, 60)); return route.abort(); }
    if (host === 'www.thatlayover.life') {
      const p = u.pathname.replace(/\/+$/, '') || '/';
      if (rt === 'document' && r.isNavigationRequest() && r.frame() === pg.mainFrame()) {
        if (o.html && o.html[p] != null) { stats.loads++; return ful(o.html[p], CT.html); }
        if (PAGES[p]) { stats.loads++; return ful(fs.readFileSync(path.join(B, 'pages', PAGES[p])), CT.html); }
      }
      if (o.sameOrigin && o.sameOrigin[p]) return ful(fs.readFileSync(o.sameOrigin[p]), CT.html);
      bump(stats.sameOriginAbort, rt + ' ' + p.slice(0, 60)); return route.abort();
    }
    if (host === 'cdn.jsdelivr.net') {
      const m = /^\/gh\/carleton71192\/thatlayoverlife@([0-9a-f]{40})\/(.+)$/i.exec(decodeURIComponent(u.pathname));
      if (m) { const b = gitShow(m[1], m[2]); if (b) { stats.git++; return ful(b, ctOf(m[2])); } bump(stats.misses, 'git ' + m[1].slice(0, 8) + ':' + m[2]); return route.fulfill({ status: 404, body: 'not in git' }); }
      const n = netGet(u.href); if (n) { stats.net++; return ful(n.body, n.ct); } bump(stats.misses, 'net ' + u.href.slice(0, 120)); return route.abort();
    }
    if (NETOK.test(host)) { const n = netGet(u.href); if (n) { stats.net++; return ful(n.body, n.ct); } bump(stats.misses, 'net ' + u.href.slice(0, 120)); return route.abort(); }
    if (WF.test(host)) {
      if (rt === 'image' || IMG.test(u.pathname)) { stats.wfImgStub++; return ful(PNG, 'image/png'); }
      if (rt === 'font' || rt === 'media' || FONT.test(u.pathname) || VID.test(u.pathname)) { bump(stats.wfAbort, 'font/video'); return route.abort(); }
      if (o.noWebflowJs && /\/js\/webflow\./.test(u.pathname)) return route.abort();
      const a = wfAsset(u.href); if (a) { stats.wfCacheHit++; return ful(a.body, a.ct); }
      bump(stats.misses, 'wf ' + u.href.slice(0, 140)); bump(stats.wfAbort, 'miss'); return route.abort();
    }
    if (host.endsWith('workers.dev') && u.pathname === '/expats-map') return ful(JSON.stringify({ v: 1, expats: [], countries: {} }), CT.json);
    bump(stats.otherAbort, host + (host.endsWith('workers.dev') ? u.pathname.slice(0, 40) : '')); return route.abort();
  });
  const pg = await c.newPage(); const errs = [], cons = [];
  pg.on('pageerror', (e) => errs.push(String(e.message).slice(0, 240)));
  pg.on('console', (m) => { if (m.type() === 'error') cons.push(m.text().slice(0, 200)); else if (m.type() === 'warning' && /TLL|hotspot/i.test(m.text())) cons.push('[warn] ' + m.text().slice(0, 200)); });
  pg.on('dialog', (d) => { cons.push('[dialog] ' + d.type() + ' ' + d.message().slice(0, 120)); d.dismiss().catch(() => { }); });
  await pg.goto(ORIGIN + pagePath + (o.query || '') + (o.hash || ''), { waitUntil: 'load', timeout: 60000 }).catch((e) => errs.push('goto ' + e.message.slice(0, 100)));
  await pg.waitForTimeout(o.wait == null ? 3500 : o.wait);
  return { c, pg, errs, cons, reqs };
}
function pageHtml(p) { return fs.readFileSync(path.join(B, 'pages', PAGES[p]), 'utf8'); }
module.exports = { open, launch, shutdown, stats, stub, pageHtml, B, ORIGIN, gitShow, netGet, wfAsset };
