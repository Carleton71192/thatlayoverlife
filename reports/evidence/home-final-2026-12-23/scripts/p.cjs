// usage: node p.cjs [pinned|swipe|all]  -> out/p-pinned.json, out/p-swipe.json, PNGs in shots/px (work folder only)
// Pixel checks. pinned: window screenshots at two scroll positions, 1440x900 and 1920x1080, variants B, J, J2 (control), F, R.
// swipe: per-card photo crops at 390 (J vs F), window screenshots at the row at 390, 768, 1280x720 (J, F, F2 control, R).
const { L, fs, open, VIEWS } = require('./v.cjs'); const PF = require('./pf2.cjs'); const path = require('path'), crypto = require('crypto');
const sha = b => crypto.createHash('sha256').update(b).digest('hex'); const what = process.argv[2] || 'all';
const PX = path.join(L.B, 'shots', 'px'); fs.mkdirSync(PX, { recursive: true });
const NOANIM = '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}';
const TAGS = () => { const s = document.querySelector('[data-h3-shelf]'); return [...s.querySelectorAll('.h3-card:not([hidden]) .h3-card-tag')].map(e => { const c = getComputedStyle(e); const all = {}; for (const k of c) all[k] = c.getPropertyValue(k); const r = e.getBoundingClientRect(); return { text: e.textContent, ruleMatches: e.matches('.h3-shelf:not(.is-pinned) .h3-card-tag'), box: [r.left, r.top, r.width, r.height].map(n => Math.round(n * 100) / 100), all }; }); };
const JUMP = () => [...document.querySelectorAll('.tll-jump')].map(e => { const r = e.getBoundingClientRect(); return { cls: e.className, tag: e.tagName, shown: r.width > 0 && r.height > 0, rect: [r.left, r.top, r.width, r.height].map(n => Math.round(n * 100) / 100), rects: [...e.getClientRects()].map(q => [q.left, q.top, q.width, q.height].map(n => Math.round(n * 100) / 100)) }; });
(async () => {
  if (what === 'all' || what === 'pinned') { const out = {};
    for (const id of ['1440x900', '1920x1080']) { const runs = {};
      for (const variant of ['B', 'J', 'J2', 'F', 'R']) {
        const x = await open(variant.replace('2', ''), VIEWS[id]); const pg = x.pg; await pg.evaluate(() => document.fonts.ready); await pg.evaluate(PF);
        await pg.addStyleTag({ content: NOANIM });
        const top = await pg.evaluate(() => { const s = document.querySelector('[data-h3-shelf]'); return Math.round(s.getBoundingClientRect().top + scrollY); });
        const shots = [];
        for (const dy of [0, 500]) {
          await pg.evaluate((y) => window.scrollTo(0, y), top + dy); await pg.waitForTimeout(450); await pg.evaluate(() => window.__tc.freeze());
          const st = await pg.evaluate(() => { const s = document.querySelector('[data-h3-shelf]'), t = s.querySelector('[data-h3-track]'); return { pinned: s.classList.contains('is-pinned'), tr: t.style.transform, y: Math.round(scrollY) }; });
          const png = await pg.screenshot({ type: 'png' }); fs.writeFileSync(path.join(PX, 'pinned-' + id + '-' + variant + '-' + dy + '.png'), png);
          shots.push(Object.assign({ dy, sha: sha(png), tags: await pg.evaluate(TAGS), jump: await pg.evaluate(JUMP) }, st));
        }
        runs[variant] = { shots, errs: x.errs.slice() }; await x.c.close();
      }
      const eq = (a, b) => runs[a].shots.map((s, i) => s.sha === runs[b].shots[i].sha ? 'same' : 'DIFF');
      const propDiff = (a, b) => { let n = 0, props = 0; const d = []; runs[a].shots.forEach((s, i) => s.tags.forEach((t, j) => { const u = runs[b].shots[i].tags[j]; for (const k of Object.keys(t.all)) { props++; if (t.all[k] !== u.all[k]) { n++; if (d.length < 6) d.push(k + ': ' + t.all[k] + ' -> ' + u.all[k]); } } if (JSON.stringify(t.box) !== JSON.stringify(u.box)) { n++; d.push('box'); } })); return { compared: props, differ: n, sample: d }; };
      out[id] = { pinned: runs.F.shots.map(s => s.pinned), scrollY: runs.F.shots.map(s => s.y), transform: runs.F.shots.map(s => s.tr), sha: Object.fromEntries(Object.keys(runs).map(k => [k, runs[k].shots.map(s => s.sha.slice(0, 16))])),
        F_vs_J: eq('F', 'J'), J_vs_J2: eq('J', 'J2'), F_vs_R: eq('F', 'R'), F_vs_B: eq('F', 'B'), J_vs_B: eq('J', 'B'),
        tagRuleMatches: { F: runs.F.shots.map(s => s.tags.filter(t => t.ruleMatches).length), R: runs.R.shots.map(s => s.tags.filter(t => t.ruleMatches).length) }, tagsSeen: runs.F.shots.map(s => s.tags.length),
        tagProps_F_vs_J: propDiff('F', 'J'), tagProps_F_vs_B: propDiff('F', 'B'), tagProps_F_vs_R: propDiff('F', 'R'), tagProps_J_vs_J2: propDiff('J', 'J2'),
        tagComputed: runs.F.shots[0].tags.map(t => [t.text, t.all['white-space'], t.all['max-width'], t.all['line-height'], t.all['padding-top'], t.all['overflow-wrap']]),
        jump: runs.F.shots.map(s => s.jump), errs: Object.fromEntries(Object.keys(runs).map(k => [k, runs[k].errs])) };
      console.log('pinned', id, JSON.stringify(Object.assign({}, out[id], { jump: undefined, tagComputed: undefined })));
    }
    fs.writeFileSync(path.join(L.B, 'out', 'p-pinned.json'), JSON.stringify(out, null, 1)); }
  if (what === 'all' || what === 'swipe') { const out = {};
    for (const id of ['390', '768', '1280x720']) { const runs = {};
      for (const variant of ['B', 'J', 'F', 'F2', 'R']) {
        const x = await open(variant.replace('2', ''), VIEWS[id]); const pg = x.pg; await pg.evaluate(() => document.fonts.ready); await pg.evaluate(PF);
        await pg.addStyleTag({ content: NOANIM });
        await pg.evaluate(() => { const r = document.querySelector('[data-h3-shelf] .h3-shelf-row') || document.querySelector('[data-h3-track]'); window.scrollTo(0, r.getBoundingClientRect().top + scrollY - 90); document.querySelector('[data-h3-track]').scrollLeft = 0; }); await pg.waitForTimeout(500); await pg.evaluate(() => window.__tc.freeze());
        const png = await pg.screenshot({ type: 'png' }); fs.writeFileSync(path.join(PX, 'swipe-' + id + '-' + variant + '.png'), png);
        const R = { win: sha(png), y: await pg.evaluate(() => Math.round(scrollY)), pinned: await pg.evaluate(() => document.querySelector('[data-h3-shelf]').classList.contains('is-pinned')), cards: [], errs: x.errs.slice() };
        const cards = await pg.$$('[data-h3-track] .h3-card:not([hidden])');
        for (const c of cards) { await c.scrollIntoViewIfNeeded(); await pg.waitForTimeout(200); const ph = await c.$('.h3-card-ph'); const tag = await c.$eval('.h3-card-tag', e => { const r = e.getBoundingClientRect(); return [e.textContent, Math.round(r.width * 100) / 100, Math.round(r.height * 100) / 100]; });
          R.cards.push({ tag, sha: sha(await ph.screenshot({ type: 'png' })) }); }
        runs[variant] = R; await x.c.close();
      }
      const cmp = (a, b) => runs[a].cards.map((c, i) => ({ text: c.tag[0], boxSame: JSON.stringify(c.tag) === JSON.stringify(runs[b].cards[i].tag), pixelsSame: c.sha === runs[b].cards[i].sha }));
      out[id] = { pinned: runs.F.pinned, y: Object.fromEntries(Object.keys(runs).map(k => [k, runs[k].y])), window: { F_vs_J: runs.F.win === runs.J.win, F_vs_F2: runs.F.win === runs.F2.win, F_vs_R: runs.F.win === runs.R.win, J_vs_B: runs.J.win === runs.B.win }, cards_F_vs_J: cmp('F', 'J'), cards_F_vs_R: cmp('F', 'R'), cards_F_vs_F2: cmp('F', 'F2'), cards_F_vs_B: cmp('F', 'B'), errs: Object.fromEntries(Object.keys(runs).map(k => [k, runs[k].errs])) };
      console.log('swipe', id, JSON.stringify(out[id]));
    }
    fs.writeFileSync(path.join(L.B, 'out', 'p-swipe.json'), JSON.stringify(out, null, 1)); }
  console.log(JSON.stringify(L.stats)); await L.shutdown();
})().catch(async e => { console.error('FAIL', e); await L.shutdown(); process.exit(1); });
