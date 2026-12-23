// usage: node m.cjs <B|J|F|R> [view ids, comma separated]   -> out/m-<variant>-<view>.json (one file per view, resumable)
// Every library card, six at a time (sets cut from the order the page itself gives on load), laid out by the page's own render().
// Per state: card and tag measures, and the box of every element on the page.
const { L, fs, open, VIEWS } = require('./v.cjs'); const PF = require('./pf2.cjs'); const path = require('path');
const variant = process.argv[2]; const ids = process.argv[3] ? process.argv[3].split(',') : ['320', '360', '375', '390', '414', '430', '768', '1280x720', '1440x900', '1920x1080'];
const snap = s => JSON.parse(JSON.stringify(s));
(async () => {
  for (const id of ids) {
    const outF = path.join(L.B, 'out', 'm-' + variant + '-' + id + '.json');
    if (fs.existsSync(outF) && !process.env.FORCE) { console.error('skip', outF); continue; }
    const s0 = snap(L.stats);
    const x = await open(variant, VIEWS[id]); const pg = x.pg;
    await pg.evaluate(() => document.fonts.ready);
    await pg.evaluate(PF);
    const info = await pg.evaluate(() => window.__tc.info());
    const top = { boxes: await pg.evaluate(() => window.__tc.boxes()), links: await pg.evaluate(() => window.__tc.links()) };      // as loaded, at the top of the page
    await pg.evaluate(() => window.__tc.toShelf()); await pg.waitForTimeout(1200);
    const asLoaded = { m: await pg.evaluate(() => window.__tc.measure()), boxes: await pg.evaluate(() => window.__tc.boxes()), links: await pg.evaluate(() => window.__tc.links()) };
    const slugs = await pg.evaluate(() => window.__tc.slugs());
    const sets = [];
    for (let b = 0; b < slugs.length; b += 6) {
      await pg.evaluate((s) => window.__tc.show(s), slugs.slice(b, b + 6));
      await pg.waitForTimeout(350);
      await pg.evaluate(() => window.__tc.toShelf()); await pg.waitForTimeout(150);
      sets.push({ m: await pg.evaluate(() => window.__tc.measure()), boxes: await pg.evaluate(() => window.__tc.boxes()), links: await pg.evaluate(() => window.__tc.links()) });
    }
    const s1 = snap(L.stats);
    const net = { loads: s1.loads - s0.loads, nonGet: Object.keys(s1.nonGet).filter(k => s1.nonGet[k] !== (s0.nonGet[k] || 0)), misses: Object.keys(s1.misses).filter(k => s1.misses[k] !== (s0.misses[k] || 0)), wfCacheHit: s1.wfCacheHit - s0.wfCacheHit, wfImgStub: s1.wfImgStub - s0.wfImgStub, net: s1.net - s0.net, git: s1.git - s0.git };
    fs.writeFileSync(outF, JSON.stringify({ variant, view: Object.assign({ id }, VIEWS[id]), when: new Date().toISOString(), info, errs: x.errs, cons: x.cons.slice(0, 20), net, slugs, top, asLoaded, sets }));
    console.error(variant, id, 'cards', info.cards, 'stamps', info.stamps, 'jb', info.jbCheck, info.tenM, 'tag style', info.tagStyle, 'jump', info.jumpNodes, 'pinned', asLoaded.m.pinned, 'errs', x.errs.length, 'sets', sets.length, 'boxes', top.boxes.n, 'nonGet', net.nonGet.length, 'misses', net.misses.length);
    await x.c.close();
  }
  await L.shutdown();
  console.log(JSON.stringify(L.stats));
})().catch(async e => { console.error('FAIL', e); await L.shutdown(); process.exit(1); });
