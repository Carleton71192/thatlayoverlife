// b pixel compare, c hit area, d keyboard, e order test, f fallback test. One page load per setup, only the style text is swapped.
// usage: f2.cjs 1440f | 390t     -> out/f2-<cfg>.json, shots/f2-<cfg>-*.png (2x)
const { L, fs, CSS, live, FILL, setCss, assertLive, cur, media, ANC } = require('./common.cjs');
const CFG = { '1440f': { w: 1440, dsf: 2 }, '390t': { w: 390, touch: true, dsf: 2 }, '1024f': { w: 1024, h: 768, dsf: 2 } };
const cn = process.argv[2] || '1440f', cfg = CFG[cn];
const D = `const d = e => !e ? 'null' : e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\\s+/).slice(0, 2).join('.') : '') + (e.getAttribute && e.getAttribute('aria-label') ? '[' + e.getAttribute('aria-label') + ']' : '');
const INT = 'a[href],button,input,select,textarea,label,summary,[tabindex]:not([tabindex="-1"]),[role=button],[role=link],[contenteditable]';`;
const GEO = new Function(D + `const segs = [...document.querySelectorAll('.tllst-seg')]; const bar = document.querySelector('.tllst-bar').getBoundingClientRect(), tr = document.querySelector('.tllst-track').getBoundingClientRect(), eb = document.querySelector('.tllst-eb').getBoundingClientRect();
  return { scrollY, bar: [bar.x, bar.y, bar.width, bar.height], track: [tr.x, tr.y, tr.width, tr.height], eb: [eb.x, eb.y, eb.width, eb.height], segs: segs.map(s => { const b = s.getBoundingClientRect(), cs = getComputedStyle(s), ps = getComputedStyle(s, '::before'); const has = ps.content !== 'none' && ps.content !== 'normal';
    return { cls: s.className, box: [b.x, b.y, b.width, b.height], line: has ? [b.x, b.y + parseFloat(ps.top), b.width, parseFloat(ps.height)] : [b.x, b.y, b.width, b.height], bg: has ? ps.backgroundColor : cs.backgroundColor, tr: has ? ps.transitionProperty + ' ' + ps.transitionDuration : cs.transitionProperty + ' ' + cs.transitionDuration, radius: has ? ps.borderTopLeftRadius : cs.borderTopLeftRadius }; }) };`);
const FOC = new Function(D + `const a = document.activeElement; if (!a || !a.matches('.tllst-seg')) return { active: d(a) }; const cs = getComputedStyle(a), ps = getComputedStyle(a, '::before'); const has = ps.content !== 'none' && ps.content !== 'normal'; const o = s => s.outlineStyle + ' ' + s.outlineWidth + ' ' + s.outlineColor + ' offset ' + s.outlineOffset;
  return { active: a.getAttribute('aria-label'), focusVisible: a.matches(':focus-visible'), button: o(cs), buttonShadow: cs.boxShadow, buttonRadius: cs.borderTopLeftRadius, line: has ? o(ps) : null, lineShadow: has ? ps.boxShadow : null };`);
const GRID = new Function(D + `const tr = document.querySelector('.tllst-track').getBoundingClientRect(); const s0 = document.querySelector('.tllst-seg'); const b = s0.getBoundingClientRect(), ps = getComputedStyle(s0, '::before'); const has = ps.content !== 'none' && ps.content !== 'normal';
  const cy = has ? b.y + parseFloat(ps.top) + parseFloat(ps.height) / 2 : b.y + b.height / 2; const out = [];
  for (let y = -60; y <= 60; y += 1) for (let x = tr.left - 20; x <= tr.right + 20; x += 4) { const e = document.elementFromPoint(x, cy + y); out.push(d(e) + '|' + (e && e.closest(INT) ? 'control' : 'plain')); }
  return { cy, x0: tr.left - 20, x1: tr.right + 20, pts: out };`);
const CONTROLS = new Function(D + `const out = []; for (const e of document.querySelectorAll(INT)) { if (e.classList.contains('tllst-seg')) continue; let b = e.getBoundingClientRect(); if (!(b.width > 0 && b.height > 0) || getComputedStyle(e).visibility === 'hidden') continue;
    e.scrollIntoView({ block: 'center' }); b = e.getBoundingClientRect(); const pts = [[b.x + b.width / 2, b.y + b.height / 2], [b.x + 3, b.y + 3], [b.right - 3, b.y + 3], [b.x + 3, b.bottom - 3], [b.right - 3, b.bottom - 3]];
    out.push(d(e) + ' @' + Math.round(b.y + scrollY) + ': ' + pts.map(p => { const h = document.elementFromPoint(p[0], p[1]); return !h ? 'offscreen' : (h === e || e.contains(h)) ? 'self' : d(h); }).join(',')); }
  return out;`);
(async () => {
  const R = { cfg: cn, shots: {} }; const s = await L.open(Object.assign({ path: '/submit', html: live, ms: 'in' }, cfg)); const pg = s.pg; await assertLive(pg);
  R.media = await media(pg); R.anc = await pg.evaluate(ANC);
  await pg.evaluate(() => { const st = document.createElement('style'); st.id = 'check-noscroll'; st.textContent = '*{scroll-behavior:auto !important}'; document.head.appendChild(st);
    window.__hit = null; addEventListener('click', e => { const t = e.target; window.__hit = t.tagName.toLowerCase() + '.' + (typeof t.className === 'string' ? t.className : '') + (t.getAttribute('aria-label') ? '[' + t.getAttribute('aria-label') + ']' : ''); }, true); });
  const center = async () => { await pg.evaluate(() => document.querySelector('.tllst-bar').scrollIntoView({ block: 'center' })); await pg.waitForTimeout(250); };
  const rest = async () => { await pg.evaluate(() => { if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); }); if (!cfg.touch) await pg.mouse.move(5, 5); };
  const shot = async (name, note) => { await center(); await pg.waitForTimeout(450); const g = await pg.evaluate(GEO); const clip = { x: Math.max(0, g.bar[0] - 12), y: g.bar[1] - 12, width: Math.min(cfg.w - Math.max(0, g.bar[0] - 12), g.bar[2] + 24), height: g.bar[3] + 64 };
    await pg.screenshot({ path: __dirname + '/shots/f2-' + cn + '-' + name + '.png', clip }); R.shots[name] = { clip, geo: g, note: note || '', focus: await pg.evaluate(FOC), step: await cur(pg) }; return g; };
  const firstField = () => pg.evaluate(() => { const f = document.querySelector('form[data-tll-form="submit-story"]'); const el = [...f.querySelectorAll('input,textarea,select')].find(e => e.getBoundingClientRect().height > 0 && e.type !== 'hidden' && !e.closest('.tllst-hide')); el.focus({ preventScroll: true }); return el.name || el.id || el.tagName; });
  const tabTo = async (n) => { await firstField(); const seq = []; for (let i = 0; i < 8; i++) { await pg.keyboard.press('Shift+Tab'); await pg.waitForTimeout(120); const l = await pg.evaluate(() => document.activeElement.getAttribute('aria-label') || document.activeElement.tagName); seq.push(l); if (l === 'Step ' + n) break; } return seq; };
  const act = async (i, dy, how) => { await center(); const g = await pg.evaluate(GEO); const sg = g.segs[i]; const x = sg.line[0] + sg.line[2] / 2, y = sg.line[1] + sg.line[3] / 2 + dy; await pg.evaluate(() => { window.__hit = null; });
    const under = await pg.evaluate(([x, y]) => { const t = document.elementFromPoint(x, y); return t ? t.tagName.toLowerCase() + '.' + (typeof t.className === 'string' ? t.className : '') : 'null'; }, [x, y]); const was = await cur(pg);
    if (cfg.touch) await pg.touchscreen.tap(x, y); else await pg.mouse.click(x, y); await pg.waitForTimeout(900);
    return { part: i + 1, dy, under, clickTarget: await pg.evaluate(() => window.__hit), from: was.slice(0, 6), to: (await cur(pg)).slice(0, 6), focus: await pg.evaluate(FOC) }; };
  const jump = async (i) => { await pg.evaluate((i) => document.querySelectorAll('.tllst-seg')[i].click(), i); await pg.waitForTimeout(900); };
  const fill = () => pg.evaluate('(' + FILL.toString() + ')()');

  // ---- b. step 1 crops, all three styles, no focus, mouse parked
  await center();
  for (const v of ['before', 'final', 'alt', 'before']) { await setCss(pg, v); await rest(); await shot('step1-' + (R.shots['step1-before'] && v === 'before' ? 'before2' : v)); }
  // ---- c. hit area: grid around the bar and every control on the page, before and final, step 1
  R.grid = {}; R.controls = {};
  const probes = async (tag) => { for (const v of ['before', 'final']) { await setCss(pg, v); await rest(); await center(); R.grid[tag + '-' + v] = await pg.evaluate(GRID); R.controls[tag + '-' + v] = await pg.evaluate(CONTROLS); } };
  await probes('step1');
  // real clicks or taps 15 px above and 15 px below the line center
  R.acts = {};
  // empty form first: going forward must still be held by the required fields, the same way as a click on the line today
  await setCss(pg, 'before'); await rest(); R.acts.emptyBefore = [await act(1, 0)]; R.acts.emptyBefore[0].invalidFocused = await pg.evaluate(() => { const a = document.activeElement; return !!(a && a.willValidate && !a.checkValidity()); });
  await setCss(pg, 'final'); await rest(); R.acts.emptyFinal = [await act(1, -15)]; R.acts.emptyFinal[0].invalidFocused = await pg.evaluate(() => { const a = document.activeElement; return !!(a && a.willValidate && !a.checkValidity()); });
  // fill every step (the fill helper walks all three steps and leaves the form on the last one), then back to step 1
  R.fillBad = [await fill()]; await pg.waitForTimeout(200); await jump(0);
  const seq = async (v) => { await setCss(pg, v); await rest(); if (!/Step 1/.test(await cur(pg))) await jump(0); const o = [];
    o.push(await act(1, -15));                               // step 1 -> 2, 15 px above
    if (v === 'final') await shot('final-after-click-part2', 'right after a mouse click or tap on part 2: no ring expected');
    o.push(await act(2, 15)); o.push(await act(0, 15)); o.push(await act(2, -15)); o.push(await act(0, -15)); return o; };
  R.acts.before = await seq('before'); R.acts.final = await seq('final');
  // ---- b. step 2 and step 3 crops, and the probes there
  await jump(1); for (const v of ['before', 'final', 'alt']) { await setCss(pg, v); await rest(); await shot('step2-' + v); } await probes('step2');
  await jump(2); for (const v of ['before', 'final', 'alt']) { await setCss(pg, v); await rest(); await shot('step3-' + v); } await probes('step3');
  await setCss(pg, 'final'); await rest(); await jump(0);
  // ---- d. keyboard, final style
  R.kb = {}; await rest();
  R.kb.backSeq = await tabTo(1); await pg.keyboard.press('Shift+Tab'); await pg.waitForTimeout(120);
  R.kb.beforeBar = await pg.evaluate(() => { const a = document.activeElement; return a.tagName.toLowerCase() + (a.className && typeof a.className === 'string' ? '.' + a.className.trim().split(/\s+/)[0] : ''); });
  R.kb.forward = []; for (let i = 0; i < 4; i++) { await pg.keyboard.press('Tab'); await pg.waitForTimeout(150); R.kb.forward.push(await pg.evaluate(FOC)); }
  R.kb.keys = [];
  const key = async (n, k) => { await tabTo(n); const was = (await cur(pg)).slice(0, 6); await pg.keyboard.press(k); await pg.waitForTimeout(900); R.kb.keys.push({ part: n, key: k, from: was, to: (await cur(pg)).slice(0, 6), focus: await pg.evaluate(FOC) }); };
  await key(2, 'Enter'); await key(3, 'Space'); await key(1, 'Space'); await key(3, 'Enter'); await key(1, 'Enter');
  // ring crops: no focus, then Tab focus on part 2, per style
  for (const v of ['before', 'alt', 'final']) { await setCss(pg, v); await rest(); await shot('rest-' + v); await tabTo(2); await shot('focus2-' + v, 'keyboard focus on part 2'); }
  // ---- e. order test: the site style element moved to the end of body, after the footer block
  R.order = await pg.evaluate(() => { const a = document.getElementById('tll-focus-v1'), b = document.getElementById('tll-form-steps-v2'); window.__fp = a.parentNode; window.__fn = a.nextSibling; const r = { focusIn: a.parentNode.tagName, stepsIn: b.parentNode.tagName, focusBeforeSteps: !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING), count: document.querySelectorAll('#tll-focus-v1').length };
    document.body.appendChild(a); r.movedLastInBody = document.body.lastElementChild === a; r.focusAfterStepsNow = !!(b.compareDocumentPosition(a) & Node.DOCUMENT_POSITION_FOLLOWING); return r; });
  for (const v of ['alt', 'final']) { await setCss(pg, v); await rest(); await tabTo(2); await shot('order-focus2-' + v, 'tll-focus-v1 moved to the end of body; keyboard focus on part 2'); }
  await pg.evaluate(() => { const a = document.getElementById('tll-focus-v1'); window.__fp.insertBefore(a, window.__fn); });
  await setCss(pg, 'final'); await rest(); await tabTo(2); await shot('order-restored-focus2-final', 'tll-focus-v1 back in the head');
  // ---- f. fallback test: the site focus style emptied
  R.fallbackHad = await pg.evaluate(() => { const st = document.getElementById('tll-focus-v1'); window.__ft = st.textContent; st.textContent = ''; return window.__ft.length; });
  for (const v of ['before', 'alt', 'final']) { await setCss(pg, v); await rest(); await shot('nolayer-rest-' + v); await tabTo(2); await shot('nolayer-focus2-' + v, 'tll-focus-v1 emptied; keyboard focus on part 2'); }
  // which rules still match the focused button and set outline or box-shadow (same-origin and inline sheets only)
  await setCss(pg, 'final'); await tabTo(2);
  R.fallbackRules = await pg.evaluate(() => { const a = document.activeElement, out = [], blocked = []; const walk = (rules, owner) => { for (const r of rules) { if (r.cssRules && !r.selectorText) { if (r.media && !matchMedia(r.media.mediaText).matches) continue; walk(r.cssRules, owner); continue; } if (!r.selectorText || !/focus/.test(r.selectorText)) continue; let m = false; try { m = a.matches(r.selectorText); } catch (e) { } if (!m) continue; const st = r.style; const o = ['outline', 'outline-style', 'outline-width', 'outline-color', 'outline-offset', 'box-shadow'].filter(p => st.getPropertyValue(p)).map(p => p + ':' + st.getPropertyValue(p) + (st.getPropertyPriority(p) ? ' !important' : '')); if (o.length) out.push(owner + ' { ' + r.selectorText.slice(0, 160) + ' } ' + o.join('; ')); } };
    for (const sh of document.styleSheets) { const owner = sh.ownerNode ? (sh.ownerNode.id ? '#' + sh.ownerNode.id : sh.ownerNode.tagName.toLowerCase() + (sh.href ? ' ' + sh.href.split('/').pop().slice(0, 40) : '')) : '?'; try { walk(sh.cssRules, owner); } catch (e) { blocked.push(owner); } } return { rules: out, unreadableSheets: blocked }; });
  // extra: every readable focus rule from other style elements switched off as well (only the browser default ring is left, plus anything in unreadable sheets)
  R.extraRemoved = await pg.evaluate(() => { let n = 0; const walk = (owner) => { for (let i = owner.cssRules.length - 1; i >= 0; i--) { const r = owner.cssRules[i]; if (r.cssRules && !r.selectorText) { walk(r); continue; } if (r.selectorText && /:focus/.test(r.selectorText) && /outline|box-shadow/.test(r.cssText)) { owner.deleteRule(i); n++; } } };
    for (const sh of document.styleSheets) { if (sh.ownerNode && sh.ownerNode.id === 'tll-form-steps-v2') continue; try { walk(sh); } catch (e) { } } return n; });
  for (const v of ['before', 'final']) { await setCss(pg, v); await rest(); await tabTo(2); await shot('bare-focus2-' + v, 'all readable focus ring rules removed; keyboard focus on part 2'); }
  R.errs = s.errs; R.cons = s.cons; R.nonGetReqs = s.reqs.filter(r => r.m !== 'GET'); R.stats = L.stats; R.sw = await pg.evaluate(() => document.documentElement.scrollWidth);
  fs.writeFileSync(__dirname + '/out/f2-' + cn + '.json', JSON.stringify(R, null, 1)); console.log(cn, 'done', 'errs', s.errs.length, JSON.stringify(Object.fromEntries(Object.entries(R.acts).map(([k, v]) => [k, v.map(a => 'part ' + a.part + ' ' + (a.dy < 0 ? '' : '+') + a.dy + ' ' + a.from + '->' + a.to + ' [' + a.clickTarget + ']')]))), JSON.stringify(R.kb.keys.map(k => k.key + ' part ' + k.part + ' ' + k.from + '->' + k.to)));
  await s.c.close(); await L.shutdown();
})().catch(e => { console.error(e); process.exit(1); });
