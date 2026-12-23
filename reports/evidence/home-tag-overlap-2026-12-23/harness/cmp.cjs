// node cmp.cjs <after-variant>  -> out/cmp-<variant>.json + summary. Compares every card of every batch at every view with the before run.
const fs = require('fs'); const va = process.argv[2] || 'after';
const B = JSON.parse(fs.readFileSync('out/measure-before.json', 'utf8')), A = JSON.parse(fs.readFileSync('out/measure-' + va + '.json', 'utf8'));
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const out = { variant: va, views: {} }; let bad = 0;
for (const id of Object.keys(B.views)) {
  const b = B.views[id], a = A.views[id]; const r = { cards: 0, swipeCards: 0, pinnedCards: 0, before: { overlap: [], near: [], cut: [] }, after: { overlap: [], near: [], cut: [] }, tagChanged: [], tagChangedWithoutNeed: [], needButUnchanged: [], otherMoved: [], pinnedStateDiff: 0, shelfOthersDiff: 0, sectionHeightDiff: 0, trackWidthDiff: 0, docHeightDiff: 0, baselineBroken: 0, tagFontDiff: 0, pinnedTagDiff: 0 };
  const noIf = t => t.split(';').filter(e => !/^IFRAME:[\d.]+,[\d.]+,0,0$/.test(e)).join(';'); /* one hidden 0x0 iframe (a blocked consent script's marker) lands at a load-dependent place in the DOM order */
  r.pageOthersSame = noIf(b.pageOthers) === noIf(a.pageOthers); r.pageAllSame = noIf(b.pageAll) === noIf(a.pageAll); r.pageElements = noIf(b.pageAll).split(';').length; r.asLoadedPinned = a.asLoaded.pinned;
  r.asLoaded = a.asLoaded.cards.map((c, i) => ({ text: c.text, gapBefore: b.asLoaded.cards[i].gap, gapAfter: c.gap, linesAfter: c.tag.lines, sameSlug: c.slug === b.asLoaded.cards[i].slug }));
  b.batches.forEach((bb, bi) => {
    const ab = a.batches[bi];
    if (bb.pinned !== ab.pinned) r.pinnedStateDiff++;
    if (bb.shelfOthers !== ab.shelfOthers) r.shelfOthersDiff++;
    if (bb.secH !== ab.secH) r.sectionHeightDiff++; if (bb.trackScrollW !== ab.trackScrollW) r.trackWidthDiff++; if (bb.docH !== ab.docH) r.docHeightDiff++;
    const mb = ab.cards.map(c => c.metaBottom); if (Math.max(...mb) - Math.min(...mb) > 0.02) r.baselineBroken++;
    bb.cards.forEach((cb, ci) => {
      const ca = ab.cards[ci]; r.cards++; if (bb.pinned) r.pinnedCards++; else r.swipeCards++;
      if (cb.slug !== ca.slug || cb.text !== ca.text) throw new Error('order differs ' + id);
      const row = (c) => ({ text: c.text, chars: c.chars, gap: c.gap, tagW: c.tag.w, tagH: c.tag.h, lines: c.tag.lines, row: bb.pinned ? 'pinned' : 'swipe' });
      if (cb.gap < 0) r.before.overlap.push(row(cb)); else if (cb.gap < 4) r.before.near.push(row(cb)); if (cb.tag.cut) r.before.cut.push(row(cb));
      if (ca.gap < 0) r.after.overlap.push(row(ca)); else if (ca.gap < 3.99) r.after.near.push(row(ca)); if (ca.tag.cut) r.after.cut.push(row(ca));
      const tagSame = eq(cb.tag, ca.tag) && eq(cb.rects.tag, ca.rects.tag);
      const tagBoxSame = cb.tag.w === ca.tag.w && cb.tag.h === ca.tag.h && cb.tag.left === ca.tag.left && cb.tag.top === ca.tag.top && eq(cb.rects.tag, ca.rects.tag);
      if (!tagBoxSame) { r.tagChanged.push({ text: ca.text, chars: ca.chars, row: bb.pinned ? 'pinned' : 'swipe', before: [cb.tag.w, cb.tag.h, cb.gap, cb.tag.cut ? 'cut' : ''], after: [ca.tag.w, ca.tag.h, ca.gap, ca.tag.lines + ' lines'] }); if (!(cb.gap < 4)) r.tagChangedWithoutNeed.push(ca.text); }
      else if (cb.gap < 4 && !bb.pinned) r.needButUnchanged.push(ca.text);
      if (cb.tag.fontSize !== ca.tag.fontSize) r.tagFontDiff++;
      if (bb.pinned && !tagSame) r.pinnedTagDiff++;
      const rb = Object.assign({}, cb.rects), ra = Object.assign({}, ca.rects); delete rb.tag; delete ra.tag;
      if (!eq(rb, ra) || cb.others !== ca.others || !eq(cb.stamp, ca.stamp) || cb.phW !== ca.phW || cb.phH !== ca.phH || cb.tilt !== ca.tilt || cb.cardW !== ca.cardW) r.otherMoved.push(ca.text);
    });
  });
  const ok = !r.after.overlap.filter(x => x.row === 'swipe').length && !r.after.cut.filter(x => x.row === 'swipe').length && !r.otherMoved.length && !r.pinnedStateDiff && !r.shelfOthersDiff && !r.sectionHeightDiff && !r.trackWidthDiff && !r.docHeightDiff && !r.baselineBroken && !r.tagFontDiff && r.pageOthersSame && !r.tagChangedWithoutNeed.length && !r.needButUnchanged.length && (va === 'all' || !r.pinnedTagDiff);
  if (!ok) bad++;
  out.views[id] = r;
  const sw = x => x.filter(y => y.row === 'swipe').length, pn = x => x.filter(y => y.row === 'pinned').length;
  console.log(`${ok ? 'OK ' : 'BAD'} ${id.padEnd(9)} cards swipe ${r.swipeCards} pinned ${r.pinnedCards} | before overlap ${sw(r.before.overlap)}s/${pn(r.before.overlap)}p near ${sw(r.before.near)}s/${pn(r.before.near)}p cut ${sw(r.before.cut)}s/${pn(r.before.cut)}p | after overlap ${sw(r.after.overlap)}s/${pn(r.after.overlap)}p near ${sw(r.after.near)}s/${pn(r.after.near)}p cut ${sw(r.after.cut)}s/${pn(r.after.cut)}p | tag boxes changed ${r.tagChanged.length} (without need ${r.tagChangedWithoutNeed.length}, need but unchanged ${r.needButUnchanged.length}) | other moved ${r.otherMoved.length} shelfOthersDiff ${r.shelfOthersDiff} secH ${r.sectionHeightDiff} trackW ${r.trackWidthDiff} docH ${r.docHeightDiff} pinState ${r.pinnedStateDiff} baseline ${r.baselineBroken} font ${r.tagFontDiff} pinnedTagDiff ${r.pinnedTagDiff} | page(as loaded): others same ${r.pageOthersSame}, all same ${r.pageAllSame}`);
}
fs.writeFileSync('out/cmp-' + va + '.json', JSON.stringify(out, null, 1));
console.log(bad ? 'FAIL ' + bad : 'ALL OK');
