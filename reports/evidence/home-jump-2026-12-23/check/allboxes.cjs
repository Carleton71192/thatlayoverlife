// Every element of the page, before vs after: layout box (offset chain, so transforms and running animations do not count).
// Allowed: the added link nodes; the foot and its ancestors growing by the foot's own change; everything below moving down by that same amount.
const L = require('./lib.cjs'), V = require('./variants.cjs'), fs = require('fs');
const VPS = (process.argv[2] || '320x568,390x844,768x1024,1280x720,1440x900').split(',').map(s => s.split('x').map(Number));
const G = () => { const fw = document.querySelector('[data-h3-fw]'); if (fw) fw.textContent = 'wedding invitation';
  const out = []; const all = document.body.querySelectorAll('*');
  for (const e of all) { if (e.closest('.tll-jump')) continue; if (!(e instanceof HTMLElement)) continue; let y = 0, x = 0, p = e; while (p) { y += p.offsetTop; x += p.offsetLeft; p = p.offsetParent; }
    const foot = document.querySelector('.h3-shelf-foot'); out.push([e.tagName + (e.id ? '#' + e.id : '') + '.' + String(e.className).slice(0, 30), x, y, e.offsetWidth, e.offsetHeight, e === foot || e.contains(foot) ? 1 : 0, foot.contains(e) ? 1 : 0, getComputedStyle(e).position === 'fixed' ? 1 : 0]); }
  return out; };
(async () => { const rep = {};
  for (const [w, h] of VPS) { const got = {};
    for (const v of ['before', 'after-A']) { const x = await L.open('/', w, { h, html: { '/': V.html(v) }, init: V.SEEDED }); got[v] = await x.pg.evaluate(G); got[v + 'errs'] = x.errs.length; await x.c.close(); }
    const b = got.before, a = got['after-A'], r = { elements: b.length, afterElements: a.length, same: 0, movedDown: 0, grewWithFoot: 0, other: [] };
    const footB = b.find(e => /h3-shelf-foot/.test(e[0])), footA = a.find(e => /h3-shelf-foot/.test(e[0])), d = footA[4] - footB[4]; r.footChange = d;
    for (let i = 0; i < Math.min(a.length, b.length); i++) { const p = b[i], q = a[i]; if (p[0] !== q[0]) { r.other.push('ORDER ' + i + ' ' + p[0] + ' vs ' + q[0]); break; }
      const dx = q[1] - p[1], dy = q[2] - p[2], dw = q[3] - p[3], dh = q[4] - p[4];
      if (!dx && !dy && !dw && !dh) r.same++; else if (!dx && !dw && !dh && dy === d && d) r.movedDown++; else if (p[5] && !dx && !dw && dh === d && (dy === 0)) r.grewWithFoot++; else if (r.other.length < 12) r.other.push(p[0] + ' dx' + dx + ' dy' + dy + ' dw' + dw + ' dh' + dh + (p[6] ? ' (inside foot)' : '') + (p[7] ? ' (fixed)' : '')); else r.otherMore = (r.otherMore || 0) + 1; }
    r.errs = got.beforeerrs + got['after-Aerrs']; rep[w + 'x' + h] = r; console.log(w + 'x' + h, JSON.stringify(r)); fs.writeFileSync(__dirname + '/out/allboxes.json', JSON.stringify(rep, null, 1)); }
  await L.shutdown(); })().catch(async e => { console.error('FAIL', e); await L.shutdown(); process.exit(1); });
