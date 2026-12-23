// One load, many window sizes: menu bar height and position, where "Search it" sits inside its band, pinned or not, count line lines.
const L = require('./lib.cjs'), V = require('./variants.cjs'), fs = require('fs');
const variant = process.argv[2] || 'after-A';
const SIZES = (process.argv[3] || '900x600,900x1200,960x1100,992x600,1024x600,1024x768,1024x1366,1100x700,1100x1000,1200x600,1200x900,1280x720,1280x800,1366x600,1366x768,1440x780,1440x900,1536x864,1920x1080,2560x1440').split(',').map(s => s.split('x').map(Number));
(async () => {
  const x = await L.open('/', 1440, { h: 900, html: { '/': V.html(variant) }, init: V.SEEDED }); const rows = [];
  for (const [w, h] of SIZES) {
    await x.pg.setViewportSize({ width: w, height: h }); await x.pg.waitForTimeout(500);
    const m = await x.pg.evaluate(() => { const D = document, q = s => D.querySelector(s), nav = q('.tll-nav-v1'), sec = q('#tll-shelf'), ey = q('#h3-search-t'), f = q('#Search-the-library'), sh = q('[data-h3-shelf]'), cy = sh.querySelector('.h3-shelf-head .h3-ey');
      const st = sec.getBoundingClientRect().top, lines = e => { if (!e) return 0; const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), tops = []; let n; while ((n = w.nextNode())) { if (!n.nodeValue.trim()) continue; const rg = document.createRange(); rg.selectNodeContents(n); for (const c of rg.getClientRects()) { if (c.width < 1 || c.height < 1) continue; const m = c.top + c.height / 2; if (!tops.some(t => Math.abs(t - m) < 6)) tops.push(m); } } return tops.length; };
      const sticky = /sticky|fixed/.test(getComputedStyle(nav).position), jl = cy.querySelector('.tll-jump a'), jb = jl && jl.getClientRects().length ? jl.getBoundingClientRect() : null, cyb = cy.getBoundingClientRect();
      const rg = D.createRange(); rg.selectNodeContents(cy); let right = 0; for (const c of rg.getClientRects()) right = Math.max(right, c.right);
      const foot = sh.querySelector('.h3-shelf-foot'), fk = [].slice.call(foot.children), fl = []; fk.forEach(c => { const b = c.getBoundingClientRect(); if (!b.width) return; const g = fl.find(g => b.top < g.b - 2 && b.bottom > g.t + 2); if (g) { g.t = Math.min(g.t, b.top); g.b = Math.max(g.b, b.bottom); } else fl.push({ t: b.top, b: b.bottom }); });
      return { navH: nav.offsetHeight, sticky, eyOff: +(ey.getBoundingClientRect().top - st).toFixed(1), fieldBottomOff: +(f.getBoundingClientRect().bottom - st).toFixed(1), pinned: sh.classList.contains('is-pinned'), countLines: lines(cy), countRight: +right.toFixed(0), countBoxRight: +cyb.right.toFixed(0), jumpH: jb ? +jb.height.toFixed(1) : null, footLines: getComputedStyle(foot).display === 'none' ? null : fl.length, footH: foot.offsetHeight, sw: D.documentElement.scrollWidth, noteLeft: +(q('.h3-shelf-note').getBoundingClientRect().left).toFixed(0) }; });
    m.size = w + 'x' + h; m.clearIfTop0 = m.sticky ? +(m.eyOff - m.navH).toFixed(1) : m.eyOff; m.fieldFits = m.fieldBottomOff <= h; rows.push(m);
    console.log(JSON.stringify(m));
  }
  fs.writeFileSync(__dirname + '/out/sweep-' + variant + '.json', JSON.stringify(rows, null, 1)); console.log('errs', x.errs.length); await x.c.close(); await L.shutdown();
})().catch(async e => { console.error('FAIL', e); await L.shutdown(); process.exit(1); });
