"""stepbar analysis: before vs after (and alt) from out/<cfg>.json and the PNG crops. Prints a plain report."""
import json, os, sys
from PIL import Image
B = os.path.dirname(os.path.abspath(__file__))
def ld(c):
    p = os.path.join(B, 'out', c + '.json')
    return json.load(open(p)) if os.path.exists(p) else None
def moves(a, b, skipseg=True):
    ka, kb = set(a), set(b); n = 0; worst = (0, ''); over = []
    for k in ka & kb:
        if skipseg and 'tllst-seg' in k.split('>')[-1]: continue
        n += 1
        d = max(abs(a[k][i] - b[k][i]) for i in range(4))
        if d > worst[0]: worst = (d, k)
        if d > 1: over.append((round(d, 2), k, a[k][:4], b[k][:4]))
    return n, worst, over, sorted(ka - kb), sorted(kb - ka)
def rgb(s): return s.replace('rgb(', '').replace(')', '')
def painted(png, crop, seg, dpr, colors, bar):
    """the painted line at the segment's center column: device rows near the expected place that carry a bar color"""
    im = Image.open(png).convert('RGB'); W, H = im.size
    x = int(round((seg['line'][0] + seg['line'][2] / 2 - crop['docx']) * dpr))
    y0 = (seg['line'][1] - round(bar[1]) + 20) * dpr; y1 = y0 + seg['line'][3] * dpr
    rows = [y for y in range(max(0, int(y0) - 10), min(H, int(y1) + 10)) if im.getpixel((x, y)) in colors]
    if not rows: return None
    lx = int(round((seg['line'][0] - crop['docx']) * dpr)); corner = im.getpixel((lx, rows[0]))
    return {'top_css': (rows[0] - y0) / dpr, 'thick_css': len(rows) / dpr, 'contiguous': rows[-1] - rows[0] + 1 == len(rows), 'corner_px': corner, 'color': im.getpixel((x, (rows[0] + rows[-1]) // 2))}
COL = {(237, 230, 218), (6, 122, 121), (10, 11, 20)}
def report(bc, ac):
    b, a = ld(bc), ld(ac)
    if not b or not a: print('missing', bc, ac); return
    print('\n==== %s  vs  %s ====' % (bc, ac))
    print('pointer coarse:', b['mq']['coarse'], a['mq']['coarse'], ' dpr', a['mq']['dpr'])
    for nm in ['sig1', 'sig1filled', 'sig2', 'sig3']:
        n, worst, over, onlyb, onlya = moves(b[nm], a[nm])
        inform = sum(1 for k in b[nm] if b[nm][k][4])
        print('%-10s elements compared %d (in the form: %d), max move %.2f px (%s), over 1 px: %d, only before %d, only after %d' % (nm, n, inform, worst[0], worst[1][-60:], len(over), len(onlyb), len(onlya)))
        for o in over[:8]: print('    ', o)
        for k in (onlyb[:5] + onlya[:5]): print('     only one side:', k)
    for nm in ['bar1', 'bar2', 'bar3']:
        for side, r in (('before', b), ('after ', a)):
            x = r[nm]
            print(nm, side, x['eb'], '| track', x['track'], '| below', x['below'][1] if x['below'] else None)
            for s in x['segs']:
                print('      %-16s box %s margin %s  line %s  color %s radius %s  transition %s' % (s['cls'], s['box'], s['margin'], s['line'], rgb(s['lineBg']), s['lineRadius'], s['transition']))
    for nm in ['hit1', 'hit2', 'hit3', 'hit2natural']:
        for side, r in (('before', b), ('after ', a)):
            h = r[nm]
            print(nm, side, 'band', h['band'], 'eyebrow text overlap %.2f px' % h['eyebrowText']['overlapWithBandPx'])
            for s in h['segs']:
                rr = s['rows']
                print('      seg%d hit rows (px from line center): left %s..%s  center %s..%s (%.1f px)  right %s..%s  other elements in +-30: %s' % (s['i'], rr['l']['hitFrom'], rr['l']['hitTo'], rr['c']['hitFrom'], rr['c']['hitTo'], rr['c']['px'], rr['r']['hitFrom'], rr['r']['hitTo'], rr['c']['others']))
            print('      under the hit area:', {k: v for k, v in h['under'].items()})
            print('      interactive elements within 60 px of the band:', h['near'])
            print('      nearest interactive element above / below the band:', h.get('nearest'))
    for side, r in (('before', b), ('after ', a)):
        print(side, 'click 15 px above:', r['click15above'], 'center:', r.get('clickCenter'), '| scroll after go:', r['scrollAfterGo'])
        f = r['fadeTo2']; mids = [x for x in f if x[1] not in (f[0][1], f[-1][1]) or x[2] not in (f[0][2], f[-1][2])]
        print('      fade samples %d, first %s, last %s, in-between colors seen: %d (e.g. %s)' % (len(f), f[0], f[-1], len(mids), mids[len(mids) // 2] if mids else None))
        print('      focus', r['focus'], '| Enter on 3:', r['enterOn3'], '| Space on 1:', r['spaceOn1'], '| after pointer click:', r['afterPointerFocus'])
        print('      local draft keys', r['local'], '| autosave', r.get('autosave'))
        print('      overflow start/end', r['overflow1'], r['overflowEnd'], '| cls', r['cls'], '| page errors', r['errs'], '| console errors', len(r['cons']), '| non-GET', r['nonGet'], '| hosts', r['hosts'])
    # painted pixels
    for st, nm in (('step1', 'bar1'), ('step2', 'bar2'), ('step3', 'bar3')):
        for side, r, c in (('before', b, bc), ('after ', a, ac)):
            png = os.path.join(B, 'shots', c + '-' + st + '.png')
            if not os.path.exists(png): continue
            x = r[nm]; dpr = r['mq']['dpr']; im = Image.open(png)
            crop = {'docx': max(0, round(x['barRect'][0]) - 16)}
            res = []
            for s in x['segs']:
                p = painted(png, crop, s, dpr, COL, x['barRect']); res.append(p)
            # y of the line relative to the crop top: crop top = bar top - 20
            print('pixels', st, side, [(p and ('offset %.1f thick %.1f color %s corner %s' % (p['top_css'], p['thick_css'], p['color'], p['corner_px']))) for p in res])
    # pixel diff of the step crops
    for st in ('step1', 'step2', 'step3', 'focus'):
        pb, pa = os.path.join(B, 'shots', bc + '-' + st + '.png'), os.path.join(B, 'shots', ac + '-' + st + '.png')
        if os.path.exists(pb) and os.path.exists(pa):
            A, C = Image.open(pb).convert('RGB'), Image.open(pa).convert('RGB')
            if A.size != C.size: print('crop', st, 'sizes differ', A.size, C.size); continue
            pa_, pc_ = A.load(), C.load(); n = 0; ys = set()
            for y in range(A.size[1]):
                for xx in range(A.size[0]):
                    if pa_[xx, y] != pc_[xx, y]: n += 1; ys.add(y)
            print('crop %s: %d of %d device pixels differ; rows %s..%s (device px, crop %s)' % (st, n, A.size[0] * A.size[1], min(ys) if ys else None, max(ys) if ys else None, A.size))
for bc, ac in [('before-1440-fine', 'after-1440-fine'), ('before-390-coarse', 'after-390-coarse'), ('before-1440-fine', 'alt-1440-fine'), ('before-390-coarse', 'alt-390-coarse'), ('before-390-fine-lite', 'after-390-fine-lite'), ('before-1440-coarse-lite', 'after-1440-coarse-lite')]:
    if len(sys.argv) > 1 and sys.argv[1] not in (bc + ac): continue
    report(bc, ac)
