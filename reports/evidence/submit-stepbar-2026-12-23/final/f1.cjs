// a. Nothing moves. One page load per setup; only the style text of tll-form-steps-v2 is swapped (before / final / alt / before again).
// Every element under body is boxed at steps 1, 2, 3. The three step buttons are listed apart: with a mouse their own box grows by design.
const { L, fs, CSS, live, FILL, setCss, assertLive, cur, media, ANC, HYBRID } = require('./common.cjs');
const CFG = { '390t': { w: 390, touch: true }, '320t': { w: 320, touch: true }, '768t': { w: 768, touch: true, h: 1024 }, '1440f': { w: 1440 }, '1024f': { w: 1024, h: 768 }, 'hybrid-1280f+touch': { w: 1280, h: 800, args: HYBRID } };
const only = process.argv[2] ? process.argv[2].split(',') : Object.keys(CFG);
const SNAP = () => { const o = [], segs = []; const d = e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
  for (const e of document.querySelectorAll('body *')) { const b = e.getBoundingClientRect(); const box = [d(e), +(b.x + scrollX).toFixed(2), +(b.y + scrollY).toFixed(2), +b.width.toFixed(2), +b.height.toFixed(2)];
    if (e.classList.contains('tllst-seg')) { const ps = getComputedStyle(e, '::before'); const has = ps.content !== 'none' && ps.content !== 'normal'; segs.push({ box: box.slice(1), line: has ? [box[1], +(box[2] + parseFloat(ps.top)).toFixed(2), box[3], parseFloat(ps.height)] : box.slice(1), margin: getComputedStyle(e).marginTop + ' ' + getComputedStyle(e).marginBottom }); o.push(null); continue; }
    o.push(box); }
  const t = document.querySelector('.tllst-track').getBoundingClientRect(); let n = document.querySelector('.tllst-bar').nextElementSibling; while (n && !n.getBoundingClientRect().height) n = n.nextElementSibling;
  return { boxes: o, segs, docH: document.documentElement.scrollHeight, docW: document.documentElement.scrollWidth, bodyH: document.body.getBoundingClientRect().height, track: [+(t.y + scrollY).toFixed(2), t.height], nextTop: n ? +(n.getBoundingClientRect().top + scrollY).toFixed(2) : null, scrollY }; };
const cmp = (A, B) => { let moved = 0, mx = 0, n = 0, vis = 0; const who = []; if (A.boxes.length !== B.boxes.length) return { err: 'element count differs ' + A.boxes.length + ' ' + B.boxes.length };
  for (let i = 0; i < A.boxes.length; i++) { const x = A.boxes[i], y = B.boxes[i]; if (!x || !y) continue; n++; if (x[3] || x[4]) vis++; const dd = Math.max(Math.abs(x[1] - y[1]), Math.abs(x[2] - y[2]), Math.abs(x[3] - y[3]), Math.abs(x[4] - y[4])); if (dd > 0) { moved++; if (who.length < 6) who.push(x[0] + ' ' + x.slice(1) + ' -> ' + y.slice(1)); } if (dd > mx) mx = dd; }
  const segMax = Math.max(...A.segs.map((s, i) => Math.max(...s.box.map((v, k) => Math.abs(v - B.segs[i].box[k]))))), lineMax = Math.max(...A.segs.map((s, i) => Math.max(...s.line.map((v, k) => Math.abs(v - B.segs[i].line[k])))));
  return { n, vis, moved, maxMove: +mx.toFixed(2), who, docH: [A.docH, B.docH], docW: [A.docW, B.docW], bodyH: [A.bodyH, B.bodyH], track: [A.track, B.track], nextTop: [A.nextTop, B.nextTop], segBox: [A.segs[0].box, B.segs[0].box], segLine: [A.segs[0].line, B.segs[0].line], segMargin: [A.segs[0].margin, B.segs[0].margin], segBoxMaxDiff: +segMax.toFixed(2), segLineMaxDiff: +lineMax.toFixed(2) }; };
(async () => {
  const of = __dirname + '/out/f1.json'; const out = fs.existsSync(of) ? JSON.parse(fs.readFileSync(of, 'utf8')) : {};
  for (const cn of only) { if (out[cn] && out[cn].done) continue; const cfg = CFG[cn]; await L.shutdown(); L.setArgs(cfg.args || []);
    const s = await L.open(Object.assign({ path: '/submit', html: live, ms: 'in' }, cfg)); const pg = s.pg; const R = { media: await media(pg), anc: await pg.evaluate(ANC) }; await assertLive(pg);
    for (const step of [1, 2, 3]) {
      if (step > 1) { await pg.evaluate('(' + FILL.toString() + ')()'); await pg.evaluate((i) => document.querySelectorAll('.tllst-seg')[i].click(), step - 1); await pg.waitForTimeout(900); }
      const now = await cur(pg); const snaps = {};
      for (const [k, v] of [['before', 'before'], ['final', 'final'], ['alt', 'alt'], ['before2', 'before']]) { await setCss(pg, v); await pg.waitForTimeout(200); snaps[k] = await pg.evaluate(SNAP); }
      const r = R['step' + step] = { now, noise: cmp(snaps.before, snaps.before2), final: cmp(snaps.before, snaps.final), finalVsAlt: cmp(snaps.alt, snaps.final) };
      console.log(cn, now.slice(0, 6), 'n', r.final.n, 'vis', r.final.vis, 'noise', r.noise.moved, '| final moved', r.final.moved, 'max', r.final.maxMove, 'docH', r.final.docH.join('/'), 'track', JSON.stringify(r.final.track), 'segBox', JSON.stringify(r.final.segBox), 'line', JSON.stringify(r.final.segLine), 'lineDiff', r.final.segLineMaxDiff, '| vsAlt moved', r.finalVsAlt.moved, 'segDiff', r.finalVsAlt.segBoxMaxDiff, r.final.who.slice(0, 2).join(' ; '));
    }
    R.errs = s.errs; R.done = true; out[cn] = R; await s.c.close(); fs.writeFileSync(of, JSON.stringify(out, null, 1)); }
  out.stats = L.stats; fs.writeFileSync(of, JSON.stringify(out, null, 1)); console.log(JSON.stringify(L.stats)); await L.shutdown();
})().catch(e => { console.error(e); process.exit(1); });
