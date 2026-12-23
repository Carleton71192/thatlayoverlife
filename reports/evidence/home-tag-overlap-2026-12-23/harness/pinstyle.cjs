const L = require('./lib.cjs'); const fs = require('fs');
const SN = fs.readFileSync('/home/user/thatlayoverlife/reports/evidence/home-tag-overlap-2026-12-23/snippet.html', 'utf8');
(async () => {
  const r = {};
  for (const [label, extra] of [['before', ''], ['after', SN], ['before2', '']]) {
    const x = await L.open({ w: 1440, h: 900, extra, mobile: false }); const pg = x.pg;
    await pg.evaluate(() => document.fonts.ready);
    await pg.evaluate(() => { const s = document.querySelector('[data-h3-shelf]'); window.scrollTo(0, s.getBoundingClientRect().top + scrollY); });
    await pg.waitForTimeout(2500);
    r[label] = await pg.evaluate(() => { const s = document.querySelector('[data-h3-shelf]'); return [...s.querySelectorAll('[data-h3-track] .h3-card:not([hidden]) .h3-card-tag')].map(t => { const c = getComputedStyle(t); const all = { __text: t.textContent, __pinned: s.classList.contains('is-pinned') }; for (const p of c) all[p] = c.getPropertyValue(p); return all; }); });
    await x.c.close();
  }
  await L.shutdown();
  const d = (a, b) => { const o = []; a.forEach((ta, i) => { for (const k of Object.keys(ta)) if (ta[k] !== b[i][k]) o.push(i + ' ' + k + ': ' + ta[k] + ' -> ' + b[i][k]); }); return o; };
  const out = { tags: r.before.length, props: Object.keys(r.before[0]).length - 2, pinned: [r.before[0].__pinned, r.after[0].__pinned], beforeVsAfter: d(r.before, r.after), beforeVsBefore2: d(r.before, r.before2) };
  fs.writeFileSync('out/pinstyle.json', JSON.stringify(out, null, 1)); console.log(JSON.stringify(out, null, 1));
})();
