# usage: python3 px.py  -> out/px.json. Where do the window screenshots differ? (bounding box of differing pixels, against the boxes that are allowed to differ)
import json, os
from PIL import Image, ImageChops
B = os.path.dirname(os.path.abspath(__file__)); PX = os.path.join(B, 'shots', 'px')
P = json.load(open(os.path.join(B, 'out', 'p-pinned.json'))); out = {'pinned': {}, 'swipe': {}}
def bbox(a, b):
    ia = Image.open(os.path.join(PX, a)).convert('RGB'); ib = Image.open(os.path.join(PX, b)).convert('RGB')
    if ia.size != ib.size: return {'size': [ia.size, ib.size]}
    d = ImageChops.difference(ia, ib); bb = d.getbbox()
    n = sum(1 for p in d.getdata() if p != (0, 0, 0)) if bb else 0
    return {'bbox': list(bb) if bb else None, 'pixels': n, 'size': list(ia.size)}
for vid in ['1440x900', '1920x1080']:
    r = []
    for i, dy in enumerate([0, 500]):
        j = P[vid]['jump'][i]; span = [x for x in j if x['tag'] == 'SPAN'][0]; a = [x for x in j if x['tag'] == 'A' and x['shown']]
        d = bbox('pinned-%s-B-%d.png' % (vid, dy), 'pinned-%s-F-%d.png' % (vid, dy)); dj = bbox('pinned-%s-J-%d.png' % (vid, dy), 'pinned-%s-F-%d.png' % (vid, dy)); dr = bbox('pinned-%s-R-%d.png' % (vid, dy), 'pinned-%s-F-%d.png' % (vid, dy))
        sx, sy, sw, sh = span['rect']; bb = d['bbox']
        inside = bool(bb) and bb[0] >= sx - 1 and bb[1] >= sy - 1 and bb[2] <= sx + sw + 1 and bb[3] <= sy + sh + 1
        r.append({'scroll': dy, 'B_vs_F': d, 'J_vs_F': dj, 'R_vs_F': dr, 'jumpSpanBox': span['rect'], 'jumpLinkBox': a[0]['rect'] if a else None, 'diffInsideJumpSpan': inside})
    out['pinned'][vid] = r
for vid in ['390', '768', '1280x720']:
    out['swipe'][vid] = {'B_vs_F': bbox('swipe-%s-B.png' % vid, 'swipe-%s-F.png' % vid), 'J_vs_F': bbox('swipe-%s-J.png' % vid, 'swipe-%s-F.png' % vid), 'R_vs_F': bbox('swipe-%s-R.png' % vid, 'swipe-%s-F.png' % vid), 'F2_vs_F': bbox('swipe-%s-F2.png' % vid, 'swipe-%s-F.png' % vid), 'B_vs_J': bbox('swipe-%s-B.png' % vid, 'swipe-%s-J.png' % vid)}
json.dump(out, open(os.path.join(B, 'out', 'px.json'), 'w'), indent=1); print(json.dumps(out, indent=1))
