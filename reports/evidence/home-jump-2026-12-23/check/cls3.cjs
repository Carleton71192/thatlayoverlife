// Proof that the occasional scroll-pass layout shift is the closing band's rotating word (live page), not the jump link:
// hold the page at the bottom for 8 s in the before page and the after page and list the shifts.
const L = require('./lib.cjs'), V = require('./variants.cjs'), fs = require('fs');
const INIT = `(() => { window.__ls = []; try { new PerformanceObserver(l => { for (const e of l.getEntries()) window.__ls.push({ v: e.value, sy: Math.round(scrollY), word: (document.querySelector('[data-h3-fw]') || {}).textContent, src: (e.sources || []).slice(0, 2).map(s => s.node ? (s.node.nodeName + '.' + String(s.node.className || '').slice(0, 24)) : null) }); }).observe({ type: 'layout-shift', buffered: true }); } catch (e) { } })();`;
(async () => { const out = {};
  for (const v of ['before', 'after-A']) { const x = await L.open('/', 320, { h: 568, html: { '/': V.html(v) }, init: V.SEEDED + INIT }); await x.pg.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await x.pg.waitForTimeout(8000);
    const ls = await x.pg.evaluate(() => window.__ls); out[v] = ls; console.log(v, 'shifts while held at the bottom for 8 s:', ls.length, 'total', ls.reduce((a, e) => a + e.v, 0).toFixed(4)); for (const e of ls) console.log('   ', e.v.toFixed(4), 'word now:', e.word, JSON.stringify(e.src)); await x.c.close(); }
  fs.writeFileSync(__dirname + '/out/cls3.json', JSON.stringify(out, null, 1)); await L.shutdown(); })().catch(async e => { console.error('FAIL', e); await L.shutdown(); process.exit(1); });
