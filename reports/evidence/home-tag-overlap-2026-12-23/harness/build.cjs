const fs = require('fs');
const B = JSON.parse(fs.readFileSync('out/measure-before.json', 'utf8')), A = JSON.parse(fs.readFileSync('out/measure-after.json', 'utf8')), ALL = JSON.parse(fs.readFileSync('out/measure-all.json', 'utf8'));
const C = JSON.parse(fs.readFileSync('out/cmp-after.json', 'utf8')), CA = JSON.parse(fs.readFileSync('out/cmp-all.json', 'utf8'));
const R = JSON.parse(fs.readFileSync('out/rules.json', 'utf8')), P = JSON.parse(fs.readFileSync('out/pinstyle.json', 'utf8'));
const out = {
  what: 'Place tag vs postmark stamp on the home library cards. Every card in the track measured, six at a time, laid out the way the page script lays a set out. Offline render of the saved www home page (1 Dec 2026) with the story list from www /stories as fetched 23 Dec 2026.',
  units: 'CSS px. tag and stamp boxes are [left, top, width, height] inside the photo (before the photo tilt and the stamp rotation). gap = stamp left edge minus tag right edge; under 0 the boxes overlap. discGap = distance from the tag box to the round stamp itself.',
  definitions: { overlap: 'gap < 0', near: '0 <= gap < 4 (reads as touching)', cut: 'text ends in an ellipsis (scrollWidth > clientWidth)', row: 'swipe = sideways scrolling row; pinned = desktop pinned row' },
  cardsInTrack: B.views['390'].info.cards, font: { jetBrainsMonoLoaded: B.views['390'].info.jbLoaded, tenCapitalMs12px: B.views['390'].info.tenM },
  views: {}, option_everywhere: {}, checks: {},
};
const names = c => c.map(x => `${x.text.replace(/^\d\d · /, '')} (${x.chars})`);
for (const id of Object.keys(B.views)) {
  const b = B.views[id], a = A.views[id], c = C.views[id];
  const cards = [];
  b.batches.forEach((bb, bi) => bb.cards.forEach((cb, ci) => { const ca = a.batches[bi].cards[ci]; const t = x => ({ tag: [x.tag.left, x.tag.top, x.tag.w, x.tag.h], gap: x.gap, discGap: x.discGap, lines: x.tag.lines, cut: x.tag.cut });
    cards.push({ set: bi + 1, pos: cb.i, row: bb.pinned ? 'pinned' : 'swipe', slug: cb.slug, text: cb.text, chars: cb.chars, cardWidth: cb.cardW, photo: [cb.phW, cb.phH], stamp: cb.stamp ? [cb.stamp.left, cb.stamp.top, cb.stamp.w, cb.stamp.h] : null, before: t(cb), after: t(ca) }); }));
  const sw = cards.filter(x => x.row === 'swipe'), pn = cards.filter(x => x.row === 'pinned');
  const cnt = (arr, k) => ({ overlap: arr.filter(x => x[k].gap < 0).length, near: arr.filter(x => x[k].gap >= 0 && x[k].gap < 3.99).length, cut: arr.filter(x => x[k].cut).length, minGap: arr.length ? Math.min(...arr.map(x => x[k].gap)) : null });
  const lines = {}; sw.forEach(x => lines[x.after.lines] = (lines[x.after.lines] || 0) + 1);
  out.views[id] = { window: [b.view.w, b.view.h], bonusView: !!b.view.bonus, asLoaded: { row: b.asLoaded.pinned ? 'pinned' : 'swipe', six: c.asLoaded },
    swipe: { cards: sw.length, cardWidth: sw[0] ? sw[0].cardWidth : null, before: cnt(sw, 'before'), after: cnt(sw, 'after'), tagBoxesChanged: c.tagChanged.filter(x => x.row === 'swipe').length, afterLineCounts: lines },
    pinned: { cards: pn.length, cardWidth: pn[0] ? pn[0].cardWidth : null, before: cnt(pn, 'before'), after: cnt(pn, 'after'), tagBoxesChanged: c.tagChanged.filter(x => x.row === 'pinned').length },
    overlapBefore: names(c.before.overlap), nearBefore: names(c.before.near), cutBefore: names(c.before.cut), overlapAfter: names(c.after.overlap), cutAfter: names(c.after.cut),
    nothingElseMoved: { cardsWithAnyOtherBoxMoved: c.otherMoved.length, setsWithShelfElementMoved: c.shelfOthersDiff, sectionHeightDiffs: c.sectionHeightDiff, trackWidthDiffs: c.trackWidthDiff, pageHeightDiffs: c.docHeightDiff, pinnedStateDiffs: c.pinnedStateDiff, minutesLineOffBaselineSets: c.baselineBroken, tagFontSizeDiffs: c.tagFontDiff, tagsChangedWithGap4OrMoreBefore: c.tagChangedWithoutNeed.length, pinnedTagsChanged: c.pinnedTagDiff, wholePageOtherElementsSame: c.pageOthersSame, wholePageAllElementsSame: c.pageAllSame, pageElementsCompared: c.pageElements },
    cards };
  const o = CA.views[id]; out.option_everywhere[id] = { overlapAfter: o.after.overlap.length, cutAfter: o.after.cut.length, tagBoxesChanged: o.tagChanged.length, pinnedTagBoxesChanged: o.tagChanged.filter(x => x.row === 'pinned').length, otherMoved: o.otherMoved.length, minutesLineOffBaselineSets: o.baselineBroken, sectionHeightDiffs: o.sectionHeightDiff };
}
out.checks = { pixels390_defaultSix: R['before-390'].cardPixels.map((x, i) => ({ text: x.text, linesAfter: R['after-390'].cardPixels[i].lines, samePicture: x.sha === R['after-390'].cardPixels[i].sha })),
  pinned1440x900: { windowPictureSameAtRowStart: R['before-1440'].windowAtRowStart === R['after-1440'].windowAtRowStart, windowPictureSameAfter900pxScroll: R['before-1440'].windowAfter900pxScroll === R['after-1440'].windowAfter900pxScroll, computedStyle: { tags: P.tags, propertiesEach: P.props, differencesBeforeVsAfter: P.beforeVsAfter.length, differencesBeforeVsBeforeControl: P.beforeVsBefore2.length, runs: 2 }, noteOneOff: 'In one earlier run the hash of the first tag\'s computed style differed between the before and after loads; a property-by-property comparison (run twice, with a before-vs-before control) found no difference.' },
  harness: { webflowRequests: 0, cacheMisses: 0, pageErrors: 0, imagesFromWebflowHosts: '1x1 PNG (gray block in the crops)', sameOriginAborted: ['/sitemap.xml', '/pets/magnus-waffles'], storiesRead: 'answered inside the page from the saved www /stories of 23 Dec; no request left the page' } };
out.matchedRules = { tag_before_390: R['before-390'].tag.rules.map(r => (r.media ? '@media ' + r.media + ' ' : '') + r.sel + ' {' + r.decl + '}'), tag_after_390_added: R['after-390'].tag.rules.filter(r => /is-pinned/.test(r.sel)).map(r => (r.media ? '@media ' + r.media + ' ' : '') + r.sel + ' {' + r.decl + '}'), stamp_390: R['before-390'].stamp.rules.map(r => (r.media ? '@media ' + r.media + ' ' : '') + r.sel + ' {' + r.decl + '}'), lineHeightChain: R['before-390'].chain };
const cardLines = {}; for (const id of Object.keys(out.views)) { cardLines[id] = out.views[id].cards; out.views[id].cards = '@@CARDS:' + id + '@@'; }
let txt = JSON.stringify(out, null, 1);
for (const id of Object.keys(cardLines)) txt = txt.replace('"@@CARDS:' + id + '@@"', () => '[\n' + cardLines[id].map(c => '    ' + JSON.stringify(c)).join(',\n') + '\n   ]');
JSON.parse(txt);
fs.writeFileSync('/home/user/thatlayoverlife/reports/evidence/home-tag-overlap-2026-12-23/measurements.json', txt);
for (const id of Object.keys(cardLines)) out.views[id].cards = cardLines[id];
// tables for notes
const ids = Object.keys(out.views);
console.log('view | row | cards | before overlap/near/cut | after overlap/near/cut | tags changed | lines after');
for (const id of ids) { const v = out.views[id]; for (const k of ['swipe', 'pinned']) { const s = v[k]; if (!s.cards) continue; console.log(`${id} | ${k} | ${s.cards} (${s.cardWidth}) | ${s.before.overlap}/${s.before.near}/${s.before.cut} min ${s.before.minGap} | ${s.after.overlap}/${s.after.near}/${s.after.cut} min ${s.after.minGap} | ${s.tagBoxesChanged} | ${k === 'swipe' ? JSON.stringify(s.afterLineCounts) : ''}`); } }
console.log(JSON.stringify(out.matchedRules, null, 1));
console.log(JSON.stringify(out.checks, null, 1));
console.log(JSON.stringify(out.option_everywhere));
