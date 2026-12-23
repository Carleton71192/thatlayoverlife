// The four head blocks under test. B = live, J = live + jump link, F = head.final.html (jump link + tag fix v2), R = the same parts with the tag style first.
const L = require('./lib.cjs'); const fs = require('fs');
const P = L.REPO + '/src/pages/home/live-2026-12-23/';
const rd = f => fs.readFileSync(f, 'utf8');
const before = rd(P + 'head.before.html'), after = rd(P + 'head.after.html'), final = rd(P + 'head.final.html'), snip = rd(L.REPO + '/reports/evidence/home-tag-overlap-2026-12-23/snippet-v2.html');
if (before.trim() !== L.HEAD) throw new Error('head.before.html is not the live block of the saved page');
if (!after.startsWith(before) || final !== after + snip) throw new Error('head.final.html is not head.after.html + snippet-v2.html');
const jumpPart = after.slice(before.length).trim();
const HEADS = { B: '', J: after.trim(), F: final.trim(), R: L.HEAD + '\n' + snip.trim() + '\n' + jumpPart };
const open = (variant, o) => { if (!(variant in HEADS)) throw new Error('no variant ' + variant); const html = L.homeWith('', HEADS[variant]); if (variant !== 'B' && html.split(HEADS[variant]).length !== 2) throw new Error('head not in page once'); return L.open(Object.assign({ head: HEADS[variant] }, o)); };
const VIEWS = { '320': { w: 320, h: 568 }, '360': { w: 360, h: 740 }, '375': { w: 375, h: 667 }, '390': { w: 390, h: 844 }, '414': { w: 414, h: 896 }, '430': { w: 430, h: 932 }, '768': { w: 768, h: 1024 },
  '900x600': { w: 900, h: 600, mobile: false }, '1024x768': { w: 1024, h: 768, mobile: false }, '1280x720': { w: 1280, h: 720, mobile: false }, '1440x900': { w: 1440, h: 900, mobile: false }, '1920x1080': { w: 1920, h: 1080, mobile: false } };
module.exports = { L, fs, HEADS, open, VIEWS, before, after, final, snip, jumpPart };
