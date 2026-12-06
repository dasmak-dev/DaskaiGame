# v5.53: iconos de 16×16 dibujados a mano (esencias de casa, cristal de pureza y mentas), añadidos al final de
# icons/items-px.png y a js/data/gen/itemsPx.js (posición + silueta). No necesita el dataset.
# Uso: python3 tools/atlas/extra553.py
import json, os, re, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
from trace import glyph
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CRYSTAL = [
 '......o.........',
 '.....oho........',
 '....ohhmo.......',
 '...ohhmmdo......',
 '..ohhmmmmdo.....',
 '..ohmmmmmddo....',
 '.ohhmmmmmmddo...',
 '.ohmmmmmmmmddo..',
 '.ommmmmmmmmmdo..',
 '..ommmmmmmmddo..',
 '..ommmmmmmmdo...',
 '...ommmmmmddo...',
 '....ommmmmdo....',
 '.....ommmddo....',
 '......ommdo.....',
 '.......ooo......']
# esencia: cristal con una chispa dentro
ESS = [r[:] for r in CRYSTAL]
LEAF = [
 '...........ooo..',
 '.........oohhgo.',
 '.......oohhggggo',
 '......ohhgggggdo',
 '.....ohggggggddo',
 '....ohgggglgddo.',
 '...ohggggldgddo.',
 '...ogggglddgdo..',
 '..ogggglddddo...',
 '..oggglddddo....',
 '..ogglddddo.....',
 '..ogldddoo......',
 '.olddooo........',
 'olloo...........',
 'oo..............',
 '................']
def paint(rows, pal):
    im = Image.new('RGBA', (16, 16), (0, 0, 0, 0)); px = im.load()
    for y, r in enumerate(rows):
        for x, c in enumerate(r):
            if c in pal: px[x, y] = pal[c]
    return im
def hexc(h, a=255): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (a,)
def shade(h, k):
    r, g, b, a = hexc(h)
    f = (lambda v: int(v + (255 - v) * k)) if k > 0 else (lambda v: int(v * (1 + k)))
    return (f(r), f(g), f(b), 255)
def crystal(col, spark=True):
    pal = {'o': shade(col, -0.7), 'h': shade(col, 0.55), 'm': hexc(col), 'd': shade(col, -0.35)}
    im = paint(CRYSTAL, pal)
    if spark:
        px = im.load()
        for (x, y) in [(6, 6), (6, 7), (6, 8), (5, 7), (7, 7)]: px[x, y] = (255, 255, 240, 255)
    return im
def leaf(col, spark=False):
    im = paint(LEAF, {'o': shade(col, -0.7), 'h': shade(col, 0.5), 'g': hexc(col), 'd': shade(col, -0.35), 'l': shade(col, 0.7)})
    if spark:
        px = im.load()
        for (x, y) in [(3, 2), (2, 3), (3, 3), (4, 3), (3, 4)]: px[x, y] = (255, 250, 200, 255)
    return im
NEW = {
  'esencia_luz': crystal('#f2b705'), 'esencia_oscuridad': crystal('#8b5cf6'), 'esencia_agua': crystal('#0ea5e9'),
  'esencia_fuego': crystal('#f97316'), 'esencia_tierra': crystal('#65a30d'), 'cristal_pureza': crystal('#cbd5e1', False),
  'menta': leaf('#34d399'), 'menta_caprichosa': leaf('#a3e635', True),
}
GEN = os.path.join(ROOT, 'js', 'data', 'gen', 'itemsPx.js'); SHEET = os.path.join(ROOT, 'icons', 'items-px.png')
src = open(GEN, encoding='utf-8').read()
ids = json.loads(re.search(r'ids: (\{.*?\}),', src).group(1))
gl_m = re.search(r'glyphs: (\{.*\}) \};', src, re.S); glyphs = json.loads(gl_m.group(1))
sheet = Image.open(SHEET).convert('RGBA'); cols = sheet.size[0] // 16
short = lambda d: re.sub(r'(\d+\.\d)\d', r'\1', d)
for iid, im in NEW.items():
    i = ids.get(iid)
    if i is None: i = max(ids.values()) + 1; ids[iid] = i
    rows = sheet.size[1] // 16
    if i >= cols * rows:
        big = Image.new('RGBA', (sheet.size[0], sheet.size[1] + 16), (0, 0, 0, 0)); big.paste(sheet, (0, 0)); sheet = big
    x, y = (i % cols) * 16, (i // cols) * 16
    sheet.paste(Image.new('RGBA', (16, 16), (0, 0, 0, 0)), (x, y)); sheet.paste(im, (x, y))
    glyphs[iid] = short(glyph(im))
    im.resize((128, 128), Image.NEAREST).save('/home/claude/scratch/px/%s.png' % iid) if os.path.isdir('/home/claude/scratch/px') else None
sheet.save(SHEET, optimize=True)
rowsN = sheet.size[1] // 16
src = src[:gl_m.start(1)] + json.dumps(glyphs, separators=(',', ':')) + src[gl_m.end(1):]  # primero (con las posiciones originales)
src = re.sub(r"src: 'icons/items-px.png\?v=\d+'", "src: 'icons/items-px.png?v=553'", src)
src = re.sub(r'rows: \d+', 'rows: %d' % rowsN, src, count=1)
src = re.sub(r'ids: \{.*?\},', lambda m: 'ids: %s,' % json.dumps(ids, separators=(',', ':')), src, count=1)
open(GEN, 'w', encoding='utf-8').write(src)
print('ok', len(ids), rowsN)
