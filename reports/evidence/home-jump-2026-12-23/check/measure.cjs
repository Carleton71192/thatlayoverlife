// Before/after measurements at every width. Usage: node measure.cjs [out-name] [variants csv] [viewports csv like 390x844,1440x900]
const L = require('./lib.cjs'), V = require('./variants.cjs'), fs = require('fs');
const name = process.argv[2] || 'measure';
const variants = (process.argv[3] || 'before,after-A,after-B,after-C').split(',');
const VPS = (process.argv[4] || '320x568,360x740,390x844,430x932,768x1024,1024x768,1280x720,1440x900').split(',').map(s => s.split('x').map(Number));
const M = () => {
  const fw = document.querySelector('[data-h3-fw]'); if (fw) fw.textContent = 'wedding invitation'; /* the closing band's word rotates every 3.2 s and changes that band's height; measure with one fixed word */
  const D = document, sec = D.querySelector('[data-h3-shelf]'), r = e => { if (!e) return null; const b = e.getBoundingClientRect(); return { x: +b.left.toFixed(1), y: +(b.top + scrollY).toFixed(1), w: +b.width.toFixed(1), h: +b.height.toFixed(1) }; };
  const absTop = e => { let y = 0; while (e) { y += e.offsetTop; e = e.offsetParent; } return y; };
  const lines = e => { if (!e) return 0; const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), tops = []; let n; while ((n = w.nextNode())) { if (!n.nodeValue.trim()) continue; const rg = document.createRange(); rg.selectNodeContents(n); for (const c of rg.getClientRects()) { if (c.width < 1 || c.height < 1) continue; const m = c.top + c.height / 2; if (!tops.some(t => Math.abs(t - m) < 6)) tops.push(m); } } return tops.length; }; /* text lines, from the text itself (link padding does not count) */
  const foot = sec.querySelector('.h3-shelf-foot'), ey = sec.querySelector('.h3-shelf-head .h3-ey'), nav = D.querySelector('.tll-nav-v1');
  const kids = foot ? [].slice.call(foot.children).filter(c => getComputedStyle(c).display !== 'none') : [];
  // flex lines of the foot: group children by vertical overlap
  const fl = []; kids.forEach(c => { const b = c.getBoundingClientRect(); const g = fl.find(g => b.top < g.b - 2 && b.bottom > g.t + 2); if (g) { g.t = Math.min(g.t, b.top); g.b = Math.max(g.b, b.bottom); g.n++; } else fl.push({ t: b.top, b: b.bottom, n: 1 }); });
  const cs = e => getComputedStyle(e);
  const jl = ey && ey.querySelector('.tll-jump a'), jw = ey && ey.querySelector('.tll-jump');
  const out = {
    vw: innerWidth, vh: innerHeight, pinned: sec.classList.contains('is-pinned'), navH: nav ? nav.offsetHeight : null, navPos: nav ? cs(nav).position + '/' + cs(nav).top : null,
    foot: foot && cs(foot).display !== 'none' ? { box: r(foot), flexLines: fl.length, perLine: fl.map(g => g.n), kids: kids.map(c => ({ tag: c.tagName, cls: c.className, text: c.textContent.trim(), box: r(c), textLines: lines(c), font: cs(c).fontSize + ' ' + cs(c).fontFamily.split(',')[0] })) } : null,
    ey: ey ? { text: ey.innerText.replace(/\s+/g, ' ').trim(), box: r(ey), lines: lines(ey), color: cs(ey).color, font: cs(ey).fontSize + ' ' + cs(ey).fontFamily.split(',')[0] + ' ' + cs(ey).fontWeight } : null,
    jumpEy: jl ? { shown: cs(jw).display !== 'none', box: r(jl), color: cs(jl).color, deco: cs(jl).textDecorationLine + ' ' + cs(jl).textDecorationColor } : null,
    title: r(sec.querySelector('.h3-title-shelf')), note: r(sec.querySelector('.h3-shelf-note')), noteText: (sec.querySelector('.h3-shelf-note') || {}).innerText,
    head: r(sec.querySelector('.h3-shelf-head')), row: r(sec.querySelector('.h3-shelf-row')), pin: r(sec.querySelector('.h3-shelf-pin')),
    cards: [].slice.call(sec.querySelectorAll('.h3-card')).filter(c => !c.hidden && c.getAttribute('aria-hidden') !== 'true').map(c => Object.assign(r(c), { slug: c.getAttribute('data-slug') })),
    secs: [].slice.call(D.querySelectorAll('section,nav.tll-nav-v1,footer,.tll-flow-ticker,.tll-flow-man,[data-tll-flow]')).map((e, i) => ({ k: i + ' ' + e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + '.' + String(e.className).split(' ').slice(0, 2).join('.') + (e.getAttribute('aria-labelledby') ? '[' + e.getAttribute('aria-labelledby') + ']' : ''), top: absTop(e), h: e.offsetHeight, w: e.offsetWidth })),
    docH: D.documentElement.scrollHeight, sw: D.documentElement.scrollWidth, bodySw: D.body.scrollWidth, cw: D.documentElement.clientWidth, cls: +(window.__cls || 0).toFixed(5),
    jumpLinks: [].slice.call(D.querySelectorAll('a[href="#tll-shelf"]')).map(a => ({ text: a.textContent, cls: a.className, vis: !!(a.offsetWidth || a.getClientRects().length) })),
    shelfSecH: sec.offsetHeight, shelfStyleH: sec.style.height,
  };
  return out;
};
(async () => {
  const res = {};
  for (const [w, h] of VPS) for (const v of variants) {
    const key = w + 'x' + h + ' ' + v;
    const x = await L.open('/', w, { h, html: { '/': V.html(v) }, init: V.SEEDED });
    const m = await x.pg.evaluate(M);
    // scroll through the page once (lazy things, CLS over a full pass), then measure again at the top
    const docH = m.docH; for (let y = 0; y < docH; y += Math.round(h * 0.8)) { await x.pg.evaluate(y => scrollTo(0, y), y); await x.pg.waitForTimeout(60); }
    await x.pg.evaluate(() => scrollTo(0, 0)); await x.pg.waitForTimeout(400);
    const m2 = await x.pg.evaluate(M);
    // pinned view: scroll so the library is pinned at its start, and at the middle of the slide
    let pinView = null;
    if (m2.pinned) {
      pinView = await x.pg.evaluate(async () => {
        const sec = document.querySelector('[data-h3-shelf]'), nh = parseFloat(sec.style.getPropertyValue('--h3-navh')) || 0, top = sec.getBoundingClientRect().top + scrollY, span = sec.offsetHeight - innerHeight;
        const snap = () => { const q = s => { const e = sec.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [+b.left.toFixed(1), +b.top.toFixed(1), +b.width.toFixed(1), +b.height.toFixed(1)]; };
          return { sy: scrollY, ey: q('.h3-shelf-head .h3-ey'), title: q('.h3-title-shelf'), note: q('.h3-shelf-note'), track: q('[data-h3-track]'), tf: sec.querySelector('[data-h3-track]').style.transform, pinBox: q('.h3-shelf-pin'), jump: q('.tll-jump a'), jumpHit: (() => { const l = sec.querySelector('.tll-jump a'); if (!l || !l.getClientRects().length) return null; const b = l.getBoundingClientRect(), x = b.left + b.width / 2; let n = 0, first = null, last = null; for (let y = Math.ceil(b.top); y < b.bottom; y++) { if (document.elementFromPoint(x, y) === l) { n++; if (first == null) first = y; last = y; } } return { px: n, from: first, to: last, navBottom: document.querySelector('.tll-nav-v1').getBoundingClientRect().bottom }; })(), cards: [].slice.call(sec.querySelectorAll('.h3-card')).filter(c => !c.hidden && c.getAttribute('aria-hidden') !== 'true').map(c => { const b = c.getBoundingClientRect(); return [+b.left.toFixed(1), +b.top.toFixed(1), +b.width.toFixed(1), +b.height.toFixed(1)]; }) }; };
        const o = {}; for (const [k, f] of [['start', 0], ['mid', .5], ['end', 1]]) { scrollTo(0, Math.round(top - nh + (span + nh) * f)); await new Promise(r => setTimeout(r, 250)); o[k] = snap(); }
        o.navh = nh; o.span = span; return o;
      });
    }
    res[key] = { m: m2, first: { docH: m.docH, cls: m.cls, pinned: m.pinned }, pinView, errs: x.errs, cons: x.cons.slice(0, 8) };
    console.log(key, 'pinned', m2.pinned, 'footLines', m2.foot && m2.foot.flexLines, 'footH', m2.foot && m2.foot.box.h, 'eyLines', m2.ey.lines, 'docH', m2.docH, 'sw', m2.sw, 'cls', m2.cls, 'errs', x.errs.length, x.cons.length);
    await x.c.close();
    fs.writeFileSync(__dirname + '/out/' + name + '.json', JSON.stringify({ res, stats: L.stats }, null, 1));
  }
  await L.shutdown();
  console.log(JSON.stringify(L.stats));
})().catch(async e => { console.error('FAIL', e); await L.shutdown(); process.exit(1); });
