"""Lucide icons (ISC licence, see licenses/lucide.txt) as inline SVG. One stroke width, one style."""
import glob, os, re
SRC = os.environ.get('LUCIDE', '/tmp/w/npm/x-lucide-static-1.97.0.tgz/package/icons')
_c = {}
def body(name):
    if name not in _c:
        s = open(f'{SRC}/{name}.svg').read()
        s = re.sub(r'<!--.*?-->', '', s, flags=re.S)
        _c[name] = re.sub(r'\s*\n\s*', '', re.search(r'<svg[^>]*>(.*)</svg>', s, re.S)[1]).replace(' />', '/>')
    return _c[name]
def ic(name, size=20, cls=''):
    return f'<svg class="ic{" " + cls if cls else ""}" viewBox="0 0 24 24" width="{size}" height="{size}" aria-hidden="true" focusable="false">{body(name)}</svg>'
