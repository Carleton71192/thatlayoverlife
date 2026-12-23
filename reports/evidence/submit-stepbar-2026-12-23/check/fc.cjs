// forced colors (Windows contrast themes), reduced motion, and a few facts about the live rules
const L = require('./lib.cjs'); const fs = require('fs'), path = require('path');
const EV = path.join(L.REPO, 'reports/evidence/submit-stepbar-2026-12-23');
const BEFORE = fs.readFileSync(path.join(EV, 'before.html'), 'utf8');
const VAR = { before: null, after: [BEFORE, fs.readFileSync(path.join(EV, 'after.html'), 'utf8')] };
(async () => {
  const out = {};
  for (const [variant, w, coarse, mode] of [['before', 1440, false, 'forced'], ['after', 1440, false, 'forced'], ['before', 390, true, 'forced'], ['after', 390, true, 'forced'], ['before', 1440, false, 'reduced'], ['after', 1440, false, 'reduced']]) {
    const x = await L.open({ w, coarse, html: L.pageHtml(VAR[variant]), signedIn: {}, forced: mode === 'forced', reduced: mode === 'reduced' }); const pg = x.pg, k = [variant, w, mode].join('-');
    await pg.evaluate(() => { const b = document.querySelector('.tllst-bar').getBoundingClientRect(); window.scrollTo({ top: b.top + scrollY - 300, behavior: 'instant' }); }); await pg.waitForTimeout(400);
    // go to step 2 by script click so all three states show (fill the required fields first)
    for (const [n, v] of [['country', 'Portugal'], ['name', 'Test story title'], ['excerpt', 'A short test line.'], ['body', 'Test body text.']]) await pg.locator('form[data-tll-form="submit-story"] [name="' + n + '"]').first().fill(v).catch(() => { });
    await pg.evaluate(() => document.querySelectorAll('.tllst-seg')[1].click());
    const samples = await pg.evaluate(() => new Promise(res => { const o = [], t0 = performance.now(); const col = s => { const b = getComputedStyle(s, '::before'); return (b.content !== 'none' && b.content !== 'normal') ? b.backgroundColor : getComputedStyle(s).backgroundColor; }; (function f() { const t = performance.now() - t0; o.push([Math.round(t), col(document.querySelectorAll('.tllst-seg')[1])]); if (t < 450) requestAnimationFrame(f); else res(o); })(); }));
    await pg.waitForTimeout(900);
    await pg.evaluate(() => { const b = document.querySelector('.tllst-bar').getBoundingClientRect(); window.scrollTo({ top: b.top + scrollY - 300, behavior: 'instant' }); }); await pg.waitForTimeout(400);
    const info = await pg.evaluate(() => { const segs = [...document.querySelectorAll('.tllst-seg')]; const fork = document.querySelector('[data-tll-fork]'), bar = document.querySelector('.tllst-bar').getBoundingClientRect();
      return { fc: matchMedia('(forced-colors: active)').matches, rm: matchMedia('(prefers-reduced-motion: reduce)').matches, eb: document.querySelector('.tllst-eb').textContent,
        segs: segs.map(s => { const cs = getComputedStyle(s), b = getComputedStyle(s, '::before'); return { cls: s.className, bg: cs.backgroundColor, border: cs.borderTopWidth + ' ' + cs.borderTopColor, lineBg: b.content !== 'none' && b.content !== 'normal' ? b.backgroundColor : '(none)', tf: cs.transitionTimingFunction, lineTf: b.transitionTimingFunction, lineTr: b.transitionProperty + ' ' + b.transitionDuration, tr: cs.transitionProperty + ' ' + cs.transitionDuration }; }),
        canvas: getComputedStyle(document.body).backgroundColor, fork: fork ? { disp: getComputedStyle(fork).display, bottomToBar: +(bar.top - fork.getBoundingClientRect().bottom).toFixed(1), picks: [...fork.querySelectorAll('[data-tll-fork-pick]')].map(a => a.tagName + ' href=' + a.getAttribute('href') + ' role=' + a.getAttribute('role') + ' h=' + a.getBoundingClientRect().height) } : null }; });
    const c = await pg.evaluate(() => { const b = document.querySelector('.tllst-bar').getBoundingClientRect(); return { x: Math.max(0, Math.round(b.left) - 16), y: Math.round(b.top) - 20, width: Math.round(b.width) + 32, height: Math.round(b.height) + 90 }; }); c.width = Math.min(c.width, w - c.x);
    await pg.screenshot({ path: path.join(L.B, 'shots', 'x-' + k + '.png'), clip: c });
    const mids = samples.filter(s => s[1] !== samples[0][1] && s[1] !== samples[samples.length - 1][1]).length;
    out[k] = { info, fade: { first: samples[0], last: samples[samples.length - 1], inBetween: mids, lastChangeMs: (samples.filter(s => s[1] !== samples[samples.length - 1][1]).pop() || [0])[0] }, errs: x.errs };
    await x.c.close();
  }
  await L.shutdown(); fs.writeFileSync(path.join(L.B, 'out', 'fc.json'), JSON.stringify(out, null, 1)); console.log(JSON.stringify(out, null, 1));
})();
