// Keyboard order, focus ring, count line survival, contrast, load with the hash. Usage: node kb.cjs [out-name] [variant]
const L = require('./lib.cjs'), V = require('./variants.cjs'), fs = require('fs');
const name = process.argv[2] || 'kb', variant = process.argv[3] || 'after-A';
const settle = async (pg) => { let last = -1, same = 0; for (let i = 0; i < 80; i++) { const y = await pg.evaluate(() => Math.round(scrollY)); if (y === last) { if (++same >= 6) return y; } else same = 0; last = y; await pg.waitForTimeout(100); } return last; };
const WHO = () => { const a = document.activeElement; if (!a) return null; const b = a.getBoundingClientRect(), cs = getComputedStyle(a); return { el: a.tagName + (a.id ? '#' + a.id : '') + '.' + String(a.className).slice(0, 40), text: (a.textContent || a.value || '').trim().replace(/\s+/g, ' ').slice(0, 40), href: a.getAttribute && a.getAttribute('href'), fv: a.matches(':focus-visible'), outline: cs.outlineWidth + ' ' + cs.outlineStyle + ' ' + cs.outlineColor + ' offset ' + cs.outlineOffset, box: [+b.left.toFixed(1), +b.top.toFixed(1), +b.width.toFixed(1), +b.height.toFixed(1)], inView: b.top >= 0 && b.bottom <= innerHeight && b.left >= 0 && b.right <= innerWidth, sy: Math.round(scrollY) }; };
const LAND = () => { const D = document, q = s => D.querySelector(s), nav = q('.tll-nav-v1'), ns = getComputedStyle(nav), nb = nav.getBoundingClientRect(), on = /sticky|fixed/.test(ns.position) && nb.bottom > 0, navBottom = on ? nb.bottom : 0, e = q('#h3-search-t').getBoundingClientRect(), f = q('#Search-the-library').getBoundingClientRect(), s = q('#tll-shelf').getBoundingClientRect();
  return { sy: Math.round(scrollY), hash: location.hash, navBottom, secTop: +s.top.toFixed(1), eyTop: +e.top.toFixed(1), eyBottom: +e.bottom.toFixed(1), fieldTop: +f.top.toFixed(1), fieldBottom: +f.bottom.toFixed(1), vh: innerHeight, ok: e.top >= navBottom - .5 && f.bottom <= innerHeight && e.bottom <= innerHeight }; };
const CONTRAST = () => { const lum = c => { const v = c.map(x => { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; }, rgb = s => (s.match(/[\d.]+/g) || []).map(Number);
  return [].slice.call(document.querySelectorAll('a[href="#tll-shelf"]')).filter(a => a.getClientRects().length).map(a => { let e = a, bg = null; while (e) { const c = rgb(getComputedStyle(e).backgroundColor); if (c.length >= 3 && (c.length < 4 || c[3] > 0.99)) { bg = c; break; } e = e.parentElement; } bg = bg || [255, 255, 255]; const cs = getComputedStyle(a), fg = rgb(cs.color), d = rgb(cs.textDecorationColor), r = (x, y) => { const a1 = lum(x), b1 = lum(y); return +((Math.max(a1, b1) + .05) / (Math.min(a1, b1) + .05)).toFixed(2); };
    return { text: a.textContent, color: cs.color, bg: 'rgb(' + bg.slice(0, 3).join(', ') + ')', ratio: r(fg, bg), underline: cs.textDecorationLine + ' ' + cs.textDecorationColor + ' ' + cs.textDecorationThickness, underlineRatio: r(d, bg), font: cs.fontSize + ' ' + cs.fontWeight + ' ' + cs.fontFamily.split(',')[0], box: (b => [+b.width.toFixed(1), +b.height.toFixed(1)])(a.getBoundingClientRect()) }; }); };
(async () => {
  const res = {}; const save = () => fs.writeFileSync(__dirname + '/out/' + name + '.json', JSON.stringify(res, null, 1));
  // ---------- A: 1440x900, pinned ----------
  { const x = await L.open('/', 1440, { h: 900, html: { '/': V.html(variant) }, init: V.SEEDED }), pg = x.pg, r = res['1440 pinned'] = {};
    const CL = () => { const s = document.querySelector('[data-h3-shelf]'), ey = s.querySelector('.h3-shelf-head .h3-ey'); const LN = e => { if (!e) return 0; const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), tops = []; let n; while ((n = w.nextNode())) { if (!n.nodeValue.trim()) continue; const rg = document.createRange(); rg.selectNodeContents(n); for (const c of rg.getClientRects()) { if (c.width < 1 || c.height < 1) continue; const m = c.top + c.height / 2; if (!tops.some(t => Math.abs(t - m) < 6)) tops.push(m); } } return tops.length; };
      return { text: ey.innerText.replace(/\s+/g, ' ').trim(), lines: LN(ey), eyLinks: ey.querySelectorAll('.tll-jump a').length, eyWraps: ey.querySelectorAll('.tll-jump').length, footLinks: s.querySelectorAll('.h3-shelf-foot a.tll-jump').length, allJump: document.querySelectorAll('a[href="#tll-shelf"]').length, pinned: s.classList.contains('is-pinned'), shown: s.querySelector('[data-h3-shown]').textContent, total: s.querySelector('[data-h3-total]').textContent, lastChild: ey.lastElementChild.className }; };
    r.contrast = await pg.evaluate(CONTRAST);
    r.survive = { start: await pg.evaluate(CL) };
    const chips = await pg.evaluate(() => [].slice.call(document.querySelectorAll('[data-h3-chips] [data-p]')).map(b => b.getAttribute('data-p')));
    r.chips = chips;
    for (const p of chips.filter(Boolean).slice(0, 3)) { await pg.evaluate(p => document.querySelector('[data-h3-chips] [data-p="' + p + '"]').click(), p); await pg.waitForTimeout(250); r.survive['chip ' + p] = await pg.evaluate(CL); }
    await pg.evaluate(() => document.querySelector('[data-h3-chips] [data-p=""]').click()); await pg.waitForTimeout(250); r.survive['chip All'] = await pg.evaluate(CL);
    await pg.evaluate(() => { window.tllCounts = { s: 136 }; document.dispatchEvent(new CustomEvent('tll:counts')); }); await pg.waitForTimeout(150); r.survive['counts event, total 136'] = await pg.evaluate(CL);
    await pg.setViewportSize({ width: 1000, height: 700 }); await pg.waitForTimeout(500); r.survive['resize 1000x700'] = await pg.evaluate(CL);
    await pg.setViewportSize({ width: 1440, height: 900 }); await pg.waitForTimeout(500); r.survive['resize back 1440x900'] = await pg.evaluate(CL);
    // keyboard: from the last chip
    await pg.evaluate(() => { const b = [].slice.call(document.querySelectorAll('[data-h3-chips] [data-p]')).pop(); b.focus(); }); r.kb = [['focus last chip', await pg.evaluate(WHO)]];
    await pg.keyboard.press('Tab'); await pg.waitForTimeout(200); r.kb.push(['Tab', await pg.evaluate(WHO)]);
    await pg.screenshot({ path: __dirname + '/shots/' + name + '-1440-focus-countline.png' });
    r.focusClip = await pg.evaluate(() => { const b = document.activeElement.getBoundingClientRect(); return { x: Math.max(0, b.left - 460), y: Math.max(0, b.top - 40), width: 760, height: 130 }; });
    await pg.keyboard.press('Tab'); await pg.waitForTimeout(400); r.kb.push(['Tab', await pg.evaluate(WHO)]);
    await pg.keyboard.press('Shift+Tab'); await pg.waitForTimeout(400); r.kb.push(['Shift+Tab', await pg.evaluate(WHO)]);
    await pg.keyboard.press('Shift+Tab'); await pg.waitForTimeout(200); r.kb.push(['Shift+Tab', await pg.evaluate(WHO)]);
    await pg.keyboard.press('Tab'); await pg.waitForTimeout(200); const y0 = await pg.evaluate(() => Math.round(scrollY));
    await pg.keyboard.press('Enter'); await settle(pg); r.enter = await pg.evaluate(LAND); r.enter.from = y0;
    await pg.keyboard.press('Tab'); r.kb.push(['Tab after Enter', await pg.evaluate(WHO)]);
    await pg.goBack({ waitUntil: 'commit' }).catch(() => { }); await settle(pg); r.back = await pg.evaluate(() => ({ sy: Math.round(scrollY), hash: location.hash })); r.backOk = Math.abs(r.back.sy - y0) <= 2;
    r.errs = x.errs; r.cls = await pg.evaluate(() => window.__cls); await x.c.close(); save(); console.log('1440 done', JSON.stringify(r.kb.map(k => [k[0], k[1] && k[1].text, k[1] && k[1].fv, k[1] && k[1].outline, k[1] && k[1].inView])), JSON.stringify(r.enter), r.backOk); console.log(JSON.stringify(r.survive)); console.log(JSON.stringify(r.contrast)); }
  // ---------- B: 390x844, swipe row ----------
  for (const [key, w, h] of [['390 swipe', 390, 844], ['1280x720 swipe', 1280, 720]]) { const x = await L.open('/', w, { h, html: { '/': V.html(variant) }, init: V.SEEDED }), pg = x.pg, r = res[key] = {};
    r.contrast = await pg.evaluate(CONTRAST);
    await pg.evaluate(() => { const c = [].slice.call(document.querySelectorAll('[data-h3-shelf] .h3-card')).filter(c => !c.hidden && c.getAttribute('aria-hidden') !== 'true').pop(); c.focus(); }); r.kb = [['focus last card', await pg.evaluate(WHO)]];
    for (const k of ['Tab', 'Tab']) { await pg.keyboard.press(k); await pg.waitForTimeout(250); r.kb.push([k, await pg.evaluate(WHO)]); }
    await pg.screenshot({ path: __dirname + '/shots/' + name + '-' + w + '-focus-foot.png' });
    await pg.keyboard.press('Tab'); await pg.waitForTimeout(250); r.kb.push(['Tab', await pg.evaluate(WHO)]);
    await pg.keyboard.press('Shift+Tab'); await pg.waitForTimeout(250); r.kb.push(['Shift+Tab', await pg.evaluate(WHO)]);
    const y0 = await pg.evaluate(() => Math.round(scrollY)); await pg.keyboard.press('Enter'); await settle(pg); r.enter = await pg.evaluate(LAND); r.enter.from = y0;
    await pg.keyboard.press('Tab'); r.kb.push(['Tab after Enter', await pg.evaluate(WHO)]);
    await pg.goBack({ waitUntil: 'commit' }).catch(() => { }); await settle(pg); r.back = await pg.evaluate(() => ({ sy: Math.round(scrollY), hash: location.hash })); r.backOk = Math.abs(r.back.sy - y0) <= 2;
    r.errs = x.errs; r.cls = await pg.evaluate(() => window.__cls); await x.c.close(); save(); console.log(key, 'done', JSON.stringify(r.kb.map(k => [k[0], k[1] && k[1].text, k[1] && k[1].fv, k[1] && k[1].outline, k[1] && k[1].inView])), JSON.stringify(r.enter), r.backOk, JSON.stringify(r.contrast)); }
  // ---------- C: open the page with the hash already in the address (new tab, shared link, reload) ----------
  for (const [w, h] of [[390, 844], [900, 600], [960, 1100], [1280, 720], [1440, 900]]) { const x = await L.open('/', w, { h, html: { '/': V.html(variant) }, init: V.SEEDED, hash: '#tll-shelf' }); await settle(x.pg); res['load with hash ' + w + 'x' + h] = await x.pg.evaluate(LAND); console.log('hash load', w, h, JSON.stringify(res['load with hash ' + w + 'x' + h])); await x.c.close(); save(); }
  await L.shutdown();
})().catch(async e => { console.error('FAIL', e); await L.shutdown(); process.exit(1); });
