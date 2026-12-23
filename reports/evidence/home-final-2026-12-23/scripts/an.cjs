// usage: node an.cjs  -> out/an.json and tables on stdout. Reads out/m-<B|J|F|R>-<view>.json.
const fs = require('fs'), path = require('path'); const O = path.join(__dirname, 'out');
const VIEWS = ['320', '360', '375', '390', '414', '430', '768', '1280x720', '1440x900', '1920x1080'];
const rd = (v, id) => { const f = path.join(O, 'm-' + v + '-' + id + '.json'); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null; };
const eqn = (a, b) => Math.abs(a - b) <= 0.011;
const cut = t => t.cutX || t.cutY || t.textRight > t.contentRight + 0.6;
// compare two box lists. D = how much the foot line grew (0 when it did not).
function cmpBoxes(A, B, D) {
  const r = { n: A.list.length, same: 0, tagSame: 0, tagChanged: [], movedDown: 0, grew: [], unexpected: [], lenDiff: null, keyDiff: 0, classOnly: [] };
  if (A.list.length !== B.list.length) { r.lenDiff = [A.list.length, B.list.length]; return r; }
  for (let i = 0; i < A.list.length; i++) { const a = A.list[i], b = B.list[i];
    // same element, other class at the moment of the reading (the rotating word in the hero swaps "is-out" on a timer): the box is still compared
    const bare = k => k.split('.')[0]; if (a[0] !== b[0]) { if (bare(a[0]) !== bare(b[0])) { r.keyDiff++; r.unexpected.push('key ' + a[0] + ' / ' + b[0]); continue; } r.classOnly.push(a[0] + ' / ' + b[0]); }
    const dx = b[1] - a[1], dy = b[2] - a[2], dw = b[3] - a[3], dh = b[4] - a[4]; const z = x => Math.abs(x) <= 0.011; const isTag = String(a[5]).startsWith('tag:');
    if (z(dx) && z(dy) && z(dw) && z(dh)) { if (isTag) r.tagSame++; else r.same++; continue; }
    if (isTag && z(dy - 0) || isTag) { // a tag: its own box may change; it may also ride down with the page when it sits below the foot (it never does)
      r.tagChanged.push(a[5].slice(4)); continue; }
    if (D && z(dx) && z(dw) && z(dh) && z(dy - D)) { r.movedDown++; continue; }
    if (D && z(dx) && z(dy) && z(dw) && z(dh - D)) { r.grew.push(a[0]); continue; }
    r.unexpected.push(a[0] + ' ' + a.slice(1, 5).join(',') + ' -> ' + b.slice(1, 5).join(',')); }
  r.jump = [A.jump.length, B.jump.length]; r.jumpSame = JSON.stringify(A.jump) === JSON.stringify(B.jump);
  return r;
}
const res = { views: {} }; const T = { a: [], d: [], e: [], f: [], g: [], links: [] };
for (const id of VIEWS) {
  const B = rd('B', id), F = rd('F', id), J = rd('J', id), R = rd('R', id); if (!B || !F) { console.log('missing', id); continue; }
  const V = res.views[id] = { problems: [] }; const P = s => V.problems.push(s);
  for (const [k, m] of [['B', B], ['F', F], ['J', J], ['R', R]]) { if (!m) continue;
    if (!m.info.jbCheck || Math.abs(m.info.tenM - 72) > 0.1) P(k + ': JetBrains Mono not loaded');
    if (m.info.cards !== 57 || m.info.stamps !== 57) P(k + ': cards ' + m.info.cards + ' stamps ' + m.info.stamps);
    if (m.info.dupIds.length) P(k + ': duplicate ids ' + m.info.dupIds.join());
    if (JSON.stringify(m.slugs) !== JSON.stringify(B.slugs)) P(k + ': card order differs from B'); }
  if (B.info.tagStyle || B.info.jumpNodes || !F.info.tagStyle || F.info.jumpNodes !== 2) P('style presence wrong');
  V.info = { B: B.info, F: F.info, J: J && J.info, R: R && R.info };
  // ---- a: tag vs stamp, all sets
  const cnt = () => ({ overlap: 0, near: 0, cut: 0, lines: { 1: 0, 2: 0, '3+': 0 }, maxLines: 0, minGap: 1e9, pinnedSets: 0, sets: 0, cards: 0, ruleMatches: 0 });
  const cb = cnt(), ca = cnt(); const changed = [], cards = []; let outPhoto = 0, typeDiff = 0;
  const e = { baseBad: { B: 0, F: 0 }, metaMultiLine: { B: 0, F: 0 }, tiltDiff: 0, stampDiff: 0, cardDiff: 0, photoDiff: 0, othersDiff: 0, tilts: new Set(), sets: 0, cards: 0, stateDiff: [] };
  B.sets.forEach((sb, si) => { const sf = F.sets[si]; const b = sb.m, a = sf.m; const name = 'set' + (si + 1);
    cb.sets++; ca.sets++; if (b.pinned) cb.pinnedSets++; if (a.pinned) ca.pinnedSets++;
    if (b.pinned !== a.pinned) P(name + ': pinned state differs');
    for (const k of ['secInlineH', 'trackScrollW', 'trackClientW', 'hold', 'shown', 'hint', 'trackTransform', 'docW', 'bodyW', 'innerW']) if (b[k] !== a[k]) e.stateDiff.push(name + ' ' + k + ': ' + b[k] + ' -> ' + a[k]);
    e.sets++;
    for (const [k, mm] of [['B', b], ['F', a]]) { const s = new Set(mm.cards.map(c => c.nat.metaTextBottom)); if (s.size !== 1) { e.baseBad[k]++; P(name + ' ' + k + ': minutes lines not on one baseline: ' + [...s].join(',')); } if (mm.cards.some(c => c.nat.metaLines !== 1)) e.metaMultiLine[k]++; }
    b.cards.forEach((c, i) => { const d = a.cards[i]; if (!d || d.slug !== c.slug) { P(name + ': card order differs'); return; }
      for (const [x, cc] of [[c, cb], [d, ca]]) { cc.cards++; const L = x.tag.lines.length;
        if (x.gap < 0 && x.boxOverlap) cc.overlap++; else if (x.gap < 2) cc.near++;
        if (cut(x.tag)) cc.cut++; cc.lines[L >= 3 ? '3+' : L]++; cc.maxLines = Math.max(cc.maxLines, L); cc.minGap = Math.min(cc.minGap, x.gap); if (x.tag.ruleMatches) cc.ruleMatches++; }
      if (d.tag.outsidePhoto) { outPhoto++; P(name + ': tag leaves the photo: ' + d.text); }
      const tagSame = JSON.stringify([c.tag.x, c.tag.y, c.tag.w, c.tag.h, c.nat.tag, c.tag.lines]) === JSON.stringify([d.tag.x, d.tag.y, d.tag.w, d.tag.h, d.nat.tag, d.tag.lines]);
      if (!tagSame) changed.push({ set: name, slug: c.slug, text: c.text, chars: c.chars, gap: [c.gap, d.gap], box: [[c.tag.w, c.tag.h], [d.tag.w, d.tag.h]], lines: d.tag.lines.map(s => s.trim()), cutBefore: cut(c.tag), pinned: a.pinned });
      if (c.gap >= 2 && !tagSame) P(name + ': a tag that cleared the stamp by 2px changed: ' + c.text + ' gap ' + c.gap);
      if (c.tag.fontSize !== '12px' || d.tag.fontSize !== '12px' || c.tag.letterSpacing !== d.tag.letterSpacing || c.tag.fontFamily !== d.tag.fontFamily || c.tag.color !== d.tag.color || c.tag.bg !== d.tag.bg || c.text !== d.text) { typeDiff++; P(name + ': tag type or text differs: ' + c.text); }
      // ---- e
      e.cards++; e.tilts.add(c.nat.tilt.ph);
      if (JSON.stringify(c.nat.tilt) !== JSON.stringify(d.nat.tilt)) { e.tiltDiff++; P(name + ': tilt differs: ' + c.text); }
      if (JSON.stringify(c.stamp) !== JSON.stringify(d.stamp) || JSON.stringify(c.nat.stamp) !== JSON.stringify(d.nat.stamp)) { e.stampDiff++; P(name + ': stamp differs: ' + c.text); }
      if (JSON.stringify(c.nat.card) !== JSON.stringify(d.nat.card) || c.cardW !== d.cardW) { e.cardDiff++; P(name + ': card box differs: ' + c.text); }
      if (JSON.stringify(c.nat.ph) !== JSON.stringify(d.nat.ph) || JSON.stringify(c.ph) !== JSON.stringify(d.ph)) { e.photoDiff++; P(name + ': photo box differs: ' + c.text); }
      if (c.nat.others !== d.nat.others) { e.othersDiff++; P(name + ': other boxes in the card differ: ' + c.text); }
      cards.push({ set: name, slug: c.slug, text: c.text, chars: c.chars, pinned: a.pinned, gap: [c.gap, d.gap], cut: [cut(c.tag), cut(d.tag)], lines: [c.tag.lines.length, d.tag.lines.length], tagBox: [[c.tag.w, c.tag.h], [d.tag.w, d.tag.h]], after: d.tag.lines.map(s => s.trim()), ruleMatches: d.tag.ruleMatches, computedAfter: [d.tag.whiteSpace, d.tag.maxWidth, d.tag.lineHeight, d.tag.padding] });
    }); });
  e.tilts = [...e.tilts];
  V.a = { before: cb, after: ca, changed: changed.length, changedList: changed, outPhoto, typeDiff }; V.e = e; V.cards = cards;
  T.a.push([id, ca.pinnedSets === ca.sets ? 'pinned' : ca.pinnedSets ? ca.pinnedSets + ' of ' + ca.sets + ' sets pinned' : 'swipe', cb.cards, cb.overlap + ' / ' + cb.near + ' / ' + cb.cut, ca.overlap + ' / ' + ca.near + ' / ' + ca.cut, ca.minGap, changed.length, ca.lines[1] + ' / ' + ca.lines[2] + ' / ' + ca.lines['3+'] + (ca.maxLines > 3 ? ' (most ' + ca.maxLines + ')' : ''), ca.ruleMatches].join(' | '));
  T.e.push([id, e.sets, e.cards, e.baseBad.B + ' / ' + e.baseBad.F, e.metaMultiLine.B + ' / ' + e.metaMultiLine.F, e.tiltDiff, e.stampDiff, e.cardDiff, e.photoDiff, e.othersDiff, e.tilts.length].join(' | '));
  // ---- d: every element box, per state
  const states = m => [['top', m.top.boxes, null], ['asLoaded', m.asLoaded.boxes, m.asLoaded.m]].concat(m.sets.map((s, i) => ['set' + (i + 1), s.boxes, s.m]));
  const pair = (X, Y, label) => { if (!X || !Y) return null; const sx = states(X), sy = states(Y); const out = { n: 0, states: sx.length, same: 0, tagChanged: 0, movedDown: 0, grew: new Set(), unexpected: [], D: new Set(), jumpSame: true, lenDiff: 0, perState: [], classOnly: {} };
    sx.forEach(([name, bx, mx], i) => { const [, by, my] = sy[i]; const D = mx && my && mx.foot && my.foot ? Math.round((my.foot[3] - mx.foot[3]) * 100) / 100 : (out.lastD || 0); if (name === 'top') { const m1 = sx[1][2], m2 = sy[1][2]; out.lastD = m1.foot && m2.foot ? Math.round((m2.foot[3] - m1.foot[3]) * 100) / 100 : 0; }
      const DD = name === 'top' ? out.lastD : D; const c = cmpBoxes(bx, by, DD); out.D.add(DD);
      if (c.lenDiff) { out.lenDiff++; out.unexpected.push(name + ': list length ' + c.lenDiff.join(' vs ')); return; }
      out.n = c.n; out.same += c.same + c.tagSame; out.tagChanged += c.tagChanged.length; out.movedDown += c.movedDown; c.grew.forEach(g => out.grew.add(g)); c.unexpected.forEach(u => out.unexpected.push(name + ': ' + u)); c.classOnly.forEach(k => { out.classOnly[k] = (out.classOnly[k] || 0) + 1; }); if (!c.jumpSame) out.jumpSame = false;
      out.perState.push({ state: name, D: DD, same: c.same + c.tagSame, tagChanged: c.tagChanged.length, movedDown: c.movedDown, grew: c.grew.length, unexpected: c.unexpected.length, jump: c.jump }); });
    out.grew = [...out.grew]; out.D = [...out.D]; delete out.lastD; return out; };
  V.d = { B_vs_F: pair(B, F), J_vs_F: pair(J, F), B_vs_J: pair(B, J), F_vs_R: pair(F, R) };
  for (const k of Object.keys(V.d)) { const x = V.d[k]; if (!x) continue; const s1 = x.perState[1] || {}; const s0 = x.perState[0] || {};
    T.d.push([id, k, x.n, x.states, x.D.join(','), s0.same + ' / ' + s0.tagChanged + ' / ' + s0.movedDown + ' / ' + s0.grew, x.same, x.tagChanged, x.movedDown, x.grew.join(' ') || '-', x.unexpected.length, x.jumpSame].join(' | ')); if (x.unexpected.length) x.unexpected.slice(0, 8).forEach(u => console.log('   UNEXPECTED', id, k, u.slice(0, 300))); }
  // tags changed by the box list must be the tags changed by the card measure
  // ---- links: both nodes, exactly one shown, in every state
  const lk = m => { if (!m) return null; let bad = 0; const where = new Set(); const all = [m.top, m.asLoaded].concat(m.sets); all.forEach((s, i) => { const sh = s.links.filter(l => l.shown); if (s.links.length !== 2 || sh.length !== 1) bad++; else { const pinned = i === 0 ? m.asLoaded.m.pinned : s.m.pinned; where.add((pinned ? 'pinned:' : 'swipe:') + sh[0].where); if ((pinned && sh[0].where !== 'count') || (!pinned && sh[0].where !== 'foot')) bad++; } }); return { states: all.length, bad, where: [...where] }; };
  V.links = { F: lk(F), R: lk(R), J: lk(J) }; T.links.push([id, V.links.F.states, V.links.F.bad, V.links.F.where.join(' ')].join(' | '));
  // ---- f
  const f = {}; for (const [k, m] of [['B', B], ['F', F], ['J', J], ['R', R]]) if (m) f[k] = { errs: m.errs.length, consoleErrors: m.cons.length, nonGet: m.net.nonGet.length, misses: m.net.misses.length, docW: m.asLoaded.m.docW, bodyW: m.asLoaded.m.bodyW, innerW: m.asLoaded.m.innerW, docH: m.asLoaded.m.docH, storiesReads: m.info.storiesReads };
  V.f = f; T.f.push([id, f.B.errs + ' / ' + f.F.errs, f.B.nonGet + ' / ' + f.F.nonGet, f.B.misses + ' / ' + f.F.misses, f.B.innerW, f.B.docW + ' / ' + f.F.docW, f.B.bodyW + ' / ' + f.F.bodyW, f.B.docH + ' / ' + f.F.docH, f.B.consoleErrors + ' / ' + f.F.consoleErrors].join(' | '));
  if (f.B.docW !== f.F.docW || f.B.bodyW !== f.F.bodyW) P('sideways overflow changed');
  // ---- g: order independence, F vs R
  if (R) { const strip = m => JSON.stringify([m.top, m.asLoaded, m.sets]).replace(/"em\.is-out"/g, '"em"'); /* the rotating word's timer class is not a difference */ const same = strip(F) === strip(R); let tagDiff = 0, n = 0; F.sets.forEach((s, i) => s.m.cards.forEach((c, j) => { n++; if (JSON.stringify(c.tag) !== JSON.stringify(R.sets[i].m.cards[j].tag)) tagDiff++; }));
    V.g = { everythingEqual: same, tagsCompared: n, tagDiff, order: { F: F.info.styleOrder.filter(k => /tll-home-(jump|tag)/.test(k)), R: R.info.styleOrder.filter(k => /tll-home-(jump|tag)/.test(k)) }, boxes: V.d.F_vs_R && { unexpected: V.d.F_vs_R.unexpected.length, tagChanged: V.d.F_vs_R.tagChanged, movedDown: V.d.F_vs_R.movedDown, jumpSame: V.d.F_vs_R.jumpSame } };
    T.g.push([id, same, n, tagDiff, V.g.boxes.unexpected + V.g.boxes.tagChanged + V.g.boxes.movedDown, V.g.boxes.jumpSame, V.g.order.R.join(' > ')].join(' | ')); }
}
fs.writeFileSync(path.join(O, 'an.json'), JSON.stringify(res, null, 1));
const pr = (h, rows) => { console.log('\n' + h); rows.forEach(r => console.log(r)); };
pr('a: view | row | cards | before overlap / near / cut | after overlap / near / cut | after min gap | tags changed | after lines 1 / 2 / 3+ | tags the rule matches', T.a);
pr('d: view | pair | elements | states | foot growth | at page top: same / tags changed / moved down / grew | all states: same | tags changed | moved down | grew | unexpected | jump nodes equal', T.d);
pr('e: view | sets | cards | sets with minutes off one baseline B / F | sets with a wrapped minutes line B / F | tilt diffs | stamp diffs | card diffs | photo diffs | other in-card diffs | distinct tilts', T.e);
pr('f: view | page errors B / F | non-GET B / F | cache misses B / F | window | doc width B / F | body width B / F | page height B / F | console errors B / F', T.f);
pr('g: view | measures and boxes all equal F vs R | tags | tag diffs | box diffs | jump nodes equal | order in R', T.g);
pr('links (F): view | states | bad | where the one shown link is', T.links);
for (const id of Object.keys(res.views)) { const V = res.views[id]; if (V.problems.length) { console.log('--', id, 'problems', V.problems.length); V.problems.slice(0, 10).forEach(p => console.log('   ', p.slice(0, 300))); } }
