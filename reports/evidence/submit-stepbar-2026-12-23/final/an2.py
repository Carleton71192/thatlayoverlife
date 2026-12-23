# pixel analysis of the f2 crops (2x PNG). usage: an2.py 1440f|390t
import json, sys
from collections import Counter
import numpy as np
from PIL import Image
cn = sys.argv[1]; D = '/tmp/claude-0/s/447280863318/scratchpad/dec23/final/'
R = json.load(open(D + 'out/f2-%s.json' % cn)); S = R['shots']
img = lambda n: np.asarray(Image.open(D + 'shots/f2-%s-%s.png' % (cn, n)).convert('RGB')).astype(int)
hexc = lambda c: '#%02X%02X%02X' % tuple(c)
out = {'cfg': cn}
def diff(a, b):
    if S[a]['clip'] != S[b]['clip']: return {'err': 'clips differ', 'a': S[a]['clip'], 'b': S[b]['clip']}
    A, B = img(a), img(b)
    if A.shape != B.shape: return {'err': 'shapes differ'}
    m = (A != B).any(axis=2); return {'differ': int(m.sum()), 'of': int(m.size), 'maxChannelDiff': int(np.abs(A - B).max())}
out['b'] = {}
for st in ['step1', 'step2', 'step3']:
    out['b'][st] = {'before_vs_final': diff(st + '-before', st + '-final'), 'alt_vs_final': diff(st + '-alt', st + '-final'), 'before_vs_alt': diff(st + '-before', st + '-alt')}
out['b']['noise step1 before_vs_before2'] = diff('step1-before', 'step1-before2')
def paint(n):  # painted rows through the middle column of part 1, in a fixed window of 8 px above the line top to 8 px below the line bottom
    A = img(n); g = S[n]['geo']; c = S[n]['clip']; s0 = g['segs'][0]; x = int(round((s0['line'][0] + s0['line'][2] / 2 - c['x']) * 2)); col = A[:, x, :]; paper = col[2]
    lt = (s0['line'][1] - c['y']) * 2; lb = lt + s0['line'][3] * 2
    rows = [int(r) for r in np.where((np.abs(col - paper) > 12).any(axis=1))[0] if lt - 16 <= r <= lb + 16]
    full = [r for r in rows if (np.abs(col[r] - col[rows[len(rows) // 2]]) <= 2).all()] if rows else []
    return {'paintedRows2x': len(rows), 'fullColorRows2x': len(full), 'color': hexc(col[rows[len(rows) // 2]]) if rows else None, 'firstRowFromLineTopPx': (rows[0] - lt) / 2 if rows else None, 'paper': hexc(paper), 'boxHeightPx': s0['box'][3], 'cssLinePx': s0['line'][3]}
out['paint'] = {n: paint(n) for n in ['step1-before', 'step1-final', 'step1-alt', 'step2-final', 'step3-final']}
def ring(f, r):
    if S[f]['clip'] != S[r]['clip']: return {'err': 'clips differ'}
    A, B = img(f), img(r); m = (A != B).any(axis=2); g = S[f]['geo']; c = S[f]['clip']; sg = g['segs'][1]
    o = {'focus': S[f]['focus'], 'changedPixels': int(m.sum())}
    if not m.any(): o['indicator'] = 'none'; return o
    ys, xs = np.where(m); x0, x1, y0, y1 = xs.min() / 2 + c['x'], (xs.max() + 1) / 2 + c['x'], ys.min() / 2 + c['y'], (ys.max() + 1) / 2 + c['y']
    L = sg['line']; Bx = sg['box']
    o['bboxPx'] = [float(x0), float(y0), float(x1 - x0), float(y1 - y0)]
    o['outsideLine'] = {'left': round(L[0] - x0, 2), 'top': round(L[1] - y0, 2), 'right': round(x1 - (L[0] + L[2]), 2), 'bottom': round(y1 - (L[1] + L[3]), 2)}
    o['outsideButtonBox'] = {'left': round(Bx[0] - x0, 2), 'top': round(Bx[1] - y0, 2), 'right': round(x1 - (Bx[0] + Bx[2]), 2), 'bottom': round(y1 - (Bx[1] + Bx[3]), 2)}
    o['linePx'] = L; o['buttonBoxPx'] = Bx
    cols = Counter(map(tuple, A[m])); o['colors'] = [(hexc(k), v) for k, v in cols.most_common(4)]
    # ring thickness on the top edge through the middle column of part 2
    xm = int(round((L[0] + L[2] / 2 - c['x']) * 2)); col = m[:, xm]; rows = np.where(col)[0]; runs = []
    for r_ in rows:
        if runs and r_ == runs[-1][1] + 1: runs[-1][1] = r_
        else: runs.append([r_, r_])
    o['midColumnRuns'] = [{'fromLineTopPx': round(a / 2 + c['y'] - L[1], 2), 'thickPx': (b - a + 1) / 2, 'color': hexc(A[(a + b) // 2, xm])} for a, b in runs]
    eb = g['eb']; o['reachesEyebrowBox'] = bool(y0 < eb[1] + eb[3]); o['eyebrowBottomPx'] = eb[1] + eb[3]
    return o
out['ring'] = {}
for name, f, r in [('d before', 'focus2-before', 'rest-before'), ('d alt', 'focus2-alt', 'rest-alt'), ('d final', 'focus2-final', 'rest-final'),
                   ('e order alt', 'order-focus2-alt', 'rest-alt'), ('e order final', 'order-focus2-final', 'rest-final'), ('e restored final', 'order-restored-focus2-final', 'rest-final'),
                   ('f nolayer before', 'nolayer-focus2-before', 'nolayer-rest-before'), ('f nolayer alt', 'nolayer-focus2-alt', 'nolayer-rest-alt'), ('f nolayer final', 'nolayer-focus2-final', 'nolayer-rest-final'),
                   ('x bare before', 'bare-focus2-before', 'rest-before'), ('x bare final', 'bare-focus2-final', 'rest-final')]:
    out['ring'][name] = ring(f, r)
out['d no ring after click (final, step 2: after-click crop vs rest crop)'] = diff('final-after-click-part2', 'step2-final')
out['d ring equal: order final vs normal final'] = diff('order-focus2-final', 'focus2-final')
out['d ring equal: alt vs final (normal order)'] = diff('focus2-alt', 'focus2-final')
# c. grid and controls
G = R['grid']; C = R['controls']; out['c'] = {}
for st in ['step1', 'step2', 'step3']:
    b, f = G[st + '-before'], G[st + '-final']; n = len(b['pts']); ch = Counter(); lost = 0
    for x, y in zip(b['pts'], f['pts']):
        if x != y:
            ch[x + ' -> ' + y] += 1
            if not y.startswith('button.tllst-seg'): lost += 1
    segB = sum(1 for p in b['pts'] if p.startswith('button.tllst-seg')); segF = sum(1 for p in f['pts'] if p.startswith('button.tllst-seg'))
    ctlB = Counter(p for p in b['pts'] if p.endswith('|control') and not p.startswith('button.tllst-seg')); ctlF = Counter(p for p in f['pts'] if p.endswith('|control') and not p.startswith('button.tllst-seg'))
    out['c'][st] = {'gridPoints': n, 'pointsOnStepButtons': [segB, segF], 'changed': dict(ch), 'changedToSomethingElseThanAStepButton': lost, 'otherControlsInGrid': [dict(ctlB), dict(ctlF)],
                    'controlsProbed': len(C[st + '-before']), 'controlProbesEqual': C[st + '-before'] == C[st + '-final'], 'controlsNotHitAtCenter': [l for l in C[st + '-final'] if not l.split(': ')[1].startswith('self')]}
out['acts'] = {k: ['part %d %+d px: %s -> %s, click target %s, under %s' % (a['part'], a['dy'], a['from'], a['to'], a['clickTarget'], a['under']) + (', invalid field focused %s' % a['invalidFocused'] if 'invalidFocused' in a else '') + (', focus-visible %s' % a['focus'].get('focusVisible') if a['focus'].get('focusVisible') is not None else '') for a in v] for k, v in R['acts'].items()}
out['kb'] = {'shiftTabFromFirstField': R['kb']['backSeq'], 'elementBeforeBar': R['kb']['beforeBar'], 'tabForward': [(x.get('active'), x.get('focusVisible'), x.get('button'), x.get('line'), x.get('buttonShadow')) for x in R['kb']['forward']], 'keys': ['%s on part %d: %s -> %s (focus stays on %s, focus-visible %s)' % (k['key'], k['part'], k['from'], k['to'], k['focus'].get('active'), k['focus'].get('focusVisible')) for k in R['kb']['keys']]}
out['order'] = R['order']; out['fallbackRules'] = R['fallbackRules']; out['fallbackHadChars'] = R['fallbackHad']; out['extraRemoved'] = R['extraRemoved']
out['anc'] = R['anc']; out['media'] = R['media']; out['errs'] = R['errs']; out['consoleErrorLines'] = len(R['cons']); out['nonGet'] = R['nonGetReqs']; out['stats'] = R['stats']; out['scrollWidth'] = R['sw']
json.dump(out, open(D + 'out/an2-%s.json' % cn, 'w'), indent=1); print(json.dumps(out, indent=1))
