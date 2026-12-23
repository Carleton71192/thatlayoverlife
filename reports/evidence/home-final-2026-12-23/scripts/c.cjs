// usage: node c.cjs [variants, default F,J] [view ids]  -> out/c-<variant>-<view>.json
// The jump link with the tag fix present: both link nodes, exactly one shows, click or tap, where it lands, Back.
const { L, fs, open, VIEWS } = require('./v.cjs'); const path = require('path');
const variants = (process.argv[2] || 'F,J').split(','); const ids = process.argv[3] ? process.argv[3].split(',') : ['390', '768', '900x600', '1024x768', '1280x720', '1440x900'];
const STATE = () => { const sec = document.querySelector('[data-h3-shelf]'); const shown = a => { const b = a.getBoundingClientRect(); return b.width > 0 && b.height > 0 && getComputedStyle(a).visibility !== 'hidden'; };
  const links = [...document.querySelectorAll('a[href="#tll-shelf"]')].map(a => ({ where: a.closest('.h3-shelf-foot') ? 'foot' : a.closest('.h3-ey') ? 'count' : 'other', shown: shown(a), text: a.textContent }));
  return { pinned: sec.classList.contains('is-pinned'), links, jumpNodes: document.querySelectorAll('.tll-jump').length, tagStyle: !!document.getElementById('tll-home-tag-v1'), secH: sec.offsetHeight, docH: document.documentElement.scrollHeight,
    tags: [...sec.querySelectorAll('.h3-card:not([hidden]) .h3-card-tag')].map(t => t.textContent + '|' + Math.round(t.getBoundingClientRect().height * 10) / 10) }; };
const VIS = () => { const a = [...document.querySelectorAll('a[href="#tll-shelf"]')].find(a => a.getBoundingClientRect().width > 0); if (!a) return null; const b = a.getBoundingClientRect(); return { where: a.closest('.h3-shelf-foot') ? 'foot' : 'count', rect: [b.left, b.top, b.width, b.height], onTop: (() => { const y = b.top + (a.closest('.h3-ey') ? 13 : b.height / 2); const t = document.elementFromPoint(b.left + b.width / 2, y); return t === a; })() }; };
const LAND = () => { const q = s => document.querySelector(s); const nav = q('.tll-nav-v1'), nb = nav.getBoundingClientRect(), pos = getComputedStyle(nav).position; const band = q('#tll-shelf').getBoundingClientRect(), lab = q('#h3-search-t').getBoundingClientRect();
  const inp = q('#tll-shelf input:not([type=hidden])'); const ib = inp ? inp.getBoundingClientRect() : null; const stuck = /sticky|fixed/.test(pos) && nb.bottom > 0 && nb.top <= 0.5;
  const top = document.elementFromPoint(lab.left + Math.min(20, lab.width / 2), lab.top + lab.height / 2); const itop = ib ? document.elementFromPoint(ib.left + ib.width / 2, ib.top + ib.height / 2) : null; const floor = stuck ? nb.bottom : 0;
  return { hash: location.hash, y: Math.round(scrollY), navPos: pos, navBottom: +nb.bottom.toFixed(1), stuck, bandTop: +band.top.toFixed(1), bandUnderBar: Math.abs(band.top - floor) <= 1, labelText: q('#h3-search-t').textContent.trim(), label: [+lab.top.toFixed(1), +lab.bottom.toFixed(1)], labelOnTop: !!top && (top.id === 'h3-search-t' || !!top.closest('#h3-search-t')), labelClear: lab.top >= floor - 0.5 && lab.bottom <= innerHeight,
    field: ib ? [+ib.top.toFixed(1), +ib.bottom.toFixed(1)] : null, fieldOnTop: !!itop && (itop === inp || inp.contains(itop) || (itop.contains(inp) && itop.closest('#tll-shelf') !== null)), fieldClear: ib ? ib.top >= floor - 0.5 && ib.bottom <= innerHeight : null, margin: q('#tll-shelf').style.scrollMarginTop, innerH: innerHeight }; };
(async () => {
  for (const variant of variants) for (const id of ids) {
    const outF = path.join(L.B, 'out', 'c-' + variant + '-' + id + '.json'); if (fs.existsSync(outF) && !process.env.FORCE) continue;
    const v = VIEWS[id]; const touch = v.mobile != null ? v.mobile : v.w < 800; const R = { variant, id, touch, cases: [] };
    const click = async (pg, p) => { if (touch) await pg.touchscreen.tap(p[0], p[1]); else await pg.mouse.click(p[0], p[1]); };
    for (const mode of ['start', 'mid']) {
      const x = await open(variant, Object.assign({ wait: 4500 }, v)); const pg = x.pg; const C = { mode };
      C.s0 = await pg.evaluate(STATE); if (mode === 'mid' && !C.s0.pinned) { await x.c.close(); continue; }
      await pg.evaluate((mode) => { const sec = document.querySelector('[data-h3-shelf]'); if (sec.classList.contains('is-pinned')) { const top = sec.getBoundingClientRect().top + scrollY, nh = parseFloat(sec.style.getPropertyValue('--h3-navh')) || 0; scrollTo({ top: top - nh + (mode === 'mid' ? 0.5 : 0.02) * (sec.offsetHeight - innerHeight), behavior: 'instant' }); } else { const a = [...document.querySelectorAll('a[href="#tll-shelf"]')].find(a => a.getBoundingClientRect().width > 0); a.scrollIntoView({ block: 'center', behavior: 'instant' }); } }, mode);
      await pg.waitForTimeout(700);
      const vis = await pg.evaluate(VIS); C.link = vis; C.y0 = await pg.evaluate(() => Math.round(scrollY));
      await click(pg, [vis.rect[0] + vis.rect[2] / 2, vis.rect[1] + (vis.where === 'count' ? 13 : vis.rect[3] / 2)]);
      await pg.waitForTimeout(120); C.at120 = await pg.evaluate(() => Math.round(scrollY)); await pg.waitForTimeout(1900);
      C.land = await pg.evaluate(LAND); C.s1 = await pg.evaluate(STATE);
      await pg.evaluate(() => history.back()); await pg.waitForTimeout(1300); C.back = await pg.evaluate(() => ({ y: Math.round(scrollY), hash: location.hash }));
      await pg.evaluate(() => history.forward()); await pg.waitForTimeout(1300); C.fwd = await pg.evaluate(LAND);
      C.errs = x.errs.slice(); R.cases.push(C); await x.c.close();
    }
    { const x = await open(variant, Object.assign({ wait: 5000, hash: '#tll-shelf' }, v)); R.hashLoad = await x.pg.evaluate(LAND); R.hashErrs = x.errs.slice(); await x.c.close(); }
    R.nonGet = Object.keys(L.stats.nonGet); R.misses = Object.keys(L.stats.misses);
    fs.writeFileSync(outF, JSON.stringify(R));
    for (const C of R.cases) { const sh = C.s0.links.filter(l => l.shown); console.log(variant, id, C.mode, touch ? 'tap' : 'click', 'pinned', C.s0.pinned, 'links', C.s0.links.length, 'shown', sh.length, sh.map(l => l.where).join(), 'nodes', C.s0.jumpNodes, 'linkOnTop', C.link.onTop, '| y', C.y0, '->', C.land.y, 'at120', C.at120, 'nav', C.land.navPos, C.land.stuck ? 'stuck ' + C.land.navBottom : 'not stuck', 'band', C.land.bandTop, C.land.bandUnderBar ? 'OK' : 'OFF', 'label', C.land.label, C.land.labelClear && C.land.labelOnTop ? 'CLEAR' : 'COVERED', 'field', C.land.field, C.land.fieldClear && C.land.fieldOnTop ? 'CLEAR' : 'OFF', 'innerH', C.land.innerH, 'back', C.back.y, C.back.y === C.y0 ? 'exact' : 'DIFF', 'fwd', C.fwd.y, 'errs', C.errs.length); }
    console.log(variant, id, 'hashLoad band', R.hashLoad.bandTop, R.hashLoad.bandUnderBar ? 'OK' : 'OFF', R.hashLoad.labelClear && R.hashLoad.labelOnTop ? 'CLEAR' : 'COVERED', R.hashLoad.fieldClear ? 'field ok' : 'field OFF', 'errs', R.hashErrs.length);
  }
  console.log(JSON.stringify(L.stats)); await L.shutdown();
})().catch(async e => { console.error('FAIL', e); await L.shutdown(); process.exit(1); });
