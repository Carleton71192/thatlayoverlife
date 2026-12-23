const d = require('./out/' + (process.argv[2] || 'm2') + '.json').res;
const vps = [...new Set(Object.keys(d).map(k => k.split(' ')[0]))], vars = [...new Set(Object.keys(d).map(k => k.split(' ')[1]))];
const out = [];
for (const vp of vps) {
  const b = d[vp + ' before'].m;
  for (const v of vars) {
    const a = d[vp + ' ' + v], m = a.m, row = { vp, v, pinned: m.pinned, navH: m.navH, navPos: m.navPos.split('/')[0] };
    if (m.foot) { row.footLines = m.foot.flexLines; row.perLine = m.foot.perLine.join('+'); row.footH = m.foot.box.h; row.dFoot = +(m.foot.box.h - (b.foot ? b.foot.box.h : 0)).toFixed(1);
      row.links = m.foot.kids.filter(k => k.tag === 'A').map(k => k.text.replace(' →', '') + ' ' + k.box.w + 'x' + k.box.h + (k.textLines > 1 ? ' WRAPS' : '')).join(' | '); row.min44 = m.foot.kids.filter(k => k.tag === 'A').every(k => k.box.h >= 44); }
    row.eyLines = m.ey.lines; row.eyText = m.ey.text; if (m.jumpEy && m.jumpEy.shown) row.jumpEy = m.jumpEy.box.w + 'x' + m.jumpEy.box.h;
    // section boxes vs before
    const diffs = []; m.secs.forEach((s, i) => { const o = b.secs[i]; if (!o || o.k !== s.k) { diffs.push('ORDER ' + s.k); return; } if (s.top !== o.top || s.h !== o.h || s.w !== o.w) diffs.push(s.k.replace(/^\d+ /, '').slice(0, 34) + ' top' + (s.top - o.top >= 0 ? '+' : '') + (s.top - o.top) + ' h' + (s.h - o.h >= 0 ? '+' : '') + (s.h - o.h)); });
    row.nSecs = m.secs.length; row.secDiffs = diffs; row.dDoc = m.docH - b.docH; row.overflow = m.sw > m.cw || m.bodySw > m.cw; row.cls = m.cls; row.dCls = +(m.cls - b.cls).toFixed(5); row.errs = a.errs.length;
    // pinned view vs before
    if (a.pinView && d[vp + ' before'].pinView) { const pb = d[vp + ' before'].pinView, pa = a.pinView, pd = []; for (const k of ['start', 'mid', 'end']) for (const f of ['sy', 'ey', 'title', 'note', 'track', 'tf', 'pinBox', 'cards']) if (JSON.stringify(pa[k][f]) !== JSON.stringify(pb[k][f])) pd.push(k + '.' + f); row.pinDiffs = pd; row.jumpInPin = pa.start.jump; row.jumpHit = pa.start.jumpHit; row.span = pa.span; }
    for (const f of ['title', 'note', 'head', 'row', 'pin']) if (JSON.stringify(m[f]) !== JSON.stringify(b[f])) (row.shelfDiffs = row.shelfDiffs || []).push(f);
    if (JSON.stringify(m.cards) !== JSON.stringify(b.cards)) (row.shelfDiffs = row.shelfDiffs || []).push('cards');
    out.push(row);
  }
}
for (const r of out) console.log(JSON.stringify(r));
