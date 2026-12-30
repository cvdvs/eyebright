"""Builds the Eyebright typeface from regular.txt and bold.txt.

    python3 brand/type/build.py

Needs fontTools (and brotli for the .woff2). The finished fonts are in web/fonts,
so you only run this after changing a letter.

One drawn pixel is 64 units and the em is 16 pixels, so at 16px, 32px and 48px
every drawn pixel lands on whole screen pixels. Those are the only sizes the app uses.
"""
import pathlib
import re
import sys

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

HERE = pathlib.Path(__file__).parent
OUT = HERE.parent.parent / 'web' / 'fonts'
PX, EM, ASCENT, DESCENT = 64, 16, 13, 3

# Accents, drawn once and placed over (or under) a letter.
MARKS = {
    'grave': ['#.', '.#'], 'acute': ['.#', '#.'], 'circumflex': ['.#.', '#.#'], 'caron': ['#.#', '.#.'],
    'tilde': ['.#.#', '#.#.'], 'diaeresis': ['#.#'], 'macron': ['###'], 'breve': ['#.#', '.#.'],
    'ring': ['.#.', '#.#', '.#.'], 'dot': ['#'], 'hungarumlaut': ['.#.#', '#.#.'],
    'cedilla': ['.#', '##'], 'commabelow': ['.#', '#.'], 'ogonek': ['#.', '##'],
}
BELOW = {'cedilla', 'commabelow', 'ogonek'}
ACCENTED = {
    'grave': 'àa èe ìı òo ùu ÀA ÈE ÌI ÒO ÙU',
    'acute': 'áa ée íı óo úu ýy ńn śs źz ćc ÁA ÉE ÍI ÓO ÚU ÝY ŃN ŚS ŹZ ĆC',
    'circumflex': 'âa êe îı ôo ûu ÂA ÊE ÎI ÔO ÛU',
    'caron': 'čc ďd ěe ňn řr šs ťt žz ČC ĎD ĚE ŇN ŘR ŠS ŤT ŽZ',
    'tilde': 'ãa ñn õo ÃA ÑN ÕO',
    'diaeresis': 'äa ëe ïı öo üu ÿy ÄA ËE ÏI ÖO ÜU',
    'macron': 'āa ēe īı ōo ūu ĀA ĒE ĪI ŌO ŪU',
    'breve': 'ăa ğg ĂA ĞG',
    'ring': 'åa ůu ÅA ŮU',
    'dot': 'żz ŻZ İI',
    'hungarumlaut': 'őo űu ŐO ŰU',
    'cedilla': 'çc şs ÇC ŞS',
    'commabelow': 'șs țt ȘS ȚT',
    'ogonek': 'ąa ęe ĄA ĘE',
}
GAP = {'Regular': (1, 1, 4), 'Bold': (1, 1, 4)}  # left space, right space, width of the space


def read(name):
    glyphs, char, base, rows = {}, None, 0, []

    def keep():
        if char is None:
            return
        body = [r for r in rows if r]
        widths = {len(r) for r in body}
        if len(widths) != 1:
            sys.exit(f'{name}: rows of "{char}" differ in length: {sorted(widths)}')
        glyphs[char] = (body, base)

    for line in (HERE / f'{name}.txt').read_text(encoding='utf-8').splitlines():
        head = re.fullmatch(r'= (\S)(?: (-?\d+))?', line)
        if head:
            keep()
            char, base, rows = head[1], int(head[2] or 0), []
        elif char is not None and re.fullmatch(r'[.#]*', line):
            rows.append(line)
    keep()
    return glyphs


def pixels(rows, base):
    """Filled pixels as (column, row above the baseline)."""
    top = base + len(rows) - 1
    return {(x, top - y) for y, row in enumerate(rows) for x, c in enumerate(row) if c == '#'}


BOLD_MARKS = {'tilde': ['.##..##', '##..##.'], 'diaeresis': ['##.##', '##.##'], 'hungarumlaut': ['.##.##', '##.##.']}


def bold_mark(rows):
    """Accents get two-pixel strokes in the bold."""
    wide = [r + '.' for r in rows]
    return [''.join('#' if c == '#' or (i and r[i - 1] == '#') else '.' for i, c in enumerate(r)) for r in wide]


def accented(glyphs, weight):
    out = {}
    for mark, pairs in ACCENTED.items():
        art = MARKS[mark] if weight == 'Regular' else BOLD_MARKS.get(mark) or bold_mark(MARKS[mark])
        for new, old in pairs.split():
            rows, base = glyphs[old]
            body = pixels(rows, base)
            width, high = len(rows[0]), max(y for _, y in body)
            left = (width - len(art[0]) + 1) // 2
            if old == 'ı':
                left = max(0, width - len(art[0]) + (1 if weight == 'Regular' else 0))
            if mark in BELOW:
                low = 0
                put = {(x + left, low - 1 - y) for y, r in enumerate(art) for x, c in enumerate(r) if c == '#'}
            else:
                foot = high + (1 if high >= 9 and len(art) == 3 else 2)
                put = {(x + left, foot + len(art) - 1 - y) for y, r in enumerate(art) for x, c in enumerate(r) if c == '#'}
            both = body | put
            shift = -min(0, min(x for x, _ in both))
            out[new] = ({(x + shift, y) for x, y in both}, max(width, max(x for x, _ in both) + 1 + shift))
    return out


def outline(cells, dx):
    """The outer edges of the filled pixels, joined into closed paths."""
    edges = {}
    for x, y in cells:
        for (nx, ny), a, b in (((x, y + 1), (x, y + 1), (x + 1, y + 1)), ((x + 1, y), (x + 1, y + 1), (x + 1, y)),
                               ((x, y - 1), (x + 1, y), (x, y)), ((x - 1, y), (x, y), (x, y + 1))):
            if (nx, ny) not in cells:
                edges.setdefault(a, []).append(b)
    paths = []
    while edges:
        start = min(edges)
        path, here, came = [start], start, None
        while True:
            options = edges[here]
            if len(options) > 1 and came:
                # Where two pixels meet at a corner, turn right so they stay separate shapes.
                right = (came[1], -came[0])
                pick = next((o for o in options if (o[0] - here[0], o[1] - here[1]) == right), options[0])
            else:
                pick = options[0]
            options.remove(pick)
            if not options:
                del edges[here]
            step = (pick[0] - here[0], pick[1] - here[1])
            if came == step:
                path[-1] = pick
            else:
                path.append(pick)
            here, came = pick, step
            if here == start:
                break
        path.pop()
        if len(path) > 2:
            a, b, c = path[-1], path[0], path[1]
            if (a[0] == b[0] == c[0]) or (a[1] == b[1] == c[1]):
                path.pop(0)
        paths.append([((x + dx) * PX, y * PX) for x, y in path])
    return paths


def build(weight):
    glyphs = read(weight.lower())
    left, right, space = GAP[weight]
    cells = {c: (pixels(*g), len(g[0][0])) for c, g in glyphs.items()}
    cells.update(accented(glyphs, weight))
    names = {c: f'uni{ord(c):04X}' for c in cells}
    order = ['.notdef', 'space', 'nbspace', *names.values()]
    outlines, metrics = {}, {}

    def draw(paths):
        pen = TTGlyphPen(None)
        for p in paths:
            pen.moveTo(p[0])
            for q in p[1:]:
                pen.lineTo(q)
            pen.closePath()
        return pen.glyph()

    box = {(x, y) for x in range(6) for y in range(10)} - {(x, y) for x in range(1, 5) for y in range(1, 9)}
    outlines['.notdef'], metrics['.notdef'] = draw(outline(box, 1)), (8 * PX, PX)
    for n in ('space', 'nbspace'):
        outlines[n], metrics[n] = draw([]), (space * PX, 0)
    for c, (filled, width) in cells.items():
        outlines[names[c]] = draw(outline(filled, left))
        metrics[names[c]] = ((width + left + right) * PX, (min(x for x, _ in filled) + left) * PX)

    fb = FontBuilder(EM * PX, isTTF=True)
    fb.setupGlyphOrder(order)
    fb.setupCharacterMap({32: 'space', 160: 'nbspace', **{ord(c): n for c, n in names.items()}})
    fb.setupGlyf(outlines)
    fb.setupHorizontalMetrics(metrics)
    fb.setupHorizontalHeader(ascent=ASCENT * PX, descent=-DESCENT * PX)
    fb.setupNameTable({
        'familyName': 'Eyebright', 'styleName': weight, 'fullName': f'Eyebright {weight}', 'psName': f'Eyebright-{weight}',
        'uniqueFontIdentifier': f'Eyebright {weight} 1.0', 'version': 'Version 1.000',
        'copyright': 'Drawn for the Eyebright app. MIT License.',
    })
    heavy = weight == 'Bold'
    fb.setupOS2(sTypoAscender=ASCENT * PX, sTypoDescender=-DESCENT * PX, sTypoLineGap=0, usWinAscent=ASCENT * PX, usWinDescent=DESCENT * PX,
                sxHeight=7 * PX, sCapHeight=10 * PX, usWeightClass=700 if heavy else 400, fsSelection=0x20 if heavy else 0x40)
    fb.setupPost()
    fb.font['head'].macStyle = 1 if heavy else 0
    OUT.mkdir(parents=True, exist_ok=True)
    fb.save(OUT / f'eyebright-{weight.lower()}.ttf')
    try:
        fb.font.flavor = 'woff2'
        fb.save(OUT / f'eyebright-{weight.lower()}.woff2')
    except ImportError:
        print('brotli is missing, so no .woff2 this time')
    print(f'{weight}: {len(order)} characters')


for w in ('Regular', 'Bold'):
    build(w)
