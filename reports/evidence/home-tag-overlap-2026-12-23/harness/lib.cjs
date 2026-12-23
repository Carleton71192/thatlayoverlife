// dec23 tag-overlap harness. Offline: the browser never reaches a Webflow host.
// Document = saved www home (1 Dec 2026). Webflow css/js = disk cache. Images on Webflow hosts = 1x1 PNG (or a neutral block for crops).
// Fonts/video on Webflow hosts aborted. Google Fonts + webfont.js = curl-once disk cache (net/). Trackers, Memberstack, non-GET,
// and every same-origin request other than the document are aborted. The /stories read the library script makes is answered
// inside the page (init script) from today's saved www copy, so no same-origin request is made for it.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), crypto = require('crypto'), cp = require('child_process');
const B = __dirname, REPO = '/home/user/thatlayoverlife';
const ORIGIN = 'https://www.thatlayover.life';
const sha1 = s => crypto.createHash('sha1').update(s).digest('hex');
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');
const BLOCK = '<svg xmlns="http://www.w3.org/2000/svg" width="380" height="475" viewBox="0 0 380 475" preserveAspectRatio="none"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7c8891"/><stop offset="1" stop-color="#4d565d"/></linearGradient></defs><rect width="380" height="475" fill="url(#g)"/></svg>';
const IMG = /\.(avif|bmp|gif|heic|ico|jpe?g|png|svg|tiff?|webp)$/i, FONT = /\.(eot|otf|ttf|woff2?)$/i, VID = /\.(aac|flac|m3u8|m4a|m4v|mov|mp3|mp4|oga|ogg|ogv|wav|webm)$/i;
const WF = /(^|\.)(thatlayover\.life|webflow\.io|webflow\.com|website-files\.com|d3e54v103j8qbb\.cloudfront\.net)$/i;
const NETOK = /^(fonts\.googleapis\.com|fonts\.gstatic\.com|ajax\.googleapis\.com)$/i;
const CT = { js: 'application/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json; charset=utf-8', html: 'text/html; charset=utf-8', woff2: 'font/woff2' };
const ctOf = p => CT[(p.split('?')[0].split('.').pop() || '').toLowerCase()] || 'application/octet-stream';
const stats = { loads: 0, wfCacheHit: 0, wfImgStub: 0, wfAbort: {}, git: 0, net: 0, netFetched: [], nonGet: {}, sameOriginAbort: {}, otherAbort: {}, misses: {} };
const bump = (o, k) => { o[k] = (o[k] || 0) + 1; };
const WWW = {
  'https://cdn.prod.website-files.com/69d6145cf421c777840c1e25/css/that-layover-life.webflow.shared.b74f8cad5.css': '69d6145cf421c777840c1e25__css__that-layover-life.webflow.shared.b74f8cad5.css',
  'https://cdn.prod.website-files.com/69d6145cf421c777840c1e25/js/webflow.93e74ae2.fe91b37932ad1ed3.js': '69d6145cf421c777840c1e25__js__webflow.93e74ae2.fe91b37932ad1ed3.js',
  'https://cdn.prod.website-files.com/69d6145cf421c777840c1e25/js/webflow.schunk.a411e893cbf215ac.js': '69d6145cf421c777840c1e25__js__webflow.schunk.a411e893cbf215ac.js',
};
function wfAsset(url) {
  if (WWW[url]) return { body: fs.readFileSync(path.join(B, 'www', WWW[url])), ct: ctOf(new URL(url).pathname) };
  const k = path.join(B, 'assets', sha1(url));
  try { const m = JSON.parse(fs.readFileSync(k + '.json', 'utf8')); return { body: fs.readFileSync(k + '.b'), ct: (m.headers && (m.headers['content-type'] || m.headers['Content-Type'])) || ctOf(new URL(url).pathname) }; } catch (e) { }
  if (/d3e54v103j8qbb\.cloudfront\.net\/js\/jquery-3\.5\.1\.min\.dc5e7f18c8\.js/.test(url)) return { body: fs.readFileSync(path.join(B, 'assets-out', 'js__jquery-3.5.1.min.dc5e7f18c8.js__q_site=69d6145cf421c777840c1e25.html')), ct: CT.js };
  return null;
}
const gitMemo = new Map();
function gitShow(commit, p) {
  const k = commit + ':' + p; if (gitMemo.has(k)) return gitMemo.get(k);
  let b = null; try { b = cp.execFileSync('git', ['-C', REPO, 'show', k], { maxBuffer: 64e6, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { }
  gitMemo.set(k, b); return b;
}
function netGet(url) {
  const d = path.join(B, 'net'); const k = path.join(d, sha1(url));
  if (fs.existsSync(k + '.json')) { const m = JSON.parse(fs.readFileSync(k + '.json', 'utf8')); return m.status === 200 ? { body: fs.readFileSync(k + '.b'), ct: m.ct } : null; }
  let status = 0, ct = '';
  try {
    const out = cp.execFileSync('curl', ['-sS', '-L', '--compressed', '--max-time', '40', '--max-filesize', '3000000', '-A', 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36', '-o', k + '.b', '-w', '%{http_code} %{content_type}', url], { stdio: ['ignore', 'pipe', 'ignore'] }).toString();
    status = +out.split(' ')[0]; ct = out.split(' ').slice(1).join(' ');
  } catch (e) { status = 0; }
  fs.writeFileSync(k + '.json', JSON.stringify({ url, status, ct }));
  stats.netFetched.push(status + ' ' + url);
  return status === 200 ? { body: fs.readFileSync(k + '.b'), ct: ct || ctOf(new URL(url).pathname) } : null;
}

const HOME = fs.readFileSync(path.join(B, 'page', 'home.www-2026-12-01.html'), 'utf8');
const HEAD = fs.readFileSync(path.join(B, 'page', 'head.live.html'), 'utf8').trim();
const STORIES = fs.readFileSync(path.join(B, 'page', 'stories.www-2026-12-23.html'), 'utf8');
if (HOME.split(HEAD).length !== 2) throw new Error('live head block not found exactly once in the saved page');
// the page with extra head code appended right after the live head block (where Webflow puts the home head code)
function homeWith(extra) { return extra ? HOME.replace(HEAD, () => HEAD + '\n' + extra) : HOME; }

// /stories is answered in the page: no same-origin request leaves it. Math.random is fixed so the six shown are the same before and after.
const INIT = `(() => { const H=${JSON.stringify(STORIES)}; const F=window.fetch; window.__storiesReads=0;
  window.fetch=function(u,o){ try{ const s=String(u&&u.url||u); const p=new URL(s,location.href); if(p.origin===location.origin&&p.pathname.replace(/\\/+$/,'')==='/stories'&&(!o||!o.method||o.method==='GET')){ window.__storiesReads++; return Promise.resolve(new Response(H,{status:200,headers:{'content-type':'text/html; charset=utf-8'}})); } }catch(e){} return F.apply(this,arguments); };
  Math.random=function(){return 0.37}; try{ navigator.sendBeacon=function(){return false}; }catch(e){} })();`;

let browser = null;
async function launch() { if (!browser) browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }); return browser; }
async function shutdown() { if (browser) await browser.close(); browser = null; }

/* o: w, h, mobile, dsf, extra (head code appended), block (neutral block instead of the 1x1 PNG for images), reduced, wait */
async function open(o) {
  await launch();
  const mobile = o.mobile != null ? o.mobile : o.w < 800;
  const c = await browser.newContext({ viewport: { width: o.w, height: o.h }, deviceScaleFactor: o.dsf || 1, isMobile: mobile, hasTouch: mobile, reducedMotion: o.reduced ? 'reduce' : 'no-preference', serviceWorkers: 'block' });
  await c.addInitScript(INIT);
  const html = homeWith(o.extra || '');
  let pg;
  await c.route('**/*', async (route) => {
    const r = route.request(); let u; try { u = new URL(r.url()); } catch (e) { return route.abort(); }
    const host = u.host.toLowerCase(), rt = r.resourceType();
    const ful = (body, ct) => route.fulfill({ status: 200, headers: { 'content-type': ct, 'access-control-allow-origin': '*', 'cache-control': 'no-store' }, body });
    if (u.protocol === 'data:' || u.protocol === 'blob:' || u.protocol === 'about:') return route.continue();
    if (r.method() !== 'GET') { bump(stats.nonGet, r.method() + ' ' + host + u.pathname.slice(0, 60)); return route.abort(); }
    if (host === 'www.thatlayover.life') {
      const p = u.pathname.replace(/\/+$/, '') || '/';
      if (rt === 'document' && r.isNavigationRequest() && pg && r.frame() === pg.mainFrame() && p === '/') { stats.loads++; return ful(html, CT.html); }
      bump(stats.sameOriginAbort, rt + ' ' + p.slice(0, 60)); return route.abort();
    }
    if (host === 'cdn.jsdelivr.net') {
      const m = /^\/gh\/carleton71192\/thatlayoverlife@([0-9a-f]{40})\/(.+)$/i.exec(decodeURIComponent(u.pathname));
      if (m) { const b = gitShow(m[1], m[2]); if (b) { stats.git++; return ful(b, ctOf(m[2])); } bump(stats.misses, 'git ' + m[1].slice(0, 8) + ':' + m[2]); return route.fulfill({ status: 404, body: 'not in git' }); }
      bump(stats.otherAbort, host); return route.abort();
    }
    if (NETOK.test(host)) { const n = netGet(u.href); if (n) { stats.net++; return ful(n.body, n.ct); } bump(stats.misses, 'net ' + u.href.slice(0, 120)); return route.abort(); }
    if (WF.test(host)) {
      if (rt === 'image' || IMG.test(u.pathname)) { stats.wfImgStub++; return o.block ? ful(BLOCK, 'image/svg+xml') : ful(PNG, 'image/png'); }
      if (rt === 'font' || rt === 'media' || FONT.test(u.pathname) || VID.test(u.pathname)) { bump(stats.wfAbort, 'font/video'); return route.abort(); }
      const a = wfAsset(u.href); if (a) { stats.wfCacheHit++; return ful(a.body, a.ct); }
      bump(stats.misses, 'wf ' + u.href.slice(0, 140)); bump(stats.wfAbort, 'miss'); return route.abort();
    }
    bump(stats.otherAbort, host); return route.abort();
  });
  pg = await c.newPage(); const errs = [], cons = [];
  pg.on('pageerror', (e) => errs.push(String(e.message).slice(0, 240)));
  pg.on('console', (m) => { if (m.type() === 'error') cons.push(m.text().slice(0, 200)); });
  pg.on('dialog', (d) => { d.dismiss().catch(() => { }); });
  await pg.goto(ORIGIN + '/', { waitUntil: 'load', timeout: 60000 }).catch((e) => errs.push('goto ' + e.message.slice(0, 100)));
  await pg.waitForTimeout(o.wait == null ? 2500 : o.wait);
  return { c, pg, errs, cons };
}
module.exports = { open, launch, shutdown, stats, B, ORIGIN, homeWith, HEAD };
