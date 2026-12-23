// Builds the page variants: the saved www home (1 Dec 2026) with the page head block swapped.
const fs = require('fs');
const REPO = '/home/user/thatlayoverlife';
const HOME = fs.readFileSync(__dirname + '/pages/home.html', 'utf8');
const BEFORE = fs.readFileSync(REPO + '/src/pages/home/live-2026-12-23/head.before.html', 'utf8').trim();
const afterPath = process.env.JUMP_AFTER || (REPO + '/src/pages/home/live-2026-12-23/head.after.html');
const AFTER = fs.readFileSync(afterPath, 'utf8').trim();
if (HOME.split(BEFORE).length !== 2) throw new Error('head.before is not in the saved home exactly once');
const DEF = 'Search the library \\u2192';
if (AFTER.split(DEF).length !== 2) throw new Error('label not found once in head.after: ' + AFTER.split(DEF).length);
function html(v) {
  if (v === 'before') return HOME;
  // D is NOT the draft: label A plus a test-only rule that gives "More landing weekly." its own line on phones, so both links share the second line
  const extra = v === 'after-D' ? '\n<style id="test-only-foot-d">@media(max-width:480px){.h3-shelf-foot:has(.tll-jump) .h3-shelf-more{flex-basis:100%}}</style>' : '';
  const label = { A: 'Search the library \\u2192', B: 'Search \\u2192', C: 'Search it \\u2192', D: 'Search the library \\u2192' }[v.replace('after-', '')];
  if (!label) throw new Error('variant ' + v);
  return HOME.replace(BEFORE, () => AFTER.replace(DEF, () => label) + extra);
}
// deterministic Math.random so the library rotation shows the same six cards in every load
const SEEDED = `(() => { let s = 123456789; Math.random = function () { s = (1103515245 * s + 12345) % 2147483648; return s / 2147483648; }; })();`;
module.exports = { html, SEEDED, AFTER, BEFORE, HOME };
