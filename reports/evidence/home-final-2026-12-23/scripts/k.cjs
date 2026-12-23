// usage: node k.cjs  -> shots/crop-390-row-top-before.jpg, -after.jpg, crop-390-foot-before.jpg, -after.jpg  (390x844, 2x)
// Six of the owner's own stories are shown (the script stops if any byline in the set is not the owner's). Gray blocks stand in for the photos.
const { L, fs, open, VIEWS } = require('./v.cjs'); const PF = require('./pf2.cjs'); const path = require('path');
const OWNER = 'Nancy Carleton';
const SLUGS = 'marathon-on-all-7-continents,colombia-definitely-not-columbia,southern-africa-safari,croatia-te-amo-velho-birthday-week,kuala-lumpur-fomo-is-real,montenegro-budva-switchback-roads'.split(',');
(async () => {
  const tops = {}, foots = {}, meta = {};
  for (const [variant, name] of [['B', 'before'], ['F', 'after']]) {
    const x = await open(variant, Object.assign({ dsf: 2, block: true }, VIEWS['390'])); const pg = x.pg;
    await pg.evaluate(() => document.fonts.ready); await pg.evaluate(PF); await pg.evaluate(() => window.__tc.toShelf()); await pg.waitForTimeout(1100);
    await pg.evaluate((s) => window.__tc.show(s), SLUGS); await pg.waitForTimeout(400);
    await pg.addStyleTag({ content: '*,*::before,*::after{animation:none!important;transition:none!important}' });
    const by = await pg.evaluate(() => [...document.querySelectorAll('[data-h3-track] .h3-card:not([hidden])')].map(c => { const b = c.querySelector('.h3-card-by'); return { slug: c.getAttribute('data-slug'), name: b && b.querySelector('b') ? b.querySelector('b').textContent.trim() : '', by: b ? b.textContent.replace(/\s+/g, ' ').trim() : '' }; }));
    if (by.length !== 6 || by.some(b => b.name !== OWNER)) throw new Error('a card in the set is not the owner\'s: stop, no crop saved');
    await pg.evaluate(() => { window.__tc.toShelf(); document.querySelector('[data-h3-track]').scrollLeft = 0; }); await pg.waitForTimeout(300);
    const cards = await pg.$$('[data-h3-track] .h3-card:not([hidden])'); tops[name] = []; const texts = [];
    for (const c of cards) { await c.scrollIntoViewIfNeeded(); await pg.waitForTimeout(200); const ph = await c.$('.h3-card-ph'); const bb = await c.boundingBox(), pb = await ph.boundingBox();
      const xx = Math.max(0, bb.x - 6); tops[name].push((await pg.screenshot({ type: 'png', clip: { x: xx, y: bb.y - 6, width: Math.min(bb.width + 12, 390 - xx), height: (pb.y - bb.y) + pb.height * 0.5 + 6 } })).toString('base64'));
      texts.push(await c.$eval('.h3-card-tag', e => e.textContent)); }
    // the foot line: track back at the start, foot in the middle of the screen. The clip starts 34px above the foot (bottom edge of the cards) and ends 30px below it.
    await pg.evaluate(() => { document.querySelector('[data-h3-track]').scrollLeft = 0; document.querySelector('.h3-shelf-foot').scrollIntoView({ block: 'center', behavior: 'instant' }); }); await pg.waitForTimeout(500);
    const fb = await pg.evaluate(() => { const r = document.querySelector('.h3-shelf-foot').getBoundingClientRect(); return [r.top, r.height, document.querySelector('.h3-shelf-foot').innerText.replace(/\s+/g, ' ').trim()]; });
    foots[name] = (await pg.screenshot({ type: 'png', clip: { x: 0, y: fb[0] - 34, width: 390, height: (name === 'before' ? fb[1] + 52 : fb[1]) + 64 } })).toString('base64');   // same clip height in both, so the growth shows
    meta[name] = { texts, footH: fb[1], footText: fb[2], errs: x.errs.slice() };
    await x.c.close();
  }
  const br = await L.launch(); const cx = await br.newContext({ viewport: { width: 1100, height: 700 }, deviceScaleFactor: 2 }); const p2 = await cx.newPage();
  const css = '<style>body{margin:0;font:14px/1.4 sans-serif;background:#fff;color:#111}p{margin:0 0 10px}.g{display:grid;grid-template-columns:repeat(3,auto);gap:10px;justify-content:start}img{display:block;zoom:.5}.f img{border:1px solid #999}#w{display:inline-block;padding:14px;background:#fff}</style>';
  for (const name of ['before', 'after']) {
    await p2.setContent(css + `<div id="w"><p>Library row at 390, top of six cards: ${name === 'before' ? 'live today' : 'final block (jump link + tag fix)'}. Gray blocks stand in for the photos.</p><div class="g">${tops[name].map(b => `<img src="data:image/png;base64,${b}">`).join('')}</div></div>`);
    await p2.waitForTimeout(300); await (await p2.$('#w')).screenshot({ path: path.join(L.B, 'shots', 'crop-390-row-top-' + name + '.jpg'), type: 'jpeg', quality: 86 });
    await p2.setContent(css + `<div id="w"><p>Foot line under the library row at 390: ${name === 'before' ? 'live today (1 line, ' + meta.before.footH + 'px)' : 'final block (2 lines, ' + meta.after.footH + 'px)'}.</p><div class="f"><img src="data:image/png;base64,${foots[name]}"></div></div>`);
    await p2.waitForTimeout(300); await (await p2.$('#w')).screenshot({ path: path.join(L.B, 'shots', 'crop-390-foot-' + name + '.jpg'), type: 'jpeg', quality: 86 });
  }
  await cx.close(); await L.shutdown(); fs.writeFileSync(path.join(L.B, 'out', 'k.json'), JSON.stringify(meta, null, 1)); console.log(JSON.stringify(meta));
})().catch(async e => { console.error('FAIL', e.message); await L.shutdown(); process.exit(1); });
