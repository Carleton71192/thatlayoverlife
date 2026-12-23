// matched CSS rules for the tag and the stamp (CDP), and pixel checks of unchanged things before/after
const L = require('./lib.cjs'); const fs = require('fs'), crypto = require('crypto');
const SN = fs.readFileSync('/home/user/thatlayoverlife/reports/evidence/home-tag-overlap-2026-12-23/snippet.html', 'utf8');
const sha = b => crypto.createHash('sha1').update(b).digest('hex');
async function matched(pg, sel) {
  const cdp = await pg.context().newCDPSession(pg); await cdp.send('DOM.enable'); await cdp.send('CSS.enable');
  const { root } = await cdp.send('DOM.getDocument', { depth: 0 }); const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: sel });
  const m = await cdp.send('CSS.getMatchedStylesForNode', { nodeId });
  const fmt = r => ({ sel: r.rule.selectorList.text.slice(0, 260), media: (r.rule.media || []).map(x => x.text).join(' & '), origin: r.rule.origin, decl: r.rule.style.cssProperties.filter(p => !p.disabled && p.text).map(p => p.name + ':' + p.value + (p.important ? '!important' : '')).join(';').slice(0, 600), sheet: r.rule.styleSheetId });
  const out = { rules: m.matchedCSSRules.map(fmt), inherited: (m.inherited || []).map(i => i.matchedCSSRules.map(fmt).filter(r => /line-height|font-size|letter-spacing|font-family/.test(r.decl))) };
  return out;
}
(async () => {
  const res = {};
  for (const [label, extra] of [['before', ''], ['after', SN]]) {
    let x = await L.open({ w: 390, h: 844, extra }); let pg = x.pg;
    await pg.evaluate(() => document.fonts.ready);
    await pg.evaluate(() => { const s = document.querySelector('[data-h3-shelf]'); window.scrollTo(0, s.getBoundingClientRect().top + scrollY); });
    await pg.waitForTimeout(1200);
    res[label + '-390'] = { tag: await matched(pg, '[data-h3-track] .h3-card:not([hidden]) .h3-card-tag'), stamp: label === 'before' ? await matched(pg, '[data-h3-track] .h3-card:not([hidden]) .tll-mg-card-stamp') : null,
      chain: await pg.evaluate(() => { const o = []; let e = document.querySelector('[data-h3-track] .h3-card:not([hidden]) .h3-card-tag'); while (e && e !== document.documentElement) { const c = getComputedStyle(e); o.push((e.tagName + '.' + String(e.className).slice(0, 30)) + ' fs ' + c.fontSize + ' lh ' + c.lineHeight); e = e.parentElement; } return o; }) };
    // pixel check 390: the default six, cards whose tag is unchanged must be identical pictures (photo area)
    const shots = [];
    const n = await pg.evaluate(() => { const st = document.createElement('style'); st.textContent = '*{scroll-snap-type:none!important}'; document.head.appendChild(st); return [...document.querySelectorAll('[data-h3-track] .h3-card')].filter(c => !c.hidden).length; });
    for (let i = 0; i < n; i++) {
      const r = await pg.evaluate((i) => { const t = document.querySelector('[data-h3-track]'), c = [...t.querySelectorAll('.h3-card')].filter(c => !c.hidden)[i]; t.scrollLeft = c.offsetLeft - t.offsetLeft; const tg = c.querySelector('.h3-card-tag'); return { text: tg.textContent, lines: Math.round((tg.offsetHeight - 12) / 25.6) }; }, i);
      await pg.waitForTimeout(200);
      const b = await pg.evaluate((i) => { const t = document.querySelector('[data-h3-track]'), c = [...t.querySelectorAll('.h3-card')].filter(c => !c.hidden)[i]; const b = c.getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height }; }, i);
      const buf = await pg.screenshot({ clip: { x: Math.max(0, b.x), y: Math.max(0, b.y), width: Math.min(390 - Math.max(0, b.x), b.w), height: Math.min(b.h, 844 - Math.max(0, b.y)) }, type: 'png' });
      shots.push({ text: r.text, lines: r.lines, sha: sha(buf) });
    }
    res[label + '-390'].cardPixels = shots;
    await x.c.close();
    // pixel check 1440x900: the pinned row as loaded, whole window
    x = await L.open({ w: 1440, h: 900, extra, mobile: false }); pg = x.pg;
    await pg.evaluate(() => document.fonts.ready);
    await pg.evaluate(() => { const s = document.querySelector('[data-h3-shelf]'); window.scrollTo(0, s.getBoundingClientRect().top + scrollY); });
    await pg.waitForTimeout(2500);
    const pin = await pg.evaluate(() => { const s = document.querySelector('[data-h3-shelf]'); const t = s.querySelector('[data-h3-track] .h3-card:not([hidden]) .h3-card-tag'); const c = getComputedStyle(t); const all = {}; for (const p of c) all[p] = c.getPropertyValue(p); return { pinned: s.classList.contains('is-pinned'), style: JSON.stringify(all), html: s.querySelector('[data-h3-track]').innerHTML.length }; });
    const b1 = await pg.screenshot({ type: 'png' });
    await pg.evaluate(() => window.scrollBy(0, 900)); await pg.waitForTimeout(800);
    const b2 = await pg.screenshot({ type: 'png' });
    res[label + '-1440'] = { pinned: pin.pinned, tagComputedStyleSha: sha(pin.style), tagComputedProps: Object.keys(JSON.parse(pin.style)).length, windowAtRowStart: sha(b1), windowAfter900pxScroll: sha(b2), errs: x.errs };
    if (label === 'before') fs.writeFileSync('shots/pinned-1440-before.png', b1); else fs.writeFileSync('shots/pinned-1440-after.png', b1);
    res[label + '-1440'].matchedTag = (await matched(pg, '[data-h3-track] .h3-card:not([hidden]) .h3-card-tag')).rules.map(r => r.sel + ' {' + r.decl + '}').filter(s => /max-width|white-space/.test(s));
    await x.c.close();
  }
  await L.shutdown();
  fs.writeFileSync('out/rules.json', JSON.stringify(res, null, 1));
  console.log(JSON.stringify({ chain: res['before-390'].chain, px390: [res['before-390'].cardPixels, res['after-390'].cardPixels], p1440: [res['before-1440'], res['after-1440']] }, null, 1));
})();
