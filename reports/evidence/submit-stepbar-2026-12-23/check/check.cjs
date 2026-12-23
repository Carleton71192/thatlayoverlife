/* stepbar check (23 Dec 2026): /submit signed in (stub), saved www page, footer block = before | after | alt.
   Usage: run.sh check.cjs [config ...]   config = <variant>-<width>-<coarse|fine>[-lite]; no args = the full set. Results: out/<config>.json, resumable. */
const L = require('./lib.cjs'); const fs = require('fs'), path = require('path');
const EV = path.join(L.REPO, 'reports/evidence/submit-stepbar-2026-12-23');
const BEFORE = fs.readFileSync(path.join(EV, 'before.html'), 'utf8');
const VAR = { before: null, after: [BEFORE, fs.readFileSync(path.join(EV, 'after.html'), 'utf8')], alt: [BEFORE, fs.readFileSync(path.join(L.B, 'alt.html'), 'utf8')] };
if (L.pageHtml(null).split(BEFORE).length - 1 !== 1) throw new Error('before.html is not in the saved page exactly once');
const sleep = ms => new Promise(r => setTimeout(r, ms));

function SIG() { // every visible element, document coordinates
  const one = n => { let s = n.tagName.toLowerCase(); if (n.id && !/^w-node|^\d/.test(n.id)) s += '#' + n.id; const c = typeof n.className === 'string' ? n.className.trim().split(/\s+/).filter(Boolean).filter(x => !/^(on|done|w--|tll-rv|is-|in$)/.test(x)).slice(0, 2) : []; return c.length ? s + '.' + c.join('.') : s; };
  const seen = {}, out = {};
  for (const e of document.body.querySelectorAll('*')) {
    if (/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|LINK|META|BR|PATH|G|DEFS|USE)$/i.test(e.tagName)) continue;
    const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) continue;
    const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || +cs.opacity === 0) continue;
    let k = one(e); const p = e.parentElement, g = p && p.parentElement; k = (g ? one(g) + '>' : '') + (p ? one(p) + '>' : '') + k; seen[k] = (seen[k] || 0) + 1; k += '#' + seen[k];
    out[k] = [+(r.left + scrollX).toFixed(2), +(r.top + scrollY).toFixed(2), +r.width.toFixed(2), +r.height.toFixed(2), e.closest('form[data-tll-form="submit-story"]') ? 1 : 0];
  }
  return out;
}
function BAR() {
  const r = e => { const b = e.getBoundingClientRect(); return [b.left + scrollX, b.top + scrollY, b.width, b.height].map(v => +v.toFixed(2)); };
  const bar = document.querySelector('.tllst-bar'), eb = bar.querySelector('.tllst-eb'), tr = bar.querySelector('.tllst-track');
  const next = bar.nextElementSibling; let after = bar.nextElementSibling; while (after && after.getBoundingClientRect().height < 1) after = after.nextElementSibling;
  return { eb: eb.textContent, ebRect: r(eb), track: r(tr), barRect: r(bar), below: after ? [(after.tagName + '.' + after.className).slice(0, 40), r(after)] : null,
    segs: [...bar.querySelectorAll('.tllst-seg')].map(s => { const cs = getComputedStyle(s), b = getComputedStyle(s, '::before'), box = r(s); const pseudo = b.content !== 'none' && b.content !== 'normal';
      const line = pseudo ? [box[0] + parseFloat(b.left), box[1] + parseFloat(b.top), parseFloat(b.width), parseFloat(b.height)].map(v => +v.toFixed(2)) : box;
      return { cls: s.className, box, margin: cs.marginTop + ' ' + cs.marginBottom, minH: cs.minHeight, bg: cs.backgroundColor, line, lineBg: pseudo ? b.backgroundColor : cs.backgroundColor, lineRadius: pseudo ? b.borderRadius : cs.borderRadius,
        transition: pseudo ? b.transitionProperty + ' ' + b.transitionDuration : cs.transitionProperty + ' ' + cs.transitionDuration }; }) };
}
function HIT() { // elementFromPoint probes over a band 30 px above the line's center to 30 px below; viewport must show the bar
  const INT = 'a[href],button,input,select,textarea,label,summary,[role=button],[role=link],[tabindex]:not([tabindex="-1"]),[contenteditable=""],[contenteditable="true"]';
  const d = e => e ? (e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '')) : 'none';
  const segs = [...document.querySelectorAll('.tllst-seg')], out = { segs: [], under: {}, near: [], nearest: {} };
  let band = null;
  segs.forEach((s, i) => { const b = s.getBoundingClientRect(), ps = getComputedStyle(s, '::before'); const pseudo = ps.content !== 'none' && ps.content !== 'normal';
    const cy = pseudo ? b.top + parseFloat(ps.top) + parseFloat(ps.height) / 2 : b.top + b.height / 2; const rows = {};
    for (const [nm, x] of [['l', b.left + 2], ['c', b.left + b.width / 2], ['r', b.right - 2]]) { let lo = null, hi = null; const others = {};
      for (let dy = -30; dy <= 30; dy += 0.5) { const y = cy + dy; const top = document.elementFromPoint(x, y);
        if (top === s) { if (lo === null) lo = dy; hi = dy;
          for (const u of document.elementsFromPoint(x, y)) { if (u === s || u.contains(s)) continue; const k = d(u); const hitInt = u.closest(INT); out.under[k] = out.under[k] || { n: 0, interactive: hitInt ? d(hitInt) : '' }; out.under[k].n++; }
        } else { const k = d(top); others[k] = (others[k] || 0) + 1; } }
      rows[nm] = { hitFrom: lo, hitTo: hi, px: lo === null ? 0 : hi - lo + 0.5, others }; }
    out.segs.push({ i: i + 1, cy: +cy.toFixed(2), box: [b.left, b.top, b.width, b.height].map(v => +v.toFixed(2)), rows });
    const bb = { l: b.left, r: b.right, t: Math.min(b.top, cy - 22), b: Math.max(b.bottom, cy + 22) }; band = band ? { l: Math.min(band.l, bb.l), r: Math.max(band.r, bb.r), t: Math.min(band.t, bb.t), b: Math.max(band.b, bb.b) } : bb; });
  out.band = [band.l, band.t, band.r - band.l, band.b - band.t].map(v => +v.toFixed(2));
  for (const e of document.querySelectorAll(INT)) { if (segs.includes(e)) continue; const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) continue; const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none') continue;
    const gapY = r.bottom <= band.t ? band.t - r.bottom : r.top >= band.b ? r.top - band.b : 0, gapX = r.right <= band.l ? band.l - r.right : r.left >= band.r ? r.left - band.r : 0;
    const side = r.bottom <= band.t ? 'above' : r.top >= band.b ? 'below' : 'overlap', lab = d(e) + (e.name ? '[name=' + e.name + ']' : '');
    if (gapX === 0 && side !== 'overlap' && (!out.nearest[side] || gapY < out.nearest[side].gapPx)) out.nearest[side] = { el: lab, gapPx: +gapY.toFixed(2) };
    if (gapY < 60 && gapX === 0) out.near.push({ el: lab, gapPx: +gapY.toFixed(2), overlaps: gapY === 0, side }); }
  const eb = document.querySelector('.tllst-eb'); const rg = document.createRange(); rg.selectNodeContents(eb); const g = rg.getBoundingClientRect();
  out.eyebrowText = { top: +g.top.toFixed(2), bottom: +g.bottom.toFixed(2), right: +g.right.toFixed(2), overlapWithBandPx: +Math.max(0, g.bottom - band.t).toFixed(2) };
  return out;
}
const step = pg => pg.evaluate(() => document.querySelector('.tllst-eb').textContent);
async function scrollBar(pg, at) { await pg.evaluate((at) => { const b = document.querySelector('.tllst-bar').getBoundingClientRect(); window.scrollTo({ top: b.top + scrollY - at, behavior: 'instant' }); }, at == null ? 300 : at); await sleep(350); }
async function crop(pg, file, type) { await scrollBar(pg, 300); const c = await pg.evaluate(() => { const b = document.querySelector('.tllst-bar').getBoundingClientRect(); return { x: Math.max(0, Math.round(b.left) - 16), y: Math.round(b.top) - 20, width: Math.round(b.width) + 32, height: Math.round(b.height) + 90 }; });
  c.width = Math.min(c.width, pg.viewportSize().width - c.x);
  await pg.screenshot(Object.assign({ path: file, clip: c }, type === 'jpeg' ? { type: 'jpeg', quality: 88 } : { type: 'png' })); return c; }
async function fade(pg) { // sample the line colors for 500 ms
  return pg.evaluate(() => new Promise(res => { const out = [], t0 = performance.now(); const col = s => { const b = getComputedStyle(s, '::before'); return (b.content !== 'none' && b.content !== 'normal') ? b.backgroundColor : getComputedStyle(s).backgroundColor; };
    (function f() { const t = performance.now() - t0; out.push([Math.round(t)].concat([...document.querySelectorAll('.tllst-seg')].map(col))); if (t < 520) requestAnimationFrame(f); else res(out); })(); }));
}
async function act(pg, coarse, x, y) { if (coarse) await pg.touchscreen.tap(x, y); else await pg.mouse.click(x, y); }
async function segPoint(pg, i, dy) { return pg.evaluate(([i, dy]) => { const s = document.querySelectorAll('.tllst-seg')[i - 1], b = s.getBoundingClientRect(), ps = getComputedStyle(s, '::before'); const pseudo = ps.content !== 'none' && ps.content !== 'normal';
  const cy = pseudo ? b.top + parseFloat(ps.top) + parseFloat(ps.height) / 2 : b.top + b.height / 2; return [b.left + b.width / 2, cy + dy]; }, [i, dy]); }

async function run(cfg) {
  const [variant, ws, ptr, lite] = cfg.split('-'); const w = +ws, coarse = ptr === 'coarse';
  const R = { cfg, variant, w, coarse, started: new Date().toISOString() };
  const x = await L.open({ w, coarse, html: L.pageHtml(VAR[variant]), signedIn: {} }); const pg = x.pg;
  R.mq = await pg.evaluate(() => ({ coarse: matchMedia('(pointer:coarse)').matches, dpr: devicePixelRatio, vw: innerWidth }));
  R.sig1 = await pg.evaluate(SIG); R.bar1 = await pg.evaluate(BAR);
  R.overflow1 = await pg.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth, document.body.scrollWidth]);
  await scrollBar(pg); R.hit1 = await pg.evaluate(HIT);
  R.crop1 = await crop(pg, path.join(L.B, 'shots', cfg + '-step1.png'));
  if (variant !== 'alt' && !lite) await crop(pg, path.join(EV, 'shots', 'bar-' + w + '-' + variant + '-step1.jpg'), 'jpeg');
  // fill step 1 (made-up text), then the 1 s local save
  for (const [n, v] of [['country', 'Portugal'], ['name', 'Test story title'], ['excerpt', 'A short test line.'], ['body', 'Test body text for the step bar check.']]) { const el = pg.locator('form[data-tll-form="submit-story"] [name="' + n + '"]').first(); await el.fill(v).catch(e => { R.fillErr = (R.fillErr || '') + n + ' ' + e.message.slice(0, 80) + '; '; }); }
  const tFill = Date.now(); await sleep(1300);
  R.local = await pg.evaluate(() => { try { const o = JSON.parse(localStorage.getItem('tllStoryDraft') || 'null'); return o ? Object.keys(o).sort().join(',') : null; } catch (e) { return 'err'; } });
  R.sig1filled = await pg.evaluate(SIG);
  // pointer: 15 px above the line's center, then (if the step did not move) the center
  await scrollBar(pg); let p = await segPoint(pg, 2, -15); await act(pg, coarse, p[0], p[1]); const f1 = await fade(pg); R.click15above = { moved: /Step 2/.test(await step(pg)), eb: await step(pg) };
  if (!R.click15above.moved) { await scrollBar(pg); p = await segPoint(pg, 2, 0); await act(pg, coarse, p[0], p[1]); R.fadeTo2 = await fade(pg); R.clickCenter = { moved: /Step 2/.test(await step(pg)), eb: await step(pg) }; } else R.fadeTo2 = f1;
  await sleep(900); R.scrollAfterGo = await pg.evaluate(() => { const b = document.querySelector('.tllst-bar').getBoundingClientRect(); return { barTop: +b.top.toFixed(1), topEl: (() => { const s = document.querySelectorAll('.tllst-seg')[1].getBoundingClientRect(); const e = document.elementFromPoint(s.left + s.width / 2, s.top + s.height / 2); return e ? e.tagName + '.' + String(e.className).slice(0, 30) : 'none'; })() }; });
  R.bar2 = await pg.evaluate(BAR); R.sig2 = await pg.evaluate(SIG); R.hit2natural = await pg.evaluate(HIT); await scrollBar(pg); R.hit2 = await pg.evaluate(HIT);
  if (variant !== 'alt' && !lite) await crop(pg, path.join(EV, 'shots', 'bar-' + w + '-' + variant + '-step2.jpg'), 'jpeg');
  await crop(pg, path.join(L.B, 'shots', cfg + '-step2.png'));
  // step 2 required field, then the keyboard: Tab to segment 3, ring, Enter
  await pg.evaluate(() => { const s = document.querySelector('form[data-tll-form="submit-story"] select[name="region"]'); if (s) { s.selectedIndex = Math.min(1, s.options.length - 1); s.dispatchEvent(new Event('input', { bubbles: true })); s.dispatchEvent(new Event('change', { bubbles: true })); } });
  await pg.evaluate(() => { const a = document.querySelectorAll('[data-tll-fork-pick]'); a[a.length - 1].focus(); });
  const order = []; for (let i = 0; i < 3; i++) { await pg.keyboard.press('Tab'); order.push(await pg.evaluate(() => { const e = document.activeElement; return e.classList.contains('tllst-seg') ? 'seg' + ([...document.querySelectorAll('.tllst-seg')].indexOf(e) + 1) : e.tagName; })); }
  await sleep(250);
  R.focus = await pg.evaluate(() => { const e = document.activeElement, cs = getComputedStyle(e), b = getComputedStyle(e, '::before'); const pseudo = b.content !== 'none' && b.content !== 'normal';
    return { fv: e.matches(':focus-visible'), button: [cs.outlineStyle, cs.outlineWidth, cs.outlineColor, cs.outlineOffset, cs.boxShadow, cs.borderRadius].join(' | '), line: pseudo ? [b.outlineStyle, b.outlineWidth, b.outlineColor, b.outlineOffset, b.borderRadius].join(' | ') : '(no pseudo)' }; });
  R.focus.order = order;
  await crop(pg, path.join(L.B, 'shots', cfg + '-focus.png'));
  if (variant !== 'alt' && !lite) await crop(pg, path.join(EV, 'shots', 'bar-' + w + '-' + variant + '-focus.jpg'), 'jpeg');
  await pg.keyboard.press('Enter'); await sleep(900); R.enterOn3 = { moved: /Step 3/.test(await step(pg)), eb: await step(pg) };
  R.bar3 = await pg.evaluate(BAR); R.sig3 = await pg.evaluate(SIG); await scrollBar(pg); R.hit3 = await pg.evaluate(HIT);
  await crop(pg, path.join(L.B, 'shots', cfg + '-step3.png'));
  if (variant !== 'alt' && !lite) await crop(pg, path.join(EV, 'shots', 'bar-' + w + '-' + variant + '-step3.jpg'), 'jpeg');
  // back to 1 with Space on segment 1 (Shift+Tab twice), then a mouse click on 2 again to see the unfocused ring state
  await pg.keyboard.press('Shift+Tab'); await pg.keyboard.press('Shift+Tab'); await pg.keyboard.press('Space'); await sleep(700); R.spaceOn1 = { moved: /Step 1/.test(await step(pg)), eb: await step(pg) };
  await scrollBar(pg); p = await segPoint(pg, 2, 0); await act(pg, coarse, p[0], p[1]); await sleep(700);
  R.afterPointerFocus = await pg.evaluate(() => { const e = document.activeElement, cs = getComputedStyle(e), b = getComputedStyle(e, '::before'); return { el: e.className, fv: e.matches(':focus-visible'), buttonOutline: cs.outlineStyle + ' ' + cs.outlineWidth, lineOutline: b.outlineStyle + ' ' + b.outlineWidth, eb: document.querySelector('.tllst-eb').textContent }; });
  if (!lite) { const left = 21500 - (Date.now() - tFill); if (left > 0) await sleep(left);
    R.autosave = await pg.evaluate(() => ({ jsonWrites: window.__jsonWrites.length, first: (window.__jsonWrites[0] || '').slice(0, 160), saveLine: document.querySelector('.tllst-save').textContent, local: (() => { try { return Object.keys(JSON.parse(localStorage.getItem('tllStoryDraft') || '{}')).sort().join(','); } catch (e) { return 'err'; } })() })); }
  R.overflowEnd = await pg.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth, document.body.scrollWidth]);
  R.cls = await pg.evaluate(() => +window.__cls.toFixed(4));
  R.errs = x.errs; R.cons = x.cons; R.nonGet = Object.assign({}, L.stats.nonGet); R.requests = x.reqs.length; R.hosts = [...new Set(x.reqs.map(q => q.host))].sort();
  await x.c.close(); return R;
}
(async () => {
  let cfgs = process.argv.slice(2);
  if (!cfgs.length) cfgs = ['before-1440-fine', 'after-1440-fine', 'before-390-coarse', 'after-390-coarse', 'alt-1440-fine', 'alt-390-coarse', 'before-390-fine-lite', 'after-390-fine-lite', 'before-1440-coarse-lite', 'after-1440-coarse-lite'];
  const force = cfgs[0] === '--force'; if (force) cfgs.shift();
  for (const cfg of cfgs) { const f = path.join(L.B, 'out', cfg + '.json'); if (!force && fs.existsSync(f)) { console.log('skip ' + cfg); continue; }
    try { const R = await run(cfg); fs.writeFileSync(f, JSON.stringify(R)); console.log('done ' + cfg + ' errs=' + R.errs.length + ' eb=' + R.bar1.eb + ' 15above=' + R.click15above.moved + ' enter3=' + R.enterOn3.moved + ' space1=' + R.spaceOn1.moved); }
    catch (e) { console.log('FAIL ' + cfg + ' ' + e.stack.slice(0, 400)); }
    L.stats.nonGet = {}; }
  await L.shutdown(); console.log(JSON.stringify(L.stats));
})();
