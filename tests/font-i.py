# Rakkas'ta eksik olan buyuk noktali I (U+0130) harfini kendi parcalarindan ekler. Bir kez calistirildi.
import sys
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.transformPen import TransformPen
f = TTFont(sys.argv[1]); gs = f.getGlyphSet(); cmap = f.getBestCmap(); I, i = cmap[0x49], cmap[0x69]
def contours(n):
    p = DecomposingRecordingPen(gs); gs[n].draw(p); out, c = [], []
    for op in p.value:
        c.append(op)
        if op[0] in ('closePath', 'endPath'): out.append(c); c = []
    return out
def bounds(cs):
    b = BoundsPen(gs)
    for c in cs:
        for o, a in c: getattr(b, o)(*a)
    return b.bounds
cs = contours(i); dot = max(cs, key=lambda c: bounds([c])[1]); body = contours(I); db, bb = bounds([dot]), bounds(body)
stem = bounds([c for c in cs if c is not dot]); dx = (bb[0] + bb[2]) / 2 - (db[0] + db[2]) / 2; dy = bb[3] + (db[1] - stem[3]) - db[1]
def draw(pen):
    t = TransformPen(pen, (1, 0, 0, 1, dx, dy))
    for c in body:
        for o, a in c: getattr(pen, o)(*a)
    for o, a in dot: getattr(t, o)(*a)
name = 'Idotaccent'; adv = f['hmtx'][I]; order = f.getGlyphOrder()
if 'glyf' in f:
    from fontTools.pens.ttGlyphPen import TTGlyphPen
    p = TTGlyphPen(None); draw(p); f['glyf'][name] = p.glyph()
else:
    from fontTools.pens.t2CharStringPen import T2CharStringPen
    top = f['CFF '].cff.topDictIndex[0]; p = T2CharStringPen(adv[0], None); draw(p); s = p.getCharString(top.Private, top.GlobalSubrs)
    top.CharStrings.charStringsIndex.append(s); top.CharStrings.charStrings[name] = len(top.CharStrings.charStringsIndex) - 1; top.charset.append(name)
f.setGlyphOrder(order if name in order else order + [name]); f['hmtx'][name] = adv
for t in f['cmap'].tables:
    if t.isUnicode(): t.cmap[0x130] = name
f.flavor = 'woff2'; f.save(sys.argv[1]); print('eklendi', bb, db, dx, dy)
