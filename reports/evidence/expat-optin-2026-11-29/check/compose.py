"""Compose test copies of the saved www pages with the after blocks swapped in (read only; writes to OUT, outside the repo,
because the saved pages carry member placeholders). Usage: python3 -I compose.py SAVED_DIR EVIDENCE_DIR OUT_DIR"""
import os, sys
saved, ev, out = sys.argv[1:4]
os.makedirs(out, exist_ok=True)
def rd(p): return open(p, encoding='utf-8').read()
def swap(html, block):
    b, a = rd(os.path.join(ev, block, 'before.html')).strip(), rd(os.path.join(ev, block, 'after.html')).strip()
    assert html.count(b) == 1, block + ': before not found exactly once'
    return html.replace(b, a)
plan = {'edit-profile': ['edit-profile-dirs-4080e4be', 'edit-profile-footer'], 'for-expats': ['for-expats-head', 'for-expats-footer'], 'account': ['account-footer']}
for page, blocks in plan.items():
    html = rd(os.path.join(saved, page + '-www.thatlayover.life.html'))
    open(os.path.join(out, page + '.before.html'), 'w', encoding='utf-8').write(html)
    for b in blocks: html = swap(html, b)
    open(os.path.join(out, page + '.after.html'), 'w', encoding='utf-8').write(html)
    print(page, 'ok', len(html))
