/* TLL map export v1 (18 Dec 2026). "Save and share" for the member map on /account.
   Phase 1 of the export research (TLL map export and share options, 18 Dec 2026):
   - a flat Equal Earth map image (PNG) in Story 1080x1920, Feed 1080x1350 and Wide 1600x900, dark or light,
     as a map card or a big-number card, drawn on a canvas in the browser;
   - every list as text to copy, or one CSV file;
   - the phone's share sheet with the image attached, falling back to a download;
   - Phase 2 item 5: a printable one-page travel record ("Save as PDF" in the print dialog).
   Reads the member's own saved record only (tllStates, tllLog, tllParks via tllAcctLists, else localStorage) and
   counts with TLLMapCounts, the same functions as the page, so the image never shows a number the page doesn't.
   Sends nothing anywhere. No dates, no "currently in", no trip order in any export.
   Libraries (d3-geo, topojson-client, world-atlas 50m) load from jsDelivr only when the panel opens. */
(function () {
  'use strict';
  if (window.__tllMapExport) return; window.__tllMapExport = 1;

  var NPM = 'https://cdn.jsdelivr.net/npm/';
  var LIBS = window.__tllMapExportLibs || {
    array: NPM + 'd3-array@3.2.4/dist/d3-array.min.js',
    geo: NPM + 'd3-geo@3.1.1/dist/d3-geo.min.js',
    topo: NPM + 'topojson-client@3.1.0/dist/topojson-client.min.js',
    atlas: NPM + 'world-atlas@2.0.2/countries-50m.json'
  };
  var SITE = 'https://www.thatlayover.life';

  // ---------- geography facts ----------
  // ISO 3166-1 numeric -> alpha-2 (for flags and names), plus Kosovo 900 -> XK.
  var A2 = {}, A2N = {};
  '004AF008AL010AQ012DZ016AS020AD024AO028AG031AZ032AR036AU040AT044BS048BH050BD051AM052BB056BE060BM064BT068BO070BA072BW074BV076BR084BZ086IO090SB092VG096BN100BG104MM108BI112BY116KH120CM124CA132CV136KY140CF144LK148TD152CL156CN158TW162CX166CC170CO174KM175YT178CG180CD184CK188CR191HR192CU196CY203CZ204BJ208DK212DM214DO218EC222SV226GQ231ET232ER233EE234FO238FK239GS242FJ246FI248AX250FR254GF258PF260TF262DJ266GA268GE270GM275PS276DE288GH292GI296KI300GR304GL308GD312GP316GU320GT324GN328GY332HT334HM336VA340HN344HK348HU352IS356IN360ID364IR368IQ372IE376IL380IT384CI388JM392JP398KZ400JO404KE408KP410KR414KW417KG418LA422LB426LS428LV430LR434LY438LI440LT442LU446MO450MG454MW458MY462MV466ML470MT474MQ478MR480MU484MX492MC496MN498MD499ME500MS504MA508MZ512OM516NA520NR524NP528NL531CW533AW534SX535BQ540NC548VU554NZ558NI562NE566NG570NU574NF578NO580MP581UM583FM584MH585PW586PK591PA598PG600PY604PE608PH612PN616PL620PT624GW626TL630PR634QA638RE642RO643RU646RW652BL654SH659KN660AI662LC663MF666PM670VC674SM678ST682SA686SN688RS690SC694SL702SG703SK704VN705SI706SO710ZA716ZW724ES728SS729SD732EH740SR744SJ748SZ752SE756CH760SY762TJ764TH768TG772TK776TO780TT784AE788TN792TR795TM796TC798TV800UG804UA807MK818EG826GB831GG832JE833IM834TZ840US850VI854BF858UY860UZ862VE876WF882WS887YE894ZM900XK'.replace(/(\d{3})([A-Z]{2})/g, function (_, n, a) { A2[n] = a; A2N[a] = n; return ''; });
  // Places too small for, or absent from, world-atlas 50m: [lon, lat] for a dot.
  var DOTS = { '074': [3.4, -54.4], '162': [105.69, -10.45], '166': [96.87, -12.16], '175': [45.15, -12.83], '254': [-53.1, 3.9],
    '292': [-5.35, 36.14], '312': [-61.55, 16.25], '474': [-61.02, 14.64], '535': [-68.26, 12.18], '581': [166.6, 19.3],
    '638': [55.53, -21.11], '744': [16.0, 78.5], '772': [-171.85, -9.2], '798': [179.2, -8.5] };
  var NAME_FIX = { CD: 'DR Congo', CG: 'Republic of the Congo', CI: 'Ivory Coast', MM: 'Myanmar', PS: 'Palestine', VA: 'Holy See',
    MK: 'North Macedonia', TR: 'Türkiye', CZ: 'Czechia', SZ: 'Eswatini', TL: 'Timor-Leste', KR: 'South Korea', KP: 'North Korea',
    XK: 'Kosovo', HK: 'Hong Kong', MO: 'Macao', AQ: 'Antarctica', US: 'United States', GB: 'United Kingdom', BA: 'Bosnia and Herzegovina',
    AG: 'Antigua and Barbuda', KN: 'Saint Kitts and Nevis', VC: 'Saint Vincent and the Grenadines', TT: 'Trinidad and Tobago',
    ST: 'São Tomé and Príncipe', PM: 'Saint Pierre and Miquelon', WF: 'Wallis and Futuna', SJ: 'Svalbard and Jan Mayen',
    TC: 'Turks and Caicos Islands', HM: 'Heard Island and McDonald Islands', GS: 'South Georgia and the South Sandwich Islands',
    UM: 'US Minor Outlying Islands', BQ: 'Caribbean Netherlands', SH: 'Saint Helena, Ascension and Tristan da Cunha' };
  // US national parks by NPS code (63).
  var PARKS = ('ACAD Acadia|NPSA American Samoa|ARCH Arches|BADL Badlands|BIBE Big Bend|BISC Biscayne|BLCA Black Canyon of the Gunnison|' +
    'BRCA Bryce Canyon|CANY Canyonlands|CARE Capitol Reef|CAVE Carlsbad Caverns|CHIS Channel Islands|CONG Congaree|CRLA Crater Lake|' +
    'CUVA Cuyahoga Valley|DEVA Death Valley|DENA Denali|DRTO Dry Tortugas|EVER Everglades|GAAR Gates of the Arctic|JEFF Gateway Arch|' +
    'GLBA Glacier Bay|GLAC Glacier|GRCA Grand Canyon|GRTE Grand Teton|GRBA Great Basin|GRSA Great Sand Dunes|GRSM Great Smoky Mountains|' +
    'GUMO Guadalupe Mountains|HALE Haleakalā|HAVO Hawaiʻi Volcanoes|HOSP Hot Springs|INDU Indiana Dunes|ISRO Isle Royale|JOTR Joshua Tree|' +
    'KATM Katmai|KEFJ Kenai Fjords|KICA Kings Canyon|KOVA Kobuk Valley|LACL Lake Clark|LAVO Lassen Volcanic|MACA Mammoth Cave|' +
    'MEVE Mesa Verde|MORA Mount Rainier|NERI New River Gorge|NOCA North Cascades|OLYM Olympic|PEFO Petrified Forest|PINN Pinnacles|' +
    'REDW Redwood|ROMO Rocky Mountain|SAGU Saguaro|SEQU Sequoia|SHEN Shenandoah|THRO Theodore Roosevelt|VIIS Virgin Islands|' +
    'VOYA Voyageurs|WHSA White Sands|WICA Wind Cave|WRST Wrangell–St. Elias|YELL Yellowstone|YOSE Yosemite|ZION Zion').split('|')
    .reduce(function (o, s) { o[s.slice(0, 4)] = s.slice(5); return o; }, {});
  var PARK_TOTAL = 63;

  var regionNames = null;
  try { regionNames = new Intl.DisplayNames(['en'], { type: 'region' }); } catch (e) {}
  function nameOf(iso) {
    var a = A2[iso]; if (!a) return iso;
    if (NAME_FIX[a]) return NAME_FIX[a];
    var n = regionNames && regionNames.of(a);
    return n && n !== a ? n.replace(/ & /g, ' and ') : a;
  }
  function flagOf(iso) {
    var a = A2[iso]; if (!a || a === 'AQ') return a === 'AQ' ? '🇦🇶' : '';
    return String.fromCodePoint(0x1F1E6 + a.charCodeAt(0) - 65, 0x1F1E6 + a.charCodeAt(1) - 65);
  }

  // ---------- the member's record ----------
  function parse(v) { if (typeof v === 'string') { try { return JSON.parse(v); } catch (e) { return null; } } return v || null; }
  function readRecord() {
    var j = null;
    try { j = window.tllAcctLists && typeof window.tllAcctLists.json === 'function' ? window.tllAcctLists.json() : null; } catch (e) {}
    function pick(k) { var v = j && parse(j[k]); if (!v) { try { v = parse(localStorage.getItem(k)); } catch (e) {} } return v; }
    return { states: pick('tllStates'), log: pick('tllLog'), parks: pick('tllParks') };
  }
  var RANK = { layover: 1, visited: 2, lived: 3 };
  function fallbackCount(raw) { // only if TLLMapCounts is missing: same rule, humans only, no continents
    var out = { ok: false, places: 0, countries: 0, antarctica: false, layovers: 0, lived: 0, stayed: 0, continents: [], best: {}, placeIsos: [], countryIsos: [], layoverIsos: [] };
    if (!raw || !raw.states) return out; out.ok = true;
    var pets = {}; (raw.travelers || []).forEach(function (t) { if (t && t.pet) pets[String(t.id)] = 1; });
    Object.keys(raw.states).forEach(function (k) {
      var iso = /^\d{3}$/.test(k) ? k : (k === 'undefined' || k === 'XK' ? '900' : null); if (!iso) return;
      var row = raw.states[k] || {}, b = '';
      Object.keys(row).forEach(function (id) { if (!pets[id] && RANK[row[id]] && (!b || RANK[row[id]] > RANK[b])) b = row[id]; });
      if (!b) return; out.best[iso] = b;
      if (b === 'layover') { out.layovers++; out.layoverIsos.push(iso); return; }
      out.places++; out.placeIsos.push(iso); if (b === 'lived') out.lived++; else out.stayed++;
      if (iso === '010') out.antarctica = true; else { out.countries++; out.countryIsos.push(iso); }
    });
    return out;
  }
  function names(a) { var s = {}, out = []; (Array.isArray(a) ? a : []).forEach(function (e) { var n = e && e.n != null ? String(e.n).replace(/\s+/g, ' ').trim() : ''; var k = n.toLowerCase(); if (n && !s[k]) { s[k] = 1; out.push(n); } }); return out.sort(function (x, y) { return x.localeCompare(y); }); }

  function snapshot() {
    var r = readRecord(), C = window.TLLMapCounts;
    var cnt = C && C.countRecord ? C.countRecord(r.states) : fallbackCount(r.states);
    var contOf = function (iso) { return C && C.continentOf ? C.continentOf(iso) : null; };
    var log = r.log && typeof r.log === 'object' ? r.log : {};
    var usParks = r.parks && r.parks.parks && typeof r.parks.parks === 'object' ? Object.keys(r.parks.parks).sort(function (a, b) { return (PARKS[a] || a).localeCompare(PARKS[b] || b); }) : [];
    return { cnt: cnt, contOf: contOf, cities: names(log.cities), airports: names(log.airports), otherParks: names(log.parks), usParks: usParks };
  }

  // ---------- lists, text and CSV ----------
  var CONT_ORDER = ['Europe', 'Asia', 'Africa', 'North America', 'South America', 'Oceania', 'Antarctica'];
  function lists(s) {
    var c = s.cnt, out = [];
    var byC = {};
    c.countryIsos.forEach(function (iso) { var k = s.contOf(iso) || 'Other'; (byC[k] = byC[k] || []).push(iso); });
    var groups = CONT_ORDER.concat(['Other']).filter(function (k) { return byC[k]; }).map(function (k) {
      return { title: k, items: byC[k].map(function (iso) { return { iso: iso, name: nameOf(iso), detail: c.best[iso] === 'lived' ? 'Lived' : 'Stayed' }; })
        .sort(function (a, b) { return a.name.localeCompare(b.name); }) };
    });
    out.push({ key: 'countries', title: 'Countries', count: c.countries, groups: groups, note: c.antarctica ? 'Plus Antarctica, which counts as a continent, not a country.' : '' });
    if (c.layoverIsos.length) out.push({ key: 'layovers', title: 'Layover only', count: c.layoverIsos.length, note: 'Counted apart, never in the total.',
      groups: [{ title: '', items: c.layoverIsos.map(function (iso) { return { iso: iso, name: nameOf(iso), detail: 'Layover only' }; }).sort(function (a, b) { return a.name.localeCompare(b.name); }) }] });
    if (s.usParks.length) out.push({ key: 'usparks', title: 'US national parks', count: s.usParks.length, of: PARK_TOTAL,
      groups: [{ title: '', items: s.usParks.map(function (k) { return { name: PARKS[k] || k, detail: k }; }) }] });
    if (s.otherParks.length) out.push({ key: 'parks', title: 'Other parks', count: s.otherParks.length, groups: [{ title: '', items: s.otherParks.map(function (n) { return { name: n, detail: '' }; }) }] });
    if (s.cities.length) out.push({ key: 'cities', title: 'Cities', count: s.cities.length, groups: [{ title: '', items: s.cities.map(function (n) { return { name: n, detail: '' }; }) }] });
    if (s.airports.length) out.push({ key: 'airports', title: 'Airports', count: s.airports.length, groups: [{ title: '', items: s.airports.map(function (n) { return { name: n, detail: '' }; }) }] });
    return out;
  }
  function toText(ls, keys) {
    var t = ['My travel record · That Layover Life', ''];
    ls.filter(function (l) { return !keys || keys[l.key]; }).forEach(function (l) {
      t.push(l.title.toUpperCase() + ' · ' + l.count + (l.of ? ' of ' + l.of : ''));
      l.groups.forEach(function (g) {
        if (g.title) t.push(g.title + ' (' + g.items.length + ')');
        g.items.forEach(function (i) { t.push((i.iso ? flagOf(i.iso) + ' ' : '') + i.name + (l.key === 'countries' && i.detail === 'Lived' ? ' · lived' : '')); });
        if (g.title) t.push('');
      });
      if (l.note) t.push(l.note);
      t.push('');
    });
    t.push('Make yours at thatlayover.life');
    return t.join('\n').replace(/\n{3,}/g, '\n\n');
  }
  function csvCell(v) { v = v == null ? '' : String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  function toCSV(ls, keys) {
    var rows = [['list', 'name', 'code', 'group', 'status']];
    ls.filter(function (l) { return !keys || keys[l.key]; }).forEach(function (l) {
      l.groups.forEach(function (g) { g.items.forEach(function (i) {
        rows.push([l.title, i.name, i.iso ? (A2[i.iso] || i.iso) : (l.key === 'usparks' ? i.detail : ''), g.title, l.key === 'countries' || l.key === 'layovers' ? i.detail : '']);
      }); });
    });
    return '\uFEFF' + rows.map(function (r) { return r.map(csvCell).join(','); }).join('\r\n') + '\r\n';
  }

  // ---------- drawing ----------
  var THEMES = {
    dark: { bg: '#0A0B14', ink: '#F7F1E8', mute: '#9AA3B8', land: '#1E2944', line: '#0A0B14', teal: '#00C9C8', rose: '#F0507A', lived: '#D63859', ring: '#F7F1E8' },
    light: { bg: '#FAF7F2', ink: '#0A0B14', mute: '#6B6660', land: '#E4DCCD', line: '#FAF7F2', teal: '#067A79', rose: '#F0507A', lived: '#D63859', ring: '#0A0B14' }
  };
  var SIZES = { story: [1080, 1920], feed: [1080, 1350], wide: [1600, 900] };
  var F = { serif: '"Playfair Display", Georgia, serif', mono: '"JetBrains Mono", ui-monospace, monospace', sans: '"IBM Plex Sans Condensed", system-ui, sans-serif' };

  function hatch(ctx, T, k) {
    var c = document.createElement('canvas'), s = Math.round(10 * k); c.width = c.height = s;
    var g = c.getContext('2d'); g.fillStyle = T.land; g.fillRect(0, 0, s, s);
    g.strokeStyle = T.rose; g.lineWidth = 2.6 * k; g.beginPath();
    g.moveTo(-s / 2, s / 2); g.lineTo(s / 2, -s / 2); g.moveTo(0, s); g.lineTo(s, 0); g.moveTo(s / 2, s * 1.5); g.lineTo(s * 1.5, s / 2); g.stroke();
    return ctx.createPattern(c, 'repeat');
  }
  function fitFont(ctx, font, text, max) { var size = parseFloat(font.match(/(\d+(?:\.\d+)?)px/)[1]); while (size > 10) { ctx.font = font.replace(/\d+(?:\.\d+)?px/, size + 'px'); if (ctx.measureText(text).width <= max) break; size -= 2; } return size; }

  // Draws the map into the box [x, y, w, h]; returns the box actually used.
  function drawMap(ctx, G, s, T, box, opt) {
    var d3 = G.d3, feats = G.features.filter(function (f) { return f.iso !== '010'; });
    var proj = d3.geoEqualEarth().fitSize([box.w, box.h], { type: 'FeatureCollection', features: feats });
    var t = proj.translate(); proj.translate([t[0] + box.x, t[1] + box.y]);
    var path = d3.geoPath(proj, ctx), area = d3.geoPath(proj), k = box.w / 1000;
    var best = s.cnt.best, pat = hatch(ctx, T, Math.max(0.8, k));
    var dots = [];
    feats.forEach(function (f) {
      var b = best[f.iso]; if (b === 'layover' && !opt.layovers) b = '';
      ctx.beginPath(); path(f);
      ctx.fillStyle = b === 'lived' ? T.lived : b === 'visited' ? T.rose : b === 'layover' ? pat : T.land; ctx.fill();
      ctx.lineWidth = Math.max(0.6, 0.7 * k); ctx.strokeStyle = T.line; ctx.stroke();
      if (b && area.area(f) < 40 * k * k) dots.push([area.centroid(f), b]);
    });
    Object.keys(DOTS).forEach(function (iso) { var b = best[iso]; if (b && (b !== 'layover' || opt.layovers)) dots.push([proj(DOTS[iso]), b]); });
    dots.forEach(function (d) {
      var p = d[0]; if (!p || !isFinite(p[0])) return;
      ctx.beginPath(); ctx.arc(p[0], p[1], 6 * k + 2, 0, 2 * Math.PI);
      ctx.fillStyle = d[1] === 'lived' ? T.lived : T.rose; ctx.fill();
      ctx.lineWidth = Math.max(1.2, 1.6 * k); ctx.strokeStyle = T.ring; ctx.stroke();
    });
    return box;
  }
  function legend(ctx, T, x, y, size, opt, s, maxW) {
    ctx.font = '600 ' + size + 'px ' + F.mono; ctx.textBaseline = 'middle';
    var items = [['LIVED', T.lived], ['STAYED', T.rose]];
    if (opt.layovers && s.cnt.layovers) items.push(['LAYOVER ONLY', 'hatch']);
    if (s.cnt.antarctica) items.push(['+ ANTARCTICA', 'tri']);
    var cx = x, cy = y, sw = size * 1.1;
    items.forEach(function (it) {
      var w = sw + size * 0.6 + ctx.measureText(it[0]).width + size * 1.6;
      if (maxW && cx + w - x > maxW) { cx = x; cy += size * 2; }
      if (it[1] === 'hatch') { ctx.fillStyle = hatch(ctx, T, size / 22); ctx.fillRect(cx, cy - sw / 2, sw, sw); }
      else if (it[1] === 'tri') { ctx.fillStyle = T.teal; ctx.beginPath(); ctx.moveTo(cx + sw / 2, cy - sw / 2); ctx.lineTo(cx + sw, cy + sw / 2); ctx.lineTo(cx, cy + sw / 2); ctx.closePath(); ctx.fill(); }
      else { ctx.fillStyle = it[1]; ctx.fillRect(cx, cy - sw / 2, sw, sw); }
      ctx.fillStyle = T.mute; ctx.fillText(it[0], cx + sw + size * 0.6, cy + 1);
      cx += w;
    });
    return cy;
  }
  function statParts(s) {
    var c = s.cnt, p = [], lived = 0, stayed = 0;
    c.countryIsos.forEach(function (iso) { if (c.best[iso] === 'lived') lived++; else stayed++; });
    if (lived) p.push(lived + ' LIVED'); p.push(stayed + ' STAYED');
    if (c.layovers) p.push(c.layovers + (c.layovers === 1 ? ' LAYOVER' : ' LAYOVERS'));
    var n = (c.continents || []).length; if (n) p.push(n + (n === 1 ? ' CONTINENT' : ' CONTINENTS'));
    return p;
  }
  function statLine(s) { return statParts(s).join(' · '); }
  function wordmark(ctx, T, x, y, size, align) {
    var parts = [['italic 700 ' + Math.round(size * 0.62) + 'px ' + F.serif, 'that ', T.ink], ['800 ' + size + 'px ' + F.serif, 'LAYOVER ', T.ink], ['800 ' + size + 'px ' + F.serif, 'LIFE.', T.rose]];
    var w = 0; parts.forEach(function (p) { ctx.font = p[0]; w += ctx.measureText(p[1]).width; });
    var cx = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
    ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
    parts.forEach(function (p) { ctx.font = p[0]; ctx.fillStyle = p[2]; ctx.fillText(p[1], cx, y); cx += ctx.measureText(p[1]).width; });
  }
  function hero(ctx, T, s, x, y, numSize, align) {
    var n = String(s.cnt.countries);
    ctx.textAlign = align || 'left'; ctx.textBaseline = 'alphabetic';
    ctx.font = '800 ' + numSize + 'px ' + F.serif; ctx.fillStyle = T.ink; ctx.fillText(n, x, y);
    ctx.font = 'italic 800 ' + Math.round(numSize * 0.34) + 'px ' + F.serif; ctx.fillStyle = T.rose;
    ctx.fillText(s.cnt.countries === 1 ? 'country' : 'countries', x, y + numSize * 0.42);
    ctx.textAlign = 'left';
  }

  function draw(canvas, G, s, opt) {
    var WH = SIZES[opt.size] || SIZES.story, W = WH[0], H = WH[1], T = THEMES[opt.theme] || THEMES.dark;
    canvas.width = W; canvas.height = H;
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = T.bg; ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'left';
    var eyebrow = 'THAT LAYOVER LIFE · MY MAP', foot = 'MAKE YOURS AT THATLAYOVER.LIFE';
    function eye(x, y, size, align) { ctx.font = '700 ' + size + 'px ' + F.mono; ctx.fillStyle = T.teal; ctx.textAlign = align || 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(eyebrow, x, y); ctx.textAlign = 'left'; }
    // Writes the stat line, wrapping onto a second line rather than shrinking; returns the baseline of the last line.
    function stats(x, y, size, maxW, align) {
      ctx.font = '600 ' + size + 'px ' + F.mono; ctx.fillStyle = T.mute; ctx.textAlign = align || 'left';
      var lines = [''], parts = statParts(s);
      parts.forEach(function (p) { var t = lines[lines.length - 1], n = t ? t + ' · ' + p : p; if (t && ctx.measureText(n).width > maxW) lines.push(p); else lines[lines.length - 1] = n; });
      lines.forEach(function (l, i) { ctx.fillText(l, x, y + i * size * 1.5); });
      ctx.textAlign = 'left'; return y + (lines.length - 1) * size * 1.5;
    }
    function footer(x, y, size, align) { ctx.font = '700 ' + size + 'px ' + F.mono; ctx.fillStyle = T.mute; ctx.textAlign = align || 'left'; ctx.fillText(foot, x, y); ctx.textAlign = 'left'; }

    if (opt.layout === 'number') {
      var cx = W / 2, top = opt.size === 'wide' ? 150 : opt.size === 'feed' ? 150 : 330;
      eye(cx, top, opt.size === 'wide' ? 26 : 30, 'center');
      var ns = opt.size === 'wide' ? 330 : opt.size === 'feed' ? 340 : 480;
      hero(ctx, T, s, cx, top + ns * 0.95, ns, 'center');
      var sy = stats(cx, top + ns * 1.62, opt.size === 'wide' ? 30 : 32, W - 160, 'center');
      var wmY = H - (opt.size === 'story' ? 330 : opt.size === 'feed' ? 120 : 110), wmS = opt.size === 'wide' ? 46 : 52;
      var mTop = sy + 60, mh = wmY - wmS - 50 - mTop;
      if (opt.size !== 'wide' && mh > 180) drawMap(ctx, G, s, T, { x: 90, y: mTop, w: W - 180, h: mh }, opt);
      wordmark(ctx, T, cx, wmY, wmS, 'center');
      footer(cx, wmY + (opt.size === 'story' ? 60 : 50), 24, 'center');
      return canvas;
    }
    if (opt.size === 'wide') {
      var L = 80; eye(L, 120, 24);
      hero(ctx, T, s, L, 330, 230); var wy = stats(L, 470, 24, 460);
      legend(ctx, T, L, wy + 70, 22, opt, s, 470);
      wordmark(ctx, T, L, H - 110, 44); footer(L, H - 66, 20);
      drawMap(ctx, G, s, T, { x: 580, y: 70, w: W - 640, h: H - 140 }, opt);
      return canvas;
    }
    var P = 80, story = opt.size === 'story', y0 = story ? 290 : 120;
    eye(P, y0, story ? 30 : 26);
    var ns2 = story ? 300 : 220;
    hero(ctx, T, s, P, y0 + ns2 * 0.95, ns2);
    var sy2 = stats(P, y0 + ns2 * 1.62, story ? 32 : 28, W - 2 * P);
    var my = sy2 + (story ? 90 : 60), mh2 = story ? 560 : 520;
    drawMap(ctx, G, s, T, { x: P - 20, y: my, w: W - 2 * P + 40, h: mh2 }, opt);
    legend(ctx, T, P, my + mh2 + (story ? 70 : 40), story ? 26 : 24, opt, s, W - 2 * P);
    wordmark(ctx, T, P, H - (story ? 330 : 120), story ? 56 : 48);
    footer(P, H - (story ? 270 : 66), story ? 24 : 22);
    return canvas;
  }

  // ---------- loading ----------
  var geoP = null;
  function script(src) { return new Promise(function (res, rej) { var x = document.createElement('script'); x.src = src; x.async = true; x.crossOrigin = 'anonymous'; x.onload = res; x.onerror = function () { rej(new Error('Could not load ' + src)); }; document.head.appendChild(x); }); }
  function loadGeo() {
    if (geoP) return geoP;
    var d3 = window.d3 && window.d3.geoEqualEarth ? Promise.resolve() : script(LIBS.array).then(function () { return script(LIBS.geo); });
    var topo = window.topojson ? Promise.resolve() : script(LIBS.topo);
    geoP = Promise.all([d3, topo, fetch(LIBS.atlas).then(function (r) { if (!r.ok) throw new Error('Map shapes did not load'); return r.json(); })]).then(function (a) {
      var w = a[2], feats = window.topojson.feature(w, w.objects.countries).features;
      feats.forEach(function (f) { f.iso = f.id && /^\d{3}$/.test(f.id) ? f.id : (f.properties && f.properties.name === 'Kosovo' ? '900' : null); });
      return { d3: window.d3, features: feats.filter(function (f) { return f.iso; }) };
    });
    geoP.catch(function () { geoP = null; });
    return geoP;
  }
  function fontsReady() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.all(['800 100px "Playfair Display"', 'italic 800 100px "Playfair Display"', '700 30px "JetBrains Mono"', '600 30px "JetBrains Mono"']
      .map(function (f) { return document.fonts.load(f).catch(function () {}); })).then(function () { return document.fonts.ready; });
  }

  // ---------- saving and sharing ----------
  function stamp() { return new Date().toISOString().slice(0, 10); }
  function saveBlob(blob, name) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }
  function toBlob(canvas) { return new Promise(function (res, rej) { canvas.toBlob(function (b) { b ? res(b) : rej(new Error('Image did not render')); }, 'image/png'); }); }
  var SHARE_TEXT = "You didn't ask to see my travel map but here it is. Make yours at " + SITE;
  function canShareFile(file) { try { return !!(navigator.canShare && navigator.share && navigator.canShare({ files: [file] })); } catch (e) { return false; } }

  // ---------- print / PDF ----------
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function printRecord(G, s, opt) {
    var c = document.createElement('canvas');
    c.width = 2000; c.height = 900; var cx2 = c.getContext('2d'); cx2.fillStyle = '#FFFFFF'; cx2.fillRect(0, 0, 2000, 900);
    var T2 = Object.assign({}, THEMES.light, { bg: '#FFFFFF', line: '#FFFFFF' });
    drawMap(cx2, G, s, T2, { x: 10, y: 10, w: 1980, h: 880 }, opt);
    var img = c.toDataURL('image/png'), ls = lists(s);
    var body = ls.map(function (l) {
      return '<section><h2>' + esc(l.title) + ' <b>' + l.count + (l.of ? ' of ' + l.of : '') + '</b></h2>' +
        l.groups.map(function (g) {
          return (g.title ? '<h3>' + esc(g.title) + ' · ' + g.items.length + '</h3>' : '') + '<ul>' + g.items.map(function (i) {
            return '<li>' + (i.iso ? '<span class="f">' + flagOf(i.iso) + '</span> ' : '') + esc(i.name) + (l.key === 'countries' && i.detail === 'Lived' ? ' <i>lived</i>' : '') + '</li>';
          }).join('') + '</ul>';
        }).join('') + (l.note ? '<p class="n">' + esc(l.note) + '</p>' : '') + '</section>';
    }).join('');
    var html = '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>My travel record · That Layover Life</title>' +
      '<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,800;1,800&family=IBM+Plex+Sans+Condensed:wght@400;600&family=JetBrains+Mono:wght@600;700&display=swap" rel="stylesheet">' +
      '<style>@page{margin:12mm}*{box-sizing:border-box}body{margin:0;font:400 10.5pt/1.35 "IBM Plex Sans Condensed",system-ui,sans-serif;color:#0A0B14}' +
      'header{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:1.5pt solid #0A0B14;padding-bottom:6pt;margin-bottom:8pt}' +
      'h1{font:800 24pt/1 "Playfair Display",Georgia,serif;margin:0;white-space:nowrap}.k{max-width:50%;text-align:right}h1 em{color:#D63859}.k{font:700 8pt/1.3 "JetBrains Mono",monospace;letter-spacing:1.5pt;color:#067A79;text-transform:uppercase}' +
      'img{width:100%;display:block;margin:0 0 8pt}.cols{columns:4;column-gap:14pt;font-size:9.5pt}section{margin:0 0 10pt}' +
      'h2{font:700 9pt/1.3 "JetBrains Mono",monospace;letter-spacing:1pt;text-transform:uppercase;margin:0 0 4pt;break-after:avoid}h2 b{color:#D63859}' +
      'h3{font:600 9pt/1.3 "IBM Plex Sans Condensed",sans-serif;margin:6pt 0 2pt;color:#6B6660;break-after:avoid}ul{list-style:none;margin:0;padding:0}li{break-inside:avoid}i{color:#D63859;font-style:normal;font-size:8pt}' +
      '.n{font-size:8.5pt;color:#6B6660;margin:3pt 0 0}footer{margin-top:8pt;border-top:.75pt solid #E0DACE;padding-top:4pt;font:600 7.5pt/1.3 "JetBrains Mono",monospace;letter-spacing:1pt;color:#6B6660}</style></head><body>' +
      '<header><h1>' + s.cnt.countries + ' countries. <em>The record.</em></h1><div class="k">' + esc(statLine(s)) + '</div></header><img src="' + img + '" alt="World map of the countries on my list">' +
      '<div class="cols">' + body + '</div><footer>THAT LAYOVER LIFE · MAKE YOURS AT THATLAYOVER.LIFE</footer></body></html>';
    var f = document.createElement('iframe'); f.setAttribute('aria-hidden', 'true'); f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden';
    document.body.appendChild(f);
    var d = f.contentWindow.document; d.open(); d.write(html); d.close();
    var go = function () { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) {} setTimeout(function () { f.remove(); }, 60000); };
    var fr = f.contentWindow.document.fonts; (fr && fr.ready ? Promise.race([fr.ready, new Promise(function (r) { setTimeout(r, 2500); })]) : Promise.resolve()).then(function () { setTimeout(go, 300); });
  }

  // ---------- the panel ----------
  var CSS = '.tllx-open{font:700 12px/1 "JetBrains Mono",monospace;letter-spacing:1px;color:#F7F1E8;background:transparent;border:1px solid #F0507A;padding:10px 18px;border-radius:2px;cursor:pointer;min-height:36px}' +
    '.tllx-open:hover,.tllx-open:focus-visible{background:#F0507A;color:#0A0B14;outline:none}' +
    '.tllx{border:0;padding:0;background:transparent;max-width:min(980px,96vw);width:100%;color:#F7F1E8}.tllx::backdrop{background:rgba(5,6,12,.78)}' +
    '.tllx-in{background:#0A0B14;border:1px solid #26324D;border-radius:6px;padding:22px;font:400 15px/1.45 "IBM Plex Sans Condensed",system-ui,sans-serif;max-height:92vh;overflow:auto}' +
    '.tllx-hd{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin:0 0 14px}.tllx-hd h2{font:800 clamp(26px,3.4vw,38px)/1 "Playfair Display",Georgia,serif;margin:0;color:#F7F1E8}.tllx-hd h2 em{color:#FF7093}' +
    '.tllx-k{font:700 11px/1.4 "JetBrains Mono",monospace;letter-spacing:2px;text-transform:uppercase;color:#00C9C8;margin:0 0 6px}' +
    '.tllx-x{background:none;border:1px solid rgba(247,241,232,.35);color:#F7F1E8;border-radius:2px;width:40px;height:40px;font-size:20px;line-height:1;cursor:pointer}' +
    '.tllx-tabs{display:flex;gap:6px;margin:0 0 16px;border-bottom:1px solid #26324D}.tllx-tab{background:none;border:0;border-bottom:2px solid transparent;color:#B9C0D0;font:700 12px/1 "JetBrains Mono",monospace;letter-spacing:1.5px;text-transform:uppercase;padding:12px 10px;cursor:pointer;min-height:44px}' +
    '.tllx-tab[aria-selected=true]{color:#F7F1E8;border-bottom-color:#F0507A}' +
    '.tllx-grid{display:grid;grid-template-columns:minmax(0,260px) minmax(0,1fr);gap:20px}@media(max-width:720px){.tllx-grid{grid-template-columns:1fr}}' +
    '.tllx fieldset{border:0;margin:0 0 14px;padding:0}.tllx legend{font:700 11px/1.4 "JetBrains Mono",monospace;letter-spacing:1.5px;text-transform:uppercase;color:#B9C0D0;margin:0 0 6px;padding:0}' +
    '.tllx-seg{display:flex;flex-wrap:wrap;gap:6px}.tllx-seg label{position:relative}.tllx-seg input{position:absolute;opacity:0;inset:0;margin:0;cursor:pointer}' +
    '.tllx-seg span{display:inline-block;border:1px solid rgba(247,241,232,.35);border-radius:2px;padding:9px 12px;font:600 14px/1 "IBM Plex Sans Condensed",sans-serif;color:#F7F1E8;min-height:40px;box-sizing:border-box}' +
    '.tllx-seg input:checked+span{background:#F7F1E8;color:#0A0B14;border-color:#F7F1E8}.tllx-seg input:focus-visible+span,.tllx-chk input:focus-visible{outline:2px solid #00C9C8;outline-offset:2px}' +
    '.tllx-seg small{display:block;font:400 11px/1.2 "JetBrains Mono",monospace;opacity:.7;margin-top:3px}' +
    '.tllx-chk{display:flex;align-items:center;gap:8px;margin:0 0 8px;min-height:32px;cursor:pointer}.tllx-chk input{width:18px;height:18px;accent-color:#F0507A}' +
    '.tllx-pv{background:#05060c;border:1px solid #26324D;border-radius:4px;display:grid;place-items:center;min-height:320px;padding:12px}.tllx-pv img{max-width:100%;max-height:62vh;display:block;box-shadow:0 8px 30px rgba(0,0,0,.45)}' +
    '.tllx-pv p{font:600 12px/1.4 "JetBrains Mono",monospace;letter-spacing:1px;color:#B9C0D0;text-transform:uppercase;text-align:center}' +
    '.tllx-act{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 0}.tllx-b{font:700 12px/1 "JetBrains Mono",monospace;letter-spacing:1px;text-transform:uppercase;border-radius:2px;padding:12px 16px;cursor:pointer;min-height:44px;border:1px solid rgba(247,241,232,.45);background:transparent;color:#F7F1E8}' +
    '.tllx-b.p{background:#00C9C8;border-color:#00C9C8;color:#06302f}.tllx-b:disabled{opacity:.45;cursor:default}.tllx-b:focus-visible,.tllx-x:focus-visible,.tllx-tab:focus-visible{outline:2px solid #00C9C8;outline-offset:2px}' +
    '.tllx textarea{width:100%;min-height:320px;background:#05060c;color:#F7F1E8;border:1px solid #26324D;border-radius:4px;padding:12px;font:400 14px/1.5 "IBM Plex Sans Condensed",system-ui,sans-serif;box-sizing:border-box;resize:vertical}' +
    '.tllx-msg{font:600 12px/1.4 "JetBrains Mono",monospace;letter-spacing:.5px;color:#00C9C8;min-height:18px;margin:10px 0 0}.tllx-note{font-size:13px;color:#B9C0D0;margin:10px 0 0}';

  var state = { size: 'story', theme: 'dark', layout: 'map', layovers: true, tab: 'image', keys: null };
  var dlg, els = {}, G = null, S = null, lastBlob = null, lastUrl = null, busy = 0;

  function el(tag, attrs, html) { var e = document.createElement(tag); for (var k in attrs || {}) e.setAttribute(k, attrs[k]); if (html != null) e.innerHTML = html; return e; }
  function seg(name, opts) {
    return '<fieldset><legend>' + name[1] + '</legend><div class="tllx-seg">' + opts.map(function (o) {
      return '<label><input type="radio" name="tllx-' + name[0] + '" value="' + o[0] + '"' + (state[name[0]] === o[0] ? ' checked' : '') + '><span>' + o[1] + (o[2] ? '<small>' + o[2] + '</small>' : '') + '</span></label>';
    }).join('') + '</div></fieldset>';
  }
  function say(t) { if (els.msg) els.msg.textContent = t || ''; if (els.msg2) els.msg2.textContent = t || ''; }

  function build() {
    if (!document.getElementById('tllx-css')) { var st = el('style', { id: 'tllx-css' }); st.textContent = CSS; document.head.appendChild(st); }
    dlg = el('dialog', { class: 'tllx', 'aria-labelledby': 'tllx-h' });
    dlg.innerHTML = '<div class="tllx-in">' +
      '<div class="tllx-hd"><div><p class="tllx-k">My map · save and share</p><h2 id="tllx-h">Take your map <em>with you.</em></h2></div><button type="button" class="tllx-x" data-x aria-label="Close">×</button></div>' +
      '<div class="tllx-tabs" role="tablist"><button type="button" role="tab" class="tllx-tab" id="tllx-t-image" aria-controls="tllx-p-image" aria-selected="true">Image</button>' +
      '<button type="button" role="tab" class="tllx-tab" id="tllx-t-list" aria-controls="tllx-p-list" aria-selected="false" tabindex="-1">Lists</button></div>' +
      '<div role="tabpanel" id="tllx-p-image" aria-labelledby="tllx-t-image"><div class="tllx-grid"><div>' +
      seg(['size', 'Size'], [['story', 'Story', '1080×1920'], ['feed', 'Feed', '1080×1350'], ['wide', 'Wide', '1600×900']]) +
      seg(['layout', 'Card'], [['map', 'Map'], ['number', 'Big number']]) +
      seg(['theme', 'Colors'], [['dark', 'Dark'], ['light', 'Light']]) +
      '<label class="tllx-chk"><input type="checkbox" name="tllx-layovers" checked> Show layover-only countries</label>' +
      '<p class="tllx-note">Countries only. No dates, no trip order, nothing about where you are now.</p></div>' +
      '<div><div class="tllx-pv" data-pv aria-live="polite"><p>Drawing your map…</p></div>' +
      '<div class="tllx-act"><button type="button" class="tllx-b p" data-share hidden>Share</button><button type="button" class="tllx-b p" data-dl>Download PNG</button><button type="button" class="tllx-b" data-pdf>Print or save PDF</button></div>' +
      '<p class="tllx-msg" data-msg role="status"></p></div></div></div>' +
      '<div role="tabpanel" id="tllx-p-list" aria-labelledby="tllx-t-list" hidden><div class="tllx-grid"><div><fieldset><legend>Lists to include</legend><div data-keys></div></fieldset>' +
      '<p class="tllx-note">Text pastes into a caption, a note or a group chat. The CSV opens in any spreadsheet.</p></div>' +
      '<div><label class="tllx-k" for="tllx-text" style="display:block">Preview</label><textarea id="tllx-text" readonly data-text></textarea>' +
      '<div class="tllx-act"><button type="button" class="tllx-b p" data-copy>Copy text</button><button type="button" class="tllx-b" data-csv>Download CSV</button><button type="button" class="tllx-b" data-pdf>Print or save PDF</button></div>' +
      '<p class="tllx-msg" data-msg2 role="status"></p></div></div></div></div>';
    document.body.appendChild(dlg);
    ['pv', 'share', 'dl', 'msg', 'msg2', 'keys', 'text', 'copy', 'csv'].forEach(function (k) { els[k] = dlg.querySelector('[data-' + k + ']'); });
    dlg.querySelector('[data-x]').addEventListener('click', close);
    dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
    dlg.addEventListener('close', function () { if (lastUrl) { URL.revokeObjectURL(lastUrl); lastUrl = null; } if (els.opener) els.opener.focus(); });
    var tabs = [].slice.call(dlg.querySelectorAll('[role=tab]'));
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { tab(t.id.slice(7)); });
      t.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { var n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]; n.focus(); tab(n.id.slice(7)); } });
    });
    dlg.addEventListener('change', function (e) {
      var n = e.target.name || '';
      if (/^tllx-(size|theme|layout)$/.test(n)) { state[n.slice(5)] = e.target.value; render(); }
      else if (n === 'tllx-layovers') { state.layovers = e.target.checked; render(); }
      else if (n === 'tllx-key') { state.keys[e.target.value] = e.target.checked; renderText(); }
    });
    els.dl.addEventListener('click', function () { if (lastBlob) { saveBlob(lastBlob, fileName()); say('Saved ' + fileName() + '.'); } });
    els.share.addEventListener('click', share);
    [].forEach.call(dlg.querySelectorAll('[data-pdf]'), function (b) { b.addEventListener('click', function () { if (!G) return; say('Opening the print dialog. Choose Save as PDF to keep a file.'); printRecord(G, S, state); }); });
    els.copy.addEventListener('click', copy);
    els.csv.addEventListener('click', function () { saveBlob(new Blob([toCSV(lists(S), state.keys)], { type: 'text/csv;charset=utf-8' }), 'that-layover-life-my-lists-' + stamp() + '.csv'); say('CSV saved. Open it in Numbers, Excel or Google Sheets.'); });
  }
  function fileName() { return 'that-layover-life-my-map-' + state.size + '-' + stamp() + '.png'; }
  function tab(name) {
    state.tab = name;
    [].forEach.call(dlg.querySelectorAll('[role=tab]'), function (t) { var on = t.id === 'tllx-t-' + name; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
    [].forEach.call(dlg.querySelectorAll('[role=tabpanel]'), function (p) { p.hidden = p.id !== 'tllx-p-' + name; });
    if (name === 'list') renderText();
  }
  function renderKeys() {
    var ls = lists(S); if (!state.keys) { state.keys = {}; ls.forEach(function (l) { state.keys[l.key] = true; }); }
    els.keys.innerHTML = ls.map(function (l) { return '<label class="tllx-chk"><input type="checkbox" name="tllx-key" value="' + l.key + '"' + (state.keys[l.key] !== false ? ' checked' : '') + '> ' + esc(l.title) + ' · ' + l.count + '</label>'; }).join('') || '<p class="tllx-note">Nothing logged yet.</p>';
  }
  function renderText() { if (S) els.text.value = toText(lists(S), state.keys); }
  function copy() {
    var t = els.text.value;
    var ok = function () { say('Copied. Paste it anywhere.'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, fallback); else fallback();
    function fallback() { els.text.focus(); els.text.select(); try { document.execCommand('copy'); ok(); } catch (e) { say('Select the text and copy it.'); } }
  }
  function render() {
    if (!G) return; var my = ++busy;
    els.dl.disabled = true; els.share.disabled = true;
    var c = document.createElement('canvas');
    try { draw(c, G, S, state); } catch (e) { say("Card didn't render. Even images need a layover. Try again."); return; }
    toBlob(c).then(function (b) {
      if (my !== busy) return;
      lastBlob = b; if (lastUrl) URL.revokeObjectURL(lastUrl); lastUrl = URL.createObjectURL(b);
      var lbl = state.layout === 'number' ? 'Card' : 'Map';
      els.pv.innerHTML = '<img alt="' + lbl + ' preview: ' + S.cnt.countries + ' countries, ' + esc(statLine(S).toLowerCase()) + '" src="' + lastUrl + '">';
      els.dl.disabled = false;
      var f = new File([b], fileName(), { type: 'image/png' });
      els.share.hidden = !canShareFile(f); els.share.disabled = false;
    }, function () { say("Card didn't render. Even images need a layover. Try again."); });
  }
  function share() {
    if (!lastBlob) return;
    var f = new File([lastBlob], fileName(), { type: 'image/png' });
    navigator.share({ files: [f], text: SHARE_TEXT, title: 'My travel map' }).then(function () { say('Sent. Your mutuals have been notified. Emotionally.'); }, function (e) {
      if (e && e.name === 'AbortError') return; saveBlob(lastBlob, fileName()); say("Your browser won't share it, so it downloaded instead.");
    });
  }
  function open(opener) {
    if (!dlg) build();
    els.opener = opener || null;
    S = snapshot(); state.keys = null; renderKeys(); renderText();
    if (!S.cnt.ok) say('Your map is empty so far. Tap a country on the map first.');
    else say('');
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    tab(state.tab);
    els.pv.innerHTML = '<p>Drawing your map…</p>';
    Promise.all([loadGeo(), fontsReady()]).then(function (a) { G = a[0]; render(); }, function () {
      els.pv.innerHTML = '<p>The map shapes did not load. Check your connection and try again.</p>';
    });
  }
  function close() { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); }

  // ---------- the button ----------
  function mount() {
    var fs = document.querySelector('#my-map [data-tll-map="fullscreen"]'); if (!fs || document.querySelector('[data-tll-export="open"]')) return !!fs;
    if (!document.getElementById('tllx-css')) { var st = el('style', { id: 'tllx-css' }); st.textContent = CSS; document.head.appendChild(st); }
    var b = el('button', { type: 'button', class: 'tllx-open', 'data-tll-export': 'open', 'aria-haspopup': 'dialog' }, 'SAVE AND SHARE ↓');
    b.addEventListener('click', function () { open(b); });
    fs.parentNode.insertBefore(b, fs);
    return true;
  }
  function boot() { if (mount()) return; var n = 0, iv = setInterval(function () { if (mount() || ++n > 40) clearInterval(iv); }, 500); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();

  window.TLLMapExport = { open: open, snapshot: snapshot, lists: lists, toText: toText, toCSV: toCSV, draw: draw, loadGeo: loadGeo, version: '1.0.0' };
})();
