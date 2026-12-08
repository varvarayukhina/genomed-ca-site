"""Собирает img/map-ca.svg из Natural Earth 50m: KZ, KG, UZ + соседи, обрезка и упрощение.

uv run --with shapely python -I tools/build_map.py NE50.geojson img/map-ca.svg
Печатает позиции городов в % от рамки (для пинов в вёрстке).
"""
import json
import math
import sys
from pathlib import Path

from shapely.geometry import box, shape
from shapely import transform as shp_transform

LON0, LAT0 = 66.5, 45.5
BBOX = (49.5, 36.0, 88.0, 56.5)          # lon_min, lat_min, lon_max, lat_max
FOCUS = {"KAZ", "KGZ", "UZB"}
COS = math.cos(math.radians(LAT0))
W = 1000.0
CITIES = {"tashkent": (69.2401, 41.2995), "almaty": (76.8897, 43.2389),
          "label-kz": (68.0, 48.6), "label-uz": (62.2, 42.4), "label-kg": (76.6, 41.1)}
STYLE = ("<style>.c-other{fill:#D3DEEA;stroke:#E4EDF6;stroke-width:1.2}"
         ".c-focus{fill:#FFFFFF;stroke:#8FA6C4;stroke-width:1.2;stroke-linejoin:round}</style>")


def proj(lon: float, lat: float) -> tuple[float, float]:
    return (lon - LON0) * COS, -(lat - LAT0)


def main() -> None:
    src, out = Path(sys.argv[1]), Path(sys.argv[2])
    feats = json.loads(src.read_text())["features"]
    clip = box(*BBOX)
    x0, y1 = proj(BBOX[0], BBOX[1])
    x1, y0 = proj(BBOX[2], BBOX[3])
    k = W / (x1 - x0)
    H = (y1 - y0) * k

    def to_px(x: float, y: float):
        px, py = proj(x, y)
        return (px - x0) * k, (py - y0) * k

    paths = []
    for f in feats:
        iso = f["properties"].get("ADM0_A3")
        g = shape(f["geometry"])
        if not g.intersects(clip):
            continue
        g = g.intersection(clip).simplify(0.03, preserve_topology=True)
        g = shp_transform(g, lambda c: [to_px(x, y) for x, y in c])
        polys = getattr(g, "geoms", [g])
        d = []
        for p in polys:
            if p.geom_type != "Polygon" or p.area < 4:
                continue
            for ring in [p.exterior, *p.interiors]:
                pts = list(ring.coords)
                d.append("M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in pts) + "Z")
        if d:
            cls = "c-focus" if iso in FOCUS else "c-other"
            paths.append(f'<path class="{cls}" data-iso="{iso}" d="{"".join(d)}"/>')

    paths.sort(key=lambda s: 'c-focus' in s)  # фокусные страны поверх соседей
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W:.0f} {H:.0f}" '
           f'aria-hidden="true">{STYLE}{"".join(paths)}</svg>')
    out.write_text(svg)
    print(f"{out} {len(svg)//1024} KB, viewBox 0 0 {W:.0f} {H:.0f}")
    for name, (lon, lat) in CITIES.items():
        x, y = to_px(lon, lat)
        print(f"{name}: left {x / W * 100:.2f}% top {y / H * 100:.2f}%")


if __name__ == "__main__":
    main()
