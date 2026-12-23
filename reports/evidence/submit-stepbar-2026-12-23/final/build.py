# builds after-final.html from after-alt.html: exactly two CSS changes in the focus rule of style tll-form-steps-v2, plus one comment sentence.
import hashlib, re, sys
E = '/home/user/thatlayoverlife/reports/evidence/submit-stepbar-2026-12-23/'
alt = open(E + 'after-alt.html', encoding='utf8', newline='').read()
OLD_RULE = 'html body .tllst-seg:not(#tll-note *):focus-visible{outline-width:0 !important}'
NEW_RULE = 'html body .tllst-track .tllst-seg:not(#tll-note *):focus-visible{outline-width:0 !important;box-shadow:none !important}'
OLD_C = 'and the line takes over its style, color and offset. */'
NEW_C = 'and the line takes over its style, color and offset. That rule names .tllst-track so it outranks the site rule wherever the site style sits, and it clears any focus shadow on the button. */'
for a in (OLD_RULE, OLD_C):
    assert alt.count(a) == 1, (a, alt.count(a))
out = alt.replace(OLD_RULE, NEW_RULE).replace(OLD_C, NEW_C)
open(E + 'after-final.html', 'w', encoding='utf8', newline='').write(out)
print('alt', len(alt), 'final', len(out), '+', len(out) - len(alt), 'sha256', hashlib.sha256(out.encode()).hexdigest())
