"""Латинская версия логотипа Геномед: img/logo.svg → img/logo-latin.svg.

Дуга «С» и лента ДНК — из официального SVG без изменений. Буквы «ГЕНОМЕД» (rect1044 + тень path1161)
заменяются на «GENOMED»: высокая G + капитель ENOMED, шрифт Jost (OFL), в габарит старых букв.

uv run --with fonttools --with lxml python -I tools/build_logo_latin.py JOST_VARIABLE.ttf
"""
import sys
from pathlib import Path

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from lxml import etree

ROOT = Path(__file__).resolve().parent.parent
NS = "{http://www.w3.org/2000/svg}"

# габарит кириллических букв в координатах исходного SVG (замерено по подпутям rect1044)
LEFT, RIGHT = 165.84, 203.64
BASE, SMALL_TOP, TALL_TOP = 249.22, 243.87, 241.2
SHADOW = (0.28, 0.25)          # смещение тени path1161 относительно букв
WGHT, SQUEEZE, TALL_H = 700, 0.9, 7.6


def main() -> None:
    font = instantiateVariableFont(TTFont(sys.argv[1]), {"wght": WGHT})
    gs, cmap, cap = font.getGlyphSet(), font.getBestCmap(), font["OS/2"].sCapHeight

    def ink(ch: str) -> tuple:
        bp = BoundsPen(gs)
        gs[cmap[ord(ch)]].draw(bp)
        return bp.bounds

    letters = [("G", TALL_H)] + [(c, BASE - SMALL_TOP) for c in "ENOMED"]
    widths = [(ink(c)[2] - ink(c)[0]) * h / cap * SQUEEZE for c, h in letters]
    gap = (RIGHT - LEFT - sum(widths)) / (len(letters) - 1)
    if gap <= 0.2:
        raise ValueError(f"буквы не влезают: зазор {gap:.2f}")

    def path_for(dx: float, dy: float) -> str:
        pen = SVGPathPen(gs)
        x = LEFT
        for (ch, h), w in zip(letters, widths):
            s = h / cap
            x0 = ink(ch)[0]
            # шрифт: y вверх; SVG: y вниз; базовая линия BASE
            t = (s * SQUEEZE, 0, 0, -s, x - x0 * s * SQUEEZE + dx, BASE + dy)
            gs[cmap[ord(ch)]].draw(TransformPen(pen, t))
            x += w + gap
        return pen.getCommands()

    tree = etree.parse(str(ROOT / "img/logo.svg"))
    root = tree.getroot()
    for p in root.iter(NS + "path"):
        if p.get("id") == "rect1044":
            p.set("d", path_for(0, 0))
            p.set("id", "letters-latin")
        elif p.get("id") == "path1161":
            p.set("d", path_for(*SHADOW))
            p.set("id", "letters-latin-shadow")
    tree.write(str(ROOT / "img/logo-latin.svg"), xml_declaration=True, encoding="UTF-8")
    print(f"logo-latin.svg: зазор между буквами {gap:.2f}")


if __name__ == "__main__":
    main()
