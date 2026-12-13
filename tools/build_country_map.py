"""Точечная карта одной страны с городом: img/map-<id>.svg (Natural Earth 50m).

uv run --with shapely python -I tools/build_country_map.py NE50.geojson ISO LON LAT OUT.svg [NB_FILL NB_STROKE DOT]
Печатает viewBox и положение города в % — для вёрстки (content.js → OFFICES).
"""
import json
import math
import sys
from pathlib import Path

from shapely import transform as shp_transform
from shapely.geometry import Point, box, shape
from shapely.prepared import prep

W, COLS, PAD, RATIO = 1000.0, 70, 0.06, 0.62   # ширина, точек по ширине страны, поля (доля), высота/ширина


def main() -> None:
    src, iso, lon, lat, out = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]), Path(sys.argv[5])
    nb_fill, nb_stroke, dot = (sys.argv[6:9] + ['#0D4748', '#175F5F', '#3CCFC0'][len(sys.argv[6:9]):])
    feats = json.loads(Path(src).read_text())["features"]
    country = next(shape(f["geometry"]) for f in feats if f["properties"]["ADM0_A3"] == iso)
    minx, miny, maxx, maxy = country.bounds
    cos = math.cos(math.radians((miny + maxy) / 2))
    padx, pady = (maxx - minx) * PAD, (maxy - miny) * PAD
    bb = [minx - padx, miny - pady, maxx + padx, maxy + pady]
    # одна пропорция для всех карт: добираем поля по короткой стороне
    wdeg, hdeg = (bb[2] - bb[0]) * cos, bb[3] - bb[1]
    if hdeg / wdeg < RATIO:
        extra = (wdeg * RATIO - hdeg) / 2
        bb[1] -= extra; bb[3] += extra
    else:
        extra = (hdeg / RATIO - wdeg) / 2 / cos
        bb[0] -= extra; bb[2] += extra
    k = W / ((bb[2] - bb[0]) * cos)
    H = (bb[3] - bb[1]) * k

    def px(x: float, y: float) -> tuple[float, float]:
        return (x - bb[0]) * cos * k, (bb[3] - y) * k

    step = ((maxx - minx) * cos * k) / COLS
    clip = box(*bb)
    nb = []
    for f in feats:
        if f["properties"]["ADM0_A3"] == iso:
            continue
        g = shape(f["geometry"])
        if not g.intersects(clip):
            continue
        g = shp_transform(g.intersection(clip).simplify(0.02, preserve_topology=True), lambda c: [px(a, b) for a, b in c])
        for p in getattr(g, "geoms", [g]):
            if p.geom_type == "Polygon" and p.area > 4:
                nb.append("M" + "L".join(f"{a:.0f} {b:.0f}" for a, b in p.exterior.coords) + "Z")

    poly = prep(shp_transform(country.simplify(0.01, preserve_topology=True), lambda c: [px(a, b) for a, b in c]))
    dots = []
    row, y = 0, step / 2
    while y < H:
        x = step / 2 + (step / 2 if row % 2 else 0)
        while x < W:
            if poly.contains(Point(x, y)):
                dots.append(f"M{x:.1f} {y:.1f}h0")
            x += step
        y += step
        row += 1

    sw = step * 0.56
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W:.0f} {H:.0f}" aria-hidden="true">'
           f'<style>.nb{{fill:{nb_fill};stroke:{nb_stroke};stroke-width:2}}'
           f'.d{{fill:none;stroke:{dot};stroke-width:{sw:.1f};stroke-linecap:round}}</style>'
           f'<path class="nb" d="{"".join(nb)}"/><path class="d" d="{"".join(dots)}"/></svg>')
    out.write_text(svg)
    cx, cy = px(lon, lat)
    if not country.contains(Point(lon, lat)):
        raise ValueError("город вне страны")
    print(f"{out}: {len(svg) // 1024} KB, точек {len(dots)}, aspect {W:.0f} / {H:.0f}, pin [{cx / W * 100:.2f}, {cy / H * 100:.2f}]")


if __name__ == "__main__":
    main()
