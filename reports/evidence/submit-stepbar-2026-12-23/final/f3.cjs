// g. Autosave at run time. Here the document carries the real block (before.html as saved, or after-final.html swapped in), not a style swap.
const { L, fs, CSS, live, read, media } = require('./common.cjs');
const RUNS = [['before-1440f', 'before', { w: 1440 }], ['final-1440f', 'final', { w: 1440 }], ['final-390t', 'final', { w: 390, touch: true }]];
(async () => {
  const out = {};
  for (const [k, v, cfg] of RUNS) { const html = v === 'before' ? live : L.swap(live, read('before.html'), read('after-final.html'));
    const s = await L.open(Object.assign({ path: '/submit', html, ms: 'in' }, cfg)); const pg = s.pg; const R = { media: await media(pg) };
    R.styleIs = await pg.evaluate(([b, f]) => { const t = document.getElementById('tll-form-steps-v2').textContent; return t === f ? 'final css' : t === b ? 'before css' : 'other'; }, [CSS.before, CSS.final]);
    R.bar = await pg.evaluate(() => [...document.querySelectorAll('.tllst-seg')].map(e => { const b = e.getBoundingClientRect(), ps = getComputedStyle(e, '::before'); return [b.width, b.height, getComputedStyle(e).marginTop, ps.content !== 'none' ? ps.height : null]; }));
    R.lineAtLoad = await pg.evaluate(() => document.querySelector('.tllst-save').textContent);
    await pg.evaluate(() => { const el = document.querySelector('form[data-tll-form="submit-story"] [name="name"]'); el.scrollIntoView({ block: 'center' }); el.focus(); }); await pg.keyboard.type('Check words', { delay: 20 });
    await pg.waitForTimeout(1500); const strip = x => (x || '').replace(/T[0-9A-Z]{8}/g, 'TRIPCODE');
    R.local1500 = strip(await pg.evaluate(() => localStorage.getItem('tllStoryDraft'))); R.line1500 = (await pg.evaluate(() => document.querySelector('.tllst-save').textContent)).replace(/\d+:\d+/, 'H:MM');
    await pg.evaluate(() => document.querySelectorAll('.tllst-seg')[0].click());      // a step button press in between must not disturb the timer
    await pg.waitForTimeout(21500);
    R.accountWrites = await pg.evaluate(() => window.__jsonWrites.length); R.write0 = strip(await pg.evaluate(() => (window.__jsonWrites[0] || ''))).replace(/"at":"[^"]+"/g, '"at":"T"');
    R.line = (await pg.evaluate(() => document.querySelector('.tllst-save').textContent)).replace(/\d+:\d+/, 'H:MM'); R.step = await pg.evaluate(() => document.querySelector('.tllst-eb').textContent);
    R.errs = s.errs; R.consoleErrors = s.cons.length; R.consoleKinds = [...new Set(s.cons)]; R.nonGetAttempted = s.reqs.filter(r => r.m !== 'GET').map(r => r.m + ' ' + r.host + r.path); R.requests = s.reqs.length; R.sw = await pg.evaluate(() => document.documentElement.scrollWidth);
    out[k] = R; await s.c.close(); console.log(k, JSON.stringify(R)); }
  out.stats = L.stats; fs.writeFileSync(__dirname + '/out/f3.json', JSON.stringify(out, null, 1)); await L.shutdown();
})().catch(e => { console.error(e); process.exit(1); });
