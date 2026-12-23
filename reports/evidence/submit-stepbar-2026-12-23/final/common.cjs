// shared bits for the final check of after-final.html (23 Dec 2026). Offline harness in lib.cjs.
const L = require('./lib.cjs'); const fs = require('fs');
const E = L.REPO + '/reports/evidence/submit-stepbar-2026-12-23/';
const read = f => fs.readFileSync(E + f, 'utf8');
const css = f => /<style id="tll-form-steps-v2">([\s\S]*?)<\/style>/.exec(read(f))[1];
const CSS = { before: css('before.html'), alt: css('after-alt.html'), final: css('after-final.html') };
const live = L.live('submit.html');
// make the visible step valid (made-up text), so a step change forward is allowed
const FILL = () => {
  const f = document.querySelector('form[data-tll-form="submit-story"]'); const set = (el, v) => { const p = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : el.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype; Object.getOwnPropertyDescriptor(p, 'value').set.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); };
  const bad = [];
  f.querySelectorAll('input,textarea,select').forEach(el => { if (!el.willValidate || el.checkValidity() || el.closest('.tllst-hide')) return;
    if (el.type === 'file') { if (!el.closest('[data-tll-step]')) return; try { const dt = new DataTransfer(); dt.items.add(new File(['x'], 't.jpg', { type: 'image/jpeg' })); el.files = dt.files; } catch (e) { } if (!el.checkValidity()) bad.push('file ' + el.name); return; }
    if (el.tagName === 'SELECT') { const o = [...el.options].find(o => o.value); if (o) set(el, o.value); }
    else if (el.type === 'checkbox' || el.type === 'radio') { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); }
    else if (el.type === 'email') set(el, 'test@example.invalid'); else if (el.type === 'url') set(el, 'https://example.invalid'); else if (el.type === 'number') set(el, '2'); else if (el.type === 'date') set(el, '2026-01-01');
    else set(el, 'Test words for the check, long enough to pass a minimum length rule if there is one. '.repeat(el.minLength > 80 ? Math.ceil(el.minLength / 80) : 1));
    if (!el.checkValidity()) bad.push(el.name + ':' + el.validationMessage); });
  return bad;
};
const setCss = (pg, v) => pg.evaluate((c) => { document.getElementById('tll-form-steps-v2').textContent = c; }, CSS[v]);
const assertLive = async (pg) => { if (await pg.evaluate((c) => document.getElementById('tll-form-steps-v2').textContent === c, CSS.before) !== true) throw new Error('style text in the saved page is not the before css'); };
const cur = pg => pg.evaluate(() => document.querySelector('.tllst-eb').textContent);
const media = pg => pg.evaluate(() => { const m = s => matchMedia(s).matches; return { pointerCoarse: m('(pointer:coarse)'), pointerFine: m('(pointer:fine)'), anyCoarse: m('(any-pointer:coarse)'), anyFine: m('(any-pointer:fine)'), hover: m('(hover:hover)'), maxTouch: navigator.maxTouchPoints }; });
// every .tllst-seg has a .tllst-track ancestor (asked for in the task)
const ANC = () => { const s = [...document.querySelectorAll('.tllst-seg')]; return { segs: s.length, insideTrack: s.filter(e => e.closest('.tllst-track')).length, parentIsTrack: s.filter(e => e.parentElement.classList.contains('tllst-track')).length, tracks: document.querySelectorAll('.tllst-track').length, insideNote: s.filter(e => e.closest('#tll-note')).length }; };
const HYBRID = ['--blink-settings=primaryPointerType=4,availablePointerTypes=6,primaryHoverType=2,availableHoverTypes=3', '--touch-events=enabled'];
module.exports = { L, fs, E, CSS, live, FILL, setCss, assertLive, cur, media, ANC, HYBRID, read };
