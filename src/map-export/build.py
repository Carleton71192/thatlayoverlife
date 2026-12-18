"""Builds tll-map-export-v1.js from tll-map-export.src.js: fills in the ISO numeric -> alpha-2 table.
Run: python3 src/map-export/build.py  (needs: pip install pycountry)"""
import pycountry, pathlib
here = pathlib.Path(__file__).parent
table = ''.join(c.numeric + c.alpha_2 for c in sorted(pycountry.countries, key=lambda c: c.numeric)) + '900XK'
src = (here / 'tll-map-export.src.js').read_text()
assert src.count("'A2TABLE'") == 1
(here / 'tll-map-export-v1.js').write_text(src.replace("'A2TABLE'", "'" + table + "'"))
print('built', len(table) // 5, 'codes')
