// The jump itself: click / keyboard, normal and reduced motion, pinned mid-slide, Back. Usage: node jump.cjs [out-name] [variant]
const L = require('./lib.cjs'), V = require('./variants.cjs'), fs = require('fs');
const name = process.argv[2] || 'jump', variant = process.argv[3] || 'after-A';
const only = process.argv[4] ? process.argv[4].split(',') : null;
const settle = async (pg) => { let last = -1, same = 0; for (let i = 0; i < 80; i++) { const y = await pg.evaluate(() => Math.round(scrollY)); if (y === last) { if (++same >= 6) return y; } else same = 0; last = y; await pg.waitForTimeout(100); } return last; };
const STATE = () => {
  const D = document, q = s => D.querySelector(s), b = e => { const r = e.getBoundingClientRect(); return { top: +r.top.toFixed(1), bottom: +r.bottom.toFixed(1), left: +r.left.toFixed(1), right: +r.right.toFixed(1) }; };
  const nav = q('.tll-nav-v1'), ns = getComputedStyle(nav), nb = b(nav), navOn = (ns.position === 'sticky' || ns.position === 'fixed') && nb.bottom > 0 && ns.visibility !== 'hidden' && +ns.opacity > 0.05;
  const navBottom = navOn ? nb.bottom : 0, ey = q('#h3-search-t'), f = q('#Search-the-library'), sec = q('#tll-shelf'), eb = b(ey), fb = b(f);
  // anything else stuck over the eyebrow or the field?
  const top = (e, bx) => { const pts = [[bx.left + 4, bx.top + 3], [(bx.left + bx.right) / 2, (bx.top + bx.bottom) / 2], [Math.min(bx.right, innerWidth) - 4, bx.bottom - 3]]; return pts.map(p => { const t = D.elementFromPoint(p[0], p[1]); return !t ? 'none' : (t === e || e.contains(t) || t.contains(e) && !/tll-nav|fixed/.test(t.className) ? 'ok' : t.tagName + '.' + String(t.className).slice(0, 40)); }); };
  const ae = D.activeElement, sh = q('[data-h3-shelf]');
  return { sy: Math.round(scrollY), hash: location.hash, hist: history.length, navPos: ns.position, navOn, navBottom, secTop: b(sec).top, eyebrow: eb, field: fb, vh: innerHeight,
    eyebrowClear: eb.top >= navBottom - 0.5 && eb.bottom <= innerHeight, fieldClear: fb.top >= navBottom - 0.5 && fb.bottom <= innerHeight, hitEy: top(ey, eb), hitField: top(f, fb),
    smt: sec.style.scrollMarginTop, active: ae ? ae.tagName + (ae.id ? '#' + ae.id : '') + '.' + String(ae.className).slice(0, 30) : null, pinned: sh.classList.contains('is-pinned'), tf: sh.querySelector('[data-h3-track]').style.transform };
};
const visLink = async (pg) => { const n = await pg.evaluate(() => [].slice.call(document.querySelectorAll('a[href="#tll-shelf"]')).findIndex(a => a.getClientRects().length)); return n < 0 ? null : pg.locator('a[href="#tll-shelf"]').nth(n); };
(async () => {
  const res = {};
  const cases = [
    ['390 normal', 390, 844, {}, 'foot'], ['390 reduced', 390, 844, { reduced: true }, 'foot'],
    ['1440 normal pinned-start', 1440, 900, {}, 'start'], ['1440 normal pinned-mid', 1440, 900, {}, 'mid'], ['1440 reduced', 1440, 900, { reduced: true }, 'foot'],
    ['1280x720 normal', 1280, 720, {}, 'foot'], ['768 normal', 768, 1024, {}, 'foot'],
    ['900x600 normal', 900, 600, {}, 'foot'], ['960x1100 normal pinned-mid', 960, 1100, {}, 'mid'], ['900x1200 normal pinned-start', 900, 1200, {}, 'start'], ['1024x768 normal', 1024, 768, {}, 'foot'], ['320 normal', 320, 568, {}, 'foot'],
  ].filter(c => !only || only.some(o => c[0].indexOf(o) === 0));
  for (const [key, w, h, o, where] of cases) {
    const x = await L.open('/', w, Object.assign({ h, html: { '/': V.html(variant) }, init: V.SEEDED }, o)); const pg = x.pg, r = { };
    const link = await visLink(pg); if (!link) { res[key] = { error: 'no visible jump link' }; await x.c.close(); continue; }
    r.linkText = await link.textContent(); r.linkCls = await link.getAttribute('class');
    // go to the library
    await pg.evaluate((where) => { const sec = document.querySelector('[data-h3-shelf]'); if (!sec.classList.contains('is-pinned')) { document.querySelector('.h3-shelf-foot').scrollIntoView({ block: 'center' }); return; }
      const nh = parseFloat(sec.style.getPropertyValue('--h3-navh')) || 0, top = sec.getBoundingClientRect().top + scrollY, span = sec.offsetHeight - innerHeight; scrollTo(0, Math.round(top - nh + (span + nh) * (where === 'mid' ? .5 : 0))); }, where);
    await pg.waitForTimeout(400);
    r.before = await pg.evaluate(STATE);
    const t0 = Date.now(); await link.click(); const samples = []; for (let i = 0; i < 6; i++) { await pg.waitForTimeout(80); samples.push(await pg.evaluate(() => Math.round(scrollY))); }
    await settle(pg); r.ms = Date.now() - t0; r.samples = samples; r.animated = samples.some(s => s !== samples[samples.length - 1] && s !== r.before.sy) ;
    r.after = await pg.evaluate(STATE);
    await pg.screenshot({ path: __dirname + '/shots/' + name + '-' + key.replace(/\s+/g, '_') + '-landed.png' });
    // Tab once from the landing: where does the keyboard go next?
    await pg.keyboard.press('Tab'); r.tabAfterLanding = await pg.evaluate(() => { const a = document.activeElement; return a ? a.tagName + (a.id ? '#' + a.id : '') + ' ' + (a.textContent || a.value || '').trim().slice(0, 30) : null; });
    // Back
    await pg.goBack({ waitUntil: 'commit' }).catch(e => { r.backErr = e.message.slice(0, 80); }); await settle(pg); r.back = await pg.evaluate(STATE);
    r.backOk = Math.abs(r.back.sy - r.before.sy) <= 2 && r.back.hash === '';
    // Forward again, then Back again (history stays usable)
    await pg.goForward({ waitUntil: 'commit' }).catch(() => { }); await settle(pg); r.fwd = await pg.evaluate(STATE);
    await pg.goBack({ waitUntil: 'commit' }).catch(() => { }); await settle(pg); r.back2 = (await pg.evaluate(STATE)).sy;
    // second click from the same place lands in the same spot
    const link2 = await visLink(pg); await link2.click(); await settle(pg); r.again = await pg.evaluate(STATE);
    r.errs = x.errs; r.cls = await pg.evaluate(() => window.__cls);
    res[key] = r;
    console.log(key, '| link', JSON.stringify(r.linkText), '| from', r.before.sy, 'to', r.after.sy, 'in', r.ms, 'ms animated', r.animated, '| navBottom', r.after.navBottom, 'secTop', r.after.secTop, 'eyebrow', r.after.eyebrow.top, r.after.eyebrow.bottom, 'field', r.after.field.top, r.after.field.bottom, '| clear', r.after.eyebrowClear, r.after.fieldClear, r.after.hitEy.join(','), r.after.hitField.join(','), '| hash', r.after.hash, 'active', r.after.active, '| tab->', r.tabAfterLanding, '| back', r.back.sy, r.back.hash, r.backOk, 'fwd', r.fwd.sy, 'back2', r.back2, 'again', r.again.sy, '| errs', x.errs.length);
    await x.c.close();
    fs.writeFileSync(__dirname + '/out/' + name + '.json', JSON.stringify({ res, stats: L.stats }, null, 1));
  }
  await L.shutdown();
})().catch(async e => { console.error('FAIL', e); await L.shutdown(); process.exit(1); });
