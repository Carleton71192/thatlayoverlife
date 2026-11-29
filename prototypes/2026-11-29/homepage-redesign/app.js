/* Homepage redesign mock-up (29 Nov 2026). Vanilla JS, no dependencies.
   Story cards, country search with quick picks, the map preview, and a newsletter form that never sends. */
(function () {
  var SITE = 'https://www.thatlayover.life';
  var ALL = window.TLL_STORIES || [];
  var FEATURED = ['sort-sol-black-sun-denmark', 'pantanal-glimmers-in-the-wild', 'antarctica-marathon',
    'mexico-holy-mole-teotihuacan-cenotes-pink-lagoons', 'balkans-ev-road-trip-twelve-countries', 'aruba-curacao-dushi-detour'];
  var MAX = 9;

  /* Extra words a reader might type for a place. Only true geography. */
  var ALIASES = {
    balkans: ['croatia', 'bosnia', 'montenegro', 'kosovo', 'serbia', 'albania', 'north macedonia', 'bulgaria'],
    'united states': ['oregon', 'maine', 'texas', 'arizona', 'louisiana', 'usa'],
    usa: ['oregon', 'maine', 'texas', 'arizona', 'louisiana'],
    america: ['oregon', 'maine', 'texas', 'arizona', 'louisiana', 'usa'],
    turkey: ['turkiye'],
    holland: ['netherlands']
  };

  function fold(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim(); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function tag(place) { var p = place.split(','); return p[p.length - 1].trim(); }

  function matches(story, q) {
    var place = fold(story.place);
    var terms = [q].concat(ALIASES[q] || []);
    return terms.some(function (t) { return place.indexOf(t) >= 0; });
  }

  /* Placeholder covers: a calm gradient per country, the same every time. */
  var PALETTES = [['#05605F', '#7FC8C0'], ['#B3264A', '#F4A7B5'], ['#1A1A1A', '#8A8F98'], ['#7A4A12', '#F6C453'], ['#2E4A86', '#9FC1F0'], ['#3F6B2A', '#B9DB8F']];
  function palette(name) { var h = 0; for (var i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0; return PALETTES[h % PALETTES.length]; }

  function card(s) {
    var country = tag(s.place), pal = palette(country);
    var author = s.founder ? 'Nancy Carleton' : 'A TLL traveler';
    var initials = s.founder ? 'NC' : 'TLL';
    var mins = s.min ? s.min + ' min read' : '';
    return '<li class="h-full">' +
      '<a href="' + SITE + '/stories/' + esc(s.slug) + '" class="group flex h-full flex-col overflow-hidden rounded-3xl border-2 border-ink bg-white no-underline text-ink hover:-translate-y-0.5 transition-transform">' +
        '<div class="relative aspect-[16/10] border-b-2 border-ink" style="background:linear-gradient(135deg,' + pal[0] + ',' + pal[1] + ')" aria-hidden="true">' +
          '<svg viewBox="0 0 160 100" preserveAspectRatio="none" class="absolute inset-0 h-full w-full"><path d="M0 70 Q40 55 80 68 T160 62 V100 H0Z" fill="#FAF8F5" fill-opacity=".35"/><path d="M0 82 Q50 72 100 84 T160 80 V100 H0Z" fill="#FAF8F5" fill-opacity=".45"/></svg>' +
          '<span class="absolute bottom-3 right-3 rounded-full bg-paper px-3 py-1 text-base font-bold border-2 border-ink">Cover photo</span>' +
        '</div>' +
        '<div class="flex flex-1 flex-col p-6">' +
          '<div class="flex flex-wrap items-center gap-3">' +
            '<span class="rounded-full bg-ink px-3 py-1 text-base font-bold text-white">' + esc(country) + '</span>' +
            (mins ? '<span class="text-base font-bold">' + mins + '</span>' : '') +
          '</div>' +
          '<h3 class="mt-4 text-2xl font-extrabold leading-snug group-hover:underline underline-offset-4">' + esc(s.title) + '</h3>' +
          '<p class="mt-2 text-lg">' + esc(s.place) + '</p>' +
          '<div class="mt-auto pt-5 flex items-center gap-3">' +
            '<span class="grid h-12 w-12 shrink-0 place-items-center rounded-full ' + (s.founder ? 'bg-rose' : 'bg-teal') + ' text-base font-bold text-white" aria-hidden="true">' + initials + '</span>' +
            '<span class="text-lg font-bold">' + author + '</span>' +
          '</div>' +
        '</div>' +
      '</a></li>';
  }

  var grid = document.getElementById('grid'), status = document.getElementById('status'),
    empty = document.getElementById('empty'), emptyQ = document.getElementById('empty-q'),
    input = document.getElementById('q'), pills = [].slice.call(document.querySelectorAll('#pills .pill'));

  function render(raw) {
    var q = fold(raw), list;
    if (!q) {
      list = FEATURED.map(function (slug) { return ALL.filter(function (s) { return s.slug === slug; })[0]; }).filter(Boolean);
      status.textContent = 'Featured stories';
    } else {
      list = ALL.filter(function (s) { return matches(s, q); });
      var n = list.length;
      status.textContent = n ? (n === 1 ? '1 story' : n + ' stories') + ' for “' + raw.trim() + '”' + (n > MAX ? ', showing the first ' + MAX : '') : 'No matches';
      list = list.slice(0, MAX);
    }
    grid.innerHTML = list.map(card).join('');
    empty.classList.toggle('hidden', list.length > 0);
    if (!list.length) emptyQ.textContent = raw.trim();
    pills.forEach(function (p) { p.setAttribute('aria-pressed', String(fold(p.dataset.q) === q)); });
    try {
      var u = new URL(location.href);
      if (q) u.searchParams.set('country', raw.trim()); else u.searchParams.delete('country');
      history.replaceState(null, '', u);
    } catch (e) {}
  }

  var t = null;
  input.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { render(input.value); }, 150); });
  document.getElementById('search').addEventListener('submit', function (e) { e.preventDefault(); clearTimeout(t); render(input.value); status.scrollIntoView({ block: 'nearest' }); });
  pills.forEach(function (p) {
    p.addEventListener('click', function () { input.value = p.dataset.q; render(p.dataset.q); });
  });
  var start = '';
  try { start = new URL(location.href).searchParams.get('country') || ''; } catch (e) {}
  input.value = start;
  render(start);

  /* Map preview: a dotted world at 5 degrees, with pins on places from published stories. */
  var MASK = [ /* coarse land mask: 10 degree rows from 90N to 90S, 36 columns from 180W */
    '............####....................',
    '......#####.####...##...#########...',
    '..#############.#.##################',
    '...#.########....###################',
    '......######.....#################..',
    '......#####......################...',
    '.......###......###############.....',
    '........##......########.##.####....',
    '..........##.....######.....###.....',
    '..........#####....####......#####..',
    '..........#####....#####.......####.',
    '..........####.....###........#####.',
    '..........###......#...........###.#',
    '..........##.......................#',
    '...........#........................',
    '...........##.......................',
    '####################################',
    '####################################'
  ];
  var PINS = [[55.7, 12.6], [54.9, 8.8], [12.2, -69], [-17, -57], [-62.2, -58.9], [19.4, -99.1], [-23.5, -46.6], [-3.1, 37.4],
    [28, 86.9], [21, 105.8], [38.7, -9.1], [-41.7, 171.6], [-8.3, 115.1], [41, 29], [-51, -73], [42.4, 19.3], [25.3, 51.5]];
  var svg = document.getElementById('mapsvg');
  if (svg) {
    var out = '';
    for (var r = 0; r < 36; r++) {
      for (var c = 0; c < 72; c++) {
        var row = MASK[Math.floor(r / 2)] || '', land = row.charAt(Math.floor(c / 2)) === '#';
        out += '<circle cx="' + (c * 5 + 2.5) + '" cy="' + (r * 5 + 2.5) + '" r="' + (land ? 1.6 : 0.7) + '" fill="' + (land ? '#1A1A1A' : '#C9C2B6') + '"/>';
      }
    }
    PINS.forEach(function (p) {
      var x = p[1] + 180, y = 90 - p[0];
      out += '<circle cx="' + x + '" cy="' + y + '" r="4.2" fill="#B3264A" stroke="#FFFFFF" stroke-width="1.6"/>';
    });
    svg.innerHTML = out;
  }

  /* The Layover Letter: this mock-up never sends anything. */
  var form = document.getElementById('letter'), msg = document.getElementById('letter-msg'), email = document.getElementById('email');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!email.value || !email.checkValidity()) { msg.textContent = 'Please type your email address, for example name@example.com.'; email.focus(); return; }
    msg.textContent = 'This is a preview, so nothing was sent. On the live site, this signs you up.';
  });
})();
