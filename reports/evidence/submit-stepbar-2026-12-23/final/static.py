# static checks of after-final.html against before.html and after-alt.html
import hashlib, re, difflib, json
E = '/home/user/thatlayoverlife/reports/evidence/submit-stepbar-2026-12-23/'
R = lambda f: open(E + f, encoding='utf8', newline='').read()
b, a, f = R('before.html'), R('after-alt.html'), R('after-final.html')
live = open('/home/user/thatlayoverlife/reports/evidence/release-home-ux-2026-12-01-live/submit.html', encoding='utf8', newline='').read()
sha = lambda s: hashlib.sha256(s.encode()).hexdigest()
out = {}
out['before_in_saved_page'] = live.count(b)
out['chars'] = {'before': len(b), 'after-alt': len(a), 'after-final': len(f)}
out['bytes'] = {'before': len(b.encode()), 'after-alt': len(a.encode()), 'after-final': len(f.encode())}
out['sha256'] = {'before': sha(b), 'after-alt': sha(a), 'after-final': sha(f)}
scr = lambda s: re.findall(r'<script\b[^>]*>([\s\S]*?)</script>', s)
out['scripts'] = {k: [(len(x), sha(x)) for x in scr(v)] for k, v in (('before', b), ('after-alt', a), ('after-final', f))}
out['script_equal'] = scr(b) == scr(a) == scr(f)
for pat in ['data-ms-', 'name=', 'id=', 'aria-']:
    out['count ' + pat] = [b.count(pat), a.count(pat), f.count(pat)]
ST = re.compile(r'(<style id="tll-form-steps-v2">)([\s\S]*?)(</style>)')
mb, ma, mf = ST.search(b), ST.search(a), ST.search(f)
out['outside_style_equal_to_before'] = (f[:mf.start(2)] == b[:mb.start(2)]) and (f[mf.end(2):] == b[mb.end(2):])
out['outside_style_equal_to_alt'] = (f[:mf.start(2)] == a[:ma.start(2)]) and (f[mf.end(2):] == a[ma.end(2):])
la, lf = ma.group(2).split('\n'), mf.group(2).split('\n')
out['style_lines'] = [len(la), len(lf)]
out['changed_lines'] = [i for i in range(len(la)) if la[i] != lf[i]] if len(la) == len(lf) else 'line count differs'
# the same rules with the comment stripped
strip = lambda s: re.sub(r'/\*[\s\S]*?\*/', '', s)
da = [l for l in strip(ma.group(2)).split('\n')]; df = [l for l in strip(mf.group(2)).split('\n')]
out['css_lines_changed_without_comments'] = [(x, y) for x, y in zip(da, df) if x != y]
# selector ancestor: every .tllst-seg in the block's markup is inside .tllst-track
m = re.search(r"bar\.innerHTML='(.*?)';", f)
html = m.group(1)
t0 = html.index('<div class="tllst-track">'); t1 = html.rindex('</div>')
segs = [x.start() for x in re.finditer(r'class="tllst-seg"', html)]
out['segs_in_markup'] = len(segs); out['segs_inside_track'] = sum(1 for s in segs if t0 < s < t1)
out['other_places_that_create_seg'] = len(re.findall(r"createElement\('button'\)", f))
out['under_50000'] = len(f) < 50000
print(json.dumps(out, indent=1))
print('\n'.join(difflib.unified_diff(a.split('\n'), f.split('\n'), 'after-alt.html', 'after-final.html', lineterm='', n=0)))
json.dump(out, open('out/static.json', 'w'), indent=1)
