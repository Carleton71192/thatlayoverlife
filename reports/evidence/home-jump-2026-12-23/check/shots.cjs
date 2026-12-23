// Before/after crops at deviceScaleFactor 2, JPEG. Photos are 1x1 stand-ins (no images are downloaded), so photo areas are blank.
const L = require('./lib.cjs'), V = require('./variants.cjs'), fs = require('fs');
const OUT = process.argv[2] || (__dirname + '/shots/final'); fs.mkdirSync(OUT, { recursive: true });
const DRAFT0 = V.HOME.replace(V.BEFORE, () => fs.readFileSync(__dirname + '/head.after.draft0.html', 'utf8').trim());
const settle = async (pg) => { let last = -1, same = 0; for (let i = 0; i < 80; i++) { const y = await pg.evaluate(() => Math.round(scrollY)); if (y === last) { if (++same >= 6) return y; } else same = 0; last = y; await pg.waitForTimeout(100); } return last; };
const jpg = (pg, f, clip) => pg.screenshot(Object.assign({ path: OUT + '/' + f, type: 'jpeg', quality: 88 }, clip ? { clip } : {}));
const visLink = async (pg) => { const n = await pg.evaluate(() => [].slice.call(document.querySelectorAll('a[href="#tll-shelf"]')).findIndex(a => a.getClientRects().length)); return n < 0 ? null : pg.locator('a[href="#tll-shelf"]').nth(n); };
const toShelf = (pg, where) => pg.evaluate((where) => { const sec = document.querySelector('[data-h3-shelf]'); if (!sec.classList.contains('is-pinned')) { const f = document.querySelector('.h3-shelf-foot').getBoundingClientRect(); scrollTo(0, Math.round(f.top + scrollY - innerHeight + 260)); return; }
  const nh = parseFloat(sec.style.getPropertyValue('--h3-navh')) || 0, top = sec.getBoundingClientRect().top + scrollY, span = sec.offsetHeight - innerHeight; scrollTo(0, Math.round(top - nh + (span + nh) * (where === 'mid' ? .5 : 0))); }, where);
(async () => {
  const log = [];
  // 1. library foot at 390
  for (const v of ['before', 'after-A']) { const x = await L.open('/', 390, { h: 844, dsf: 2, html: { '/': V.html(v) }, init: V.SEEDED }); await toShelf(x.pg); await x.pg.waitForTimeout(500);
    const ft = await x.pg.evaluate(() => document.querySelector('.h3-shelf-foot').getBoundingClientRect().top); await jpg(x.pg, 'foot-390-' + (v === 'before' ? 'before' : 'after') + '.jpg', { x: 0, y: Math.max(0, Math.round(ft - 150)), width: 390, height: 330 }); log.push(v + ' foot top ' + ft); await x.c.close(); }
  // 2. pinned count line at 1440
  for (const v of ['before', 'after-A']) { const x = await L.open('/', 1440, { h: 900, dsf: 2, html: { '/': V.html(v) }, init: V.SEEDED }); await toShelf(x.pg, 'start'); await x.pg.waitForTimeout(500);
    await jpg(x.pg, 'countline-1440-' + (v === 'before' ? 'before' : 'after') + '.jpg', { x: 0, y: 0, width: 1440, height: 300 });
    await jpg(x.pg, 'countline-1440-' + (v === 'before' ? 'before' : 'after') + '-close.jpg', { x: 60, y: 60, width: 760, height: 120 });
    if (v !== 'before') { await x.pg.evaluate(() => { const b = [].slice.call(document.querySelectorAll('[data-h3-chips] [data-p]')).pop(); b.focus(); }); await x.pg.keyboard.press('Tab'); await x.pg.waitForTimeout(300);
      const b = await x.pg.evaluate(() => { const r = document.activeElement.getBoundingClientRect(); return [r.left, r.top, document.activeElement.textContent]; }); log.push('focus 1440 ' + JSON.stringify(b)); await jpg(x.pg, 'focus-countline-1440.jpg', { x: Math.max(0, Math.round(b[0] - 460)), y: Math.max(0, Math.round(b[1] - 50)), width: 760, height: 120 }); }
    await x.c.close(); }
  // 3. the search band right after the jump (final draft), 390 and 1440 (pinned, mid-slide)
  for (const [w, h, where] of [[390, 844, 'foot'], [1440, 900, 'mid']]) { const x = await L.open('/', w, { h, dsf: 2, html: { '/': V.html('after-A') }, init: V.SEEDED }); await toShelf(x.pg, where); await x.pg.waitForTimeout(500);
    await jpg(x.pg, 'jump-' + w + '-1-before-click.jpg'); await (await visLink(x.pg)).click(); await settle(x.pg); await x.pg.waitForTimeout(300); await jpg(x.pg, 'jump-' + w + '-2-search-band.jpg'); await x.c.close(); }
  // 4. the size where the first draft failed: 900x600 (menu bar 146px tall), first draft vs final
  for (const [nm, html] of [['first-draft', DRAFT0], ['final', V.html('after-A')]]) { const x = await L.open('/', 900, { h: 600, dsf: 2, html: { '/': html }, init: V.SEEDED }); await toShelf(x.pg, 'foot'); await x.pg.waitForTimeout(500);
    await (await visLink(x.pg)).click(); await settle(x.pg); await x.pg.waitForTimeout(300); await jpg(x.pg, 'jump-900x600-' + nm + '.jpg'); await x.c.close(); }
  // 5. keyboard ring on the foot link at 390
  { const x = await L.open('/', 390, { h: 844, dsf: 2, html: { '/': V.html('after-A') }, init: V.SEEDED }); await x.pg.evaluate(() => { document.querySelector('.h3-shelf-foot a.h3-shelf-all:not(.tll-jump)').focus(); }); await x.pg.keyboard.press('Tab'); await x.pg.waitForTimeout(400);
    const b = await x.pg.evaluate(() => { const r = document.activeElement.getBoundingClientRect(); return [r.left, r.top, document.activeElement.textContent]; }); log.push('focus 390 ' + JSON.stringify(b)); await jpg(x.pg, 'focus-foot-390.jpg', { x: 0, y: Math.max(0, Math.round(b[1] - 110)), width: 390, height: 230 }); await x.c.close(); }
  await L.shutdown(); console.log(log.join('\n')); console.log(fs.readdirSync(OUT).join(' '));
})().catch(async e => { console.error('FAIL', e); await L.shutdown(); process.exit(1); });
