// usage: node g.cjs -> out/g.json. Order independence, live in the page: every computed property of the six shown tags and of the jump link nodes,
// F (jump styles first) against R (tag style first), and J against F for the jump nodes. Also: no element is matched by both styles.
const { L, fs, open, VIEWS, HEADS } = require('./v.cjs'); const PF = require('./pf2.cjs'); const path = require('path');
const PROBE = () => { const all = e => { const c = getComputedStyle(e), o = {}; for (const k of c) o[k] = c.getPropertyValue(k); return o; }; const sec = document.querySelector('[data-h3-shelf]');
  const tags = [...sec.querySelectorAll('.h3-card:not([hidden]) .h3-card-tag')], jump = [...document.querySelectorAll('.tll-jump, .tll-jump a')];
  const tagRule = '.h3-shelf:not(.is-pinned) .h3-card-tag', jumpRules = ['.h3-shelf-head .h3-ey .tll-jump', '.h3-shelf.is-pinned .h3-shelf-head .h3-ey .tll-jump', '.h3-shelf-head .h3-ey .tll-jump a'];
  const every = [...document.querySelectorAll('*')];
  return { pinned: sec.classList.contains('is-pinned'), tags: tags.map(e => ({ text: e.textContent, all: all(e) })), jump: jump.map(e => ({ el: e.tagName + '.' + e.className, all: all(e) })),
    matchTag: every.filter(e => e.matches(tagRule)).length, matchJump: every.filter(e => jumpRules.some(r => e.matches(r))).length, matchBoth: every.filter(e => e.matches(tagRule) && jumpRules.some(r => e.matches(r))).length,
    tagInsideJump: document.querySelectorAll('.tll-jump .h3-card-tag').length, jumpInsideTag: document.querySelectorAll('.h3-card-tag .tll-jump').length, allTags: document.querySelectorAll('.h3-card-tag').length }; };
const diff = (A, B) => { let props = 0, n = 0; const d = []; if (A.length !== B.length) return { lenDiff: [A.length, B.length] }; A.forEach((a, i) => { for (const k of Object.keys(a.all)) { props++; if (a.all[k] !== B[i].all[k]) { n++; if (d.length < 8) d.push((a.text || a.el) + ' ' + k + ': ' + a.all[k] + ' -> ' + B[i].all[k]); } } }); return { nodes: A.length, props, differ: n, sample: d }; };
(async () => { const out = {};
  for (const id of ['390', '1280x720', '1440x900']) { const r = {};
    for (const variant of ['J', 'F', 'R']) { const x = await open(variant, VIEWS[id]); await x.pg.evaluate(() => document.fonts.ready); await x.pg.evaluate(PF); await x.pg.evaluate(() => window.__tc.toShelf()); await x.pg.waitForTimeout(1200); await x.pg.evaluate(() => window.__tc.freeze()); r[variant] = await x.pg.evaluate(PROBE); r[variant].errs = x.errs.slice(); await x.c.close(); }
    out[id] = { pinned: r.F.pinned, tags_F_vs_R: diff(r.F.tags, r.R.tags), jump_F_vs_R: diff(r.F.jump, r.R.jump), jump_J_vs_F: diff(r.J.jump, r.F.jump), tags_J_vs_F: diff(r.J.tags, r.F.tags),
      matched: { byTagRule: r.F.matchTag, byJumpRules: r.F.matchJump, byBoth: r.F.matchBoth, tagInsideJump: r.F.tagInsideJump, jumpInsideTag: r.F.jumpInsideTag, allTags: r.F.allTags }, errs: [r.J.errs.length, r.F.errs.length, r.R.errs.length] };
    console.log('g', id, JSON.stringify(out[id])); }
  // static: the selectors of the two style blocks
  const sel = css => (css.replace(/\/\*[\s\S]*?\*\//g, '').match(/[^{}@]+(?=\{)/g) || []).map(s => s.trim()).filter(Boolean);
  const F = HEADS.F; const pick = id => { const m = new RegExp('<style id="' + id + '">([\\s\\S]*?)</style>').exec(F); return m ? m[1] : ''; };
  out.static = { tagSelectors: sel(pick('tll-home-tag-v1')), jumpSelectors: sel(pick('tll-home-jump-v1')), tagImportant: /!important/.test(pick('tll-home-tag-v1')), jumpImportant: /!important/.test(pick('tll-home-jump-v1')), scriptMentionsTag: /h3-card-tag|tll-home-tag/.test((/<script id="tll-home-jump-js-v1">([\s\S]*?)<\/script>/.exec(F) || [])[1] || '') };
  console.log('static', JSON.stringify(out.static));
  fs.writeFileSync(path.join(L.B, 'out', 'g.json'), JSON.stringify(out, null, 1)); await L.shutdown();
})().catch(async e => { console.error('FAIL', e); await L.shutdown(); process.exit(1); });
