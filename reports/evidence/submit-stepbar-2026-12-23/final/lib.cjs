// check2 harness (23 Dec 2026): own copy after ../browser/lib.cjs. One headless Chrome, nothing reaches a Webflow host.
// Document = caller's html; Webflow-host css/js from cache/ (copies of the shared caches); site layer from git; images 1x1 PNG;
// fonts/video/trackers/static.memberstack.com/non-GET/same-origin non-document: aborted.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), crypto = require('crypto'), cp = require('child_process');
const B = path.join(__dirname, 'cache'), REPO = '/home/user/thatlayoverlife';
const ORIGIN = 'https://www.thatlayover.life';
const LIVE = path.join(REPO, 'reports/evidence/release-home-ux-2026-12-01-live');
const sha1 = s => crypto.createHash('sha1').update(s).digest('hex');
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');
const IMG = /\.(avif|bmp|gif|heic|ico|jpe?g|png|svg|tiff?|webp)$/i, FONT = /\.(eot|otf|ttf|woff2?)$/i, VID = /\.(aac|flac|m3u8|m4a|m4v|mov|mp3|mp4|oga|ogg|ogv|wav|webm)$/i;
const WF = /(^|\.)(thatlayover\.life|webflow\.io|webflow\.com|website-files\.com|d3e54v103j8qbb\.cloudfront\.net)$/i;
const NETOK = /^(fonts\.googleapis\.com|fonts\.gstatic\.com|ajax\.googleapis\.com)$/i;
const CT = { js: 'application/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json; charset=utf-8', html: 'text/html; charset=utf-8' };
const ctOf = p => CT[(p.split('?')[0].split('.').pop() || '').toLowerCase()] || 'application/octet-stream';
const stats = { loads: 0, wfCacheHit: 0, wfImgStub: 0, wfAbort: {}, git: 0, net: 0, nonGet: {}, sameOriginAbort: {}, otherAbort: {}, misses: {} };
const bump = (o, k) => { o[k] = (o[k] || 0) + 1; };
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
function netGet(url) { // disk only, never fetched here
  const k = path.join(B, 'net', sha1(url));
  try { const m = JSON.parse(fs.readFileSync(k + '.json', 'utf8')); return m.status === 200 ? { body: fs.readFileSync(k + '.b'), ct: m.ct } : null; } catch (e) { return null; }
}
// Memberstack stub (made-up member, no name). mode: 'in' signed in, 'out' Memberstack present and nobody signed in, 'none' no Memberstack at all
function stub(mode, json) {
  if (mode === 'none') return '';
  const cf = mode === 'in';
  return `(() => { const M=${cf ? `{id:'mem_test',auth:{email:'test@example.invalid'},profileImage:'',customFields:{}}` : 'null'};const ok=v=>Promise.resolve(v);
  let J=${JSON.stringify(json || {})};
  window.__writes=[];window.__jsonWrites=[];
  window.$memberstackDom={getCurrentMember:()=>ok({data:M}),getMemberJSON:()=>ok({data:M?JSON.parse(JSON.stringify(J)):null}),getMemberToken:()=>M?'x':null,getMemberCookie:()=>M?'x':null,
    onAuthChange:(fn)=>{try{fn({data:M})}catch(e){}return{unsubscribe(){}}},
    updateMember:(x)=>{window.__writes.push(x);return ok({data:M})},
    updateMemberJSON:(x)=>{window.__jsonWrites.push(JSON.stringify(x));if(x&&x.json)J=x.json;return ok({data:J})},updateMemberProfileImage:()=>ok({data:M}),openModal:()=>ok({}),hideModal:()=>{},logout:()=>ok({})};
  document.addEventListener('DOMContentLoaded',()=>{const st=document.createElement('style');
    if(M){st.textContent='[data-ms-content="anonymous"],[data-ms-content="!members"]{display:none!important}'}
    else st.textContent='[data-ms-content="members"]{display:none!important}';
    document.head.appendChild(st);document.documentElement.classList.add('ms-loaded')}); })();`;
}
const PROBE = `(() => { window.__cls=0; try { new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type:'layout-shift', buffered:true }); } catch (e) {}
  try { navigator.sendBeacon=function(){ return false; }; } catch(e) {} })();`;
function live(name) { return fs.readFileSync(path.join(LIVE, name), 'utf8'); }
function swap(html, before, after) { const n = html.split(before).length - 1; if (n !== 1) throw new Error('before block found ' + n + ' times'); return html.replace(before, () => after); }
let browser = null, launchArgs = [];
function setArgs(a) { launchArgs = a; }
async function launch() { if (!browser) browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'].concat(launchArgs) }); return browser; }
async function shutdown() { if (browser) await browser.close(); browser = null; }
/* o: path ('/' or '/submit'), html, w, h, touch, dsf, reduced, forced, js(false = JavaScript off), ms ('in'|'out'|'none'), json, init, hash, wait, media */
async function open(o) {
  await launch();
  const touch = !!o.touch;
  const c = await browser.newContext({ viewport: { width: o.w, height: o.h || (touch ? 844 : 900) }, deviceScaleFactor: o.dsf || 1, isMobile: touch, hasTouch: touch, javaScriptEnabled: o.js !== false,
    reducedMotion: o.reduced ? 'reduce' : 'no-preference', forcedColors: o.forced ? 'active' : 'none', serviceWorkers: 'block',
    userAgent: touch ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' : undefined });
  await c.addInitScript(PROBE);
  const st = stub(o.ms || 'none', o.json); if (st) await c.addInitScript(st);
  if (o.init) await c.addInitScript(o.init);
  const reqs = [];
  const want = (o.path.replace(/\/+$/, '') || '/');
  await c.route('**/*', async (route) => {
    const r = route.request(); let u; try { u = new URL(r.url()); } catch (e) { return route.abort(); }
    const host = u.host.toLowerCase(), rt = r.resourceType();
    const ful = (body, ct) => route.fulfill({ status: 200, headers: { 'content-type': ct, 'access-control-allow-origin': '*', 'cache-control': 'no-store' }, body });
    if (u.protocol === 'data:' || u.protocol === 'blob:' || u.protocol === 'about:') return route.continue();
    reqs.push({ m: r.method(), host, path: u.pathname.slice(0, 120), rt });
    if (r.method() !== 'GET') { bump(stats.nonGet, r.method() + ' ' + host + u.pathname.slice(0, 60)); return route.abort(); }
    if (host === 'www.thatlayover.life' || host === 'thatlayover.life') {
      const p = u.pathname.replace(/\/+$/, '') || '/';
      if (rt === 'document' && r.isNavigationRequest() && r.frame() === pg.mainFrame() && p === want) { stats.loads++; return ful(o.html, CT.html); }
      if (rt === 'image' || IMG.test(u.pathname)) { stats.wfImgStub++; return ful(PNG, 'image/png'); }
      bump(stats.sameOriginAbort, rt + ' ' + p.slice(0, 60)); return route.abort();
    }
    if (host === 'cdn.jsdelivr.net') {
      const m = /^\/gh\/carleton71192\/thatlayoverlife@([0-9a-f]{40})\/(.+)$/i.exec(decodeURIComponent(u.pathname));
      if (m) { const b = gitShow(m[1], m[2]); if (b) { stats.git++; return ful(b, ctOf(m[2])); } bump(stats.misses, 'git ' + m[1].slice(0, 8) + ':' + m[2]); return route.fulfill({ status: 404, body: 'not in git' }); }
      const n = netGet(u.href); if (n) { stats.net++; return ful(n.body, n.ct); } bump(stats.misses, 'net ' + u.href.slice(0, 120)); return route.abort();
    }
    if (NETOK.test(host)) {
      if (rt === 'font' || FONT.test(u.pathname)) { const n = netGet(u.href); if (n) { stats.net++; return ful(n.body, n.ct); } bump(stats.otherAbort, 'font ' + host); return route.abort(); }
      const n = netGet(u.href); if (n) { stats.net++; return ful(n.body, n.ct); } bump(stats.misses, 'net ' + u.href.slice(0, 120)); return route.abort();
    }
    if (WF.test(host)) {
      if (rt === 'image' || IMG.test(u.pathname)) { stats.wfImgStub++; return ful(PNG, 'image/png'); }
      if (rt === 'font' || rt === 'media' || FONT.test(u.pathname) || VID.test(u.pathname)) { bump(stats.wfAbort, 'font/video'); return route.abort(); }
      const a = wfAsset(u.href); if (a) { stats.wfCacheHit++; return ful(a.body, a.ct); }
      bump(stats.misses, 'wf ' + u.href.slice(0, 140)); bump(stats.wfAbort, 'miss'); return route.abort();
    }
    bump(stats.otherAbort, host); return route.abort();
  });
  const pg = await c.newPage(); const errs = [], cons = [];
  pg.on('pageerror', (e) => errs.push(String(e.message).slice(0, 240)));
  pg.on('console', (m) => { if (m.type() === 'error') cons.push(m.text().slice(0, 200)); });
  pg.on('dialog', (d) => { cons.push('[dialog] ' + d.type() + ' ' + d.message().slice(0, 120)); d.dismiss().catch(() => { }); });
  if (o.media) await pg.emulateMedia({ media: o.media });
  await pg.goto(ORIGIN + o.path + (o.hash || ''), { waitUntil: 'load', timeout: 60000 }).catch((e) => errs.push('goto ' + e.message.slice(0, 100)));
  await pg.waitForTimeout(o.wait == null ? 3500 : o.wait);
  return { c, pg, errs, cons, reqs };
}
module.exports = { open, launch, shutdown, setArgs, stats, live, swap, B, ORIGIN, REPO };
