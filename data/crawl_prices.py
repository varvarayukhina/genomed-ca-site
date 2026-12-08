#!/usr/bin/env python3
"""Export Genomed regional price lists (same Yii app as price.genomed.ru) to JSON.

Usage: python3 crawl_prices.py [uz] [kz] [--cache DIR]

Prices depend on the site (domain), not on the city: the header "Ваш город: Москва (сменить)"
opens a static popup whose city items have no handler, link, cookie or parameter.
List pages give code, turnaround, title, price+currency; the card page gives the same plus
the free-text biomaterial line ("Материал для исследования: ...").
"""

import gzip
import hashlib
import html
import json
import re
import sys
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

D = Path(__file__).parent
FETCHED = "2026-12-08"
SITES = {
    # city: the UZ site names no city anywhere (header phone +998 88 is a mobile number)
    "uz": {"site": "https://price.genomedmgc.uz", "city": None, "out": "prices-uz.json"},
    # city: header phone +7 (727) 312-31-62, 727 = Almaty area code
    "kz": {"site": "https://price.genomedlab.com", "city": "Алматы", "out": "prices-kz.json"},
}
ITEM_RX = re.compile(r'<div class="catalog-list__item">(.*?)catalog-list__item-cart', re.S)
# biomaterial label; the value is the rest of that line, or the following lines when the label stands alone
BIO_LABEL = re.compile(
    r"(?:^|[:.]\s+)(?:(?:Био)?материал для (?:исследования|анализа)|Исследуемый (?:био)?материал|(?:Вид |Тип )?биоматериала?"
    r"|Преаналитика(?!\s*:\s*(?:Био)?материал))"
    r"[ \t\xa0]*[:\-–—][ \t\xa0]*(.*)",
    re.I,
)
# a line that starts another section ("Ограничения метода:", "* ...") but not a sub-label like "Материал плода:"/"От отца:"
BIO_STOP = re.compile(r"^(?:\*|(?![^:]*(?:материал|^От ))[А-ЯЁA-Z][^:]{2,40}:)", re.I)
# other fields the site often puts in the same paragraph
BIO_CUT = re.compile(r"\s*(?:Дни забора|При[её]м материала|Подготовка к исследованию)\b.*", re.S)
CACHE: Path | None = None


def get(url: str) -> str:
    if CACHE:
        f = CACHE / (hashlib.md5(url.encode()).hexdigest() + ".html")
        if f.exists():
            return f.read_text()
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0", "Accept-Encoding": "gzip"})
    for attempt in range(3):
        time.sleep(0.3)
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                body = r.read()
                if r.headers.get("Content-Encoding") == "gzip":  # without gzip these hosts crawl at ~3 KB/s
                    body = gzip.decompress(body)
            break
        except (urllib.error.URLError, TimeoutError, ConnectionError) as e:
            if attempt == 2:
                raise RuntimeError(f"{url}: {e}") from e
            time.sleep(5)
    text = body.decode("utf-8")
    if CACHE:
        f.write_text(text)
    return text


def clean(s: str) -> str:
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s))).strip()


def money(s: str | None) -> tuple[float | int | None, str | None]:
    """'12 406 000,00 UZS' -> (12406000, 'UZS')."""
    m = re.fullmatch(r"([\d\s]+(?:,\d+)?)\s*([A-Z]{3}|₽|руб\.?)", s or "")
    if not m:
        return None, None
    v = float(re.sub(r"\s", "", m.group(1)).replace(",", "."))
    return (int(v) if v.is_integer() else v), m.group(2)


def field(block: str, cls: str) -> str | None:
    m = re.search(rf'class="{cls}">(.*?)</div>', block, re.S)
    return (clean(m.group(1)) or None) if m else None


def parse_list(h: str) -> dict[int, dict]:
    out = {}
    for b in ITEM_RX.findall(h):
        a = re.search(r'href="/analysis/view\?id=(\d+)">(.*?)</a>', b, re.S)
        code = field(b, "catalog-list__item-code")
        price, cur = money(field(b, "catalog-list__item-cost"))
        out[int(a.group(1))] = {
            "code": re.sub(r"^Код:\s*", "", code) if code else None,
            "title": clean(a.group(2)),
            "price": price,
            "currency": cur,
            "turnaround": field(b, "catalog-list__item-time"),
        }
    return out


def biomaterial(text: str) -> str | None:
    lines = [ln.strip() for ln in text.split("\n")]
    for i, ln in enumerate(lines):
        m = BIO_LABEL.search(ln)
        if not m:
            continue
        val = m.group(1)
        if not val.strip():
            buf: list[str] = []
            for nxt in lines[i + 1 :]:
                if not nxt:
                    continue
                if BIO_STOP.match(nxt) or len(buf) >= 10:
                    break
                buf.append(nxt)
            val = " ".join(buf)
        return re.sub(r"\s+", " ", BIO_CUT.sub("", val)).strip(" ;,") or None
    return None


def parse_card(h: str) -> dict:
    def row(title: str, cls: str) -> str | None:
        m = re.search(rf"{title}</div>\s*<div class=\"{cls}\">(.*?)</div>", h, re.S)
        return (clean(m.group(1)) or None) if m else None

    price, cur = money(row("Цена:", "analysis__order-cost"))
    tabs = h[h.find('<div class="analysis__tabs"') : h.find('<div class="analysis__order"')]
    text = html.unescape(re.sub(r"<[^>]+>", "", re.sub(r"(?i)</p>|<br\s*/?>|</li>|</div>", "\n", tabs)))
    t = re.search(r"<h1>(.*?)</h1>", h, re.S)
    return {
        "code": row("Код исследования:", "analysis__order-code"),
        "title": clean(t.group(1)) if t else None,
        "price": price,
        "currency": cur,
        "turnaround": row("Срок исполнения:", "analysis__order-time"),
        "biomaterial": biomaterial(text),
    }


def crawl(key: str) -> None:
    cfg = SITES[key]
    base = cfg["site"]
    idx = get(base + "/")
    groups = {int(g): clean(n) for g, n in re.findall(r'analysis_group_id%5D=(\d+)">([^<]+)<', idx)}
    notice = re.search(r'<div class="bg-danger[^>]*>(.*?)</div>', idx, re.S)
    listed = parse_list(idx)

    def group_page(gid: int) -> str:
        return get(f"{base}/?AnalysisSearch%5Banalysis_group_id%5D={gid}")

    with ThreadPoolExecutor(4) as ex:
        gpages = dict(zip(groups, ex.map(group_page, groups)))
    member: dict[int, list[int]] = {}
    for gid, h in gpages.items():
        for aid, row in parse_list(h).items():
            listed.setdefault(aid, row)
            member.setdefault(aid, []).append(gid)

    ids = sorted(listed)
    with ThreadPoolExecutor(4) as ex:
        cards = dict(zip(ids, ex.map(lambda i: get(f"{base}/analysis/view?id={i}"), ids)))

    first_g = next((g for g, h in gpages.items() if parse_list(h)), None)
    (D / "raw" / f"{key}-group{first_g}.html").write_text(gpages[first_g])
    (D / "raw" / f"{key}-card{ids[0]}.html").write_text(cards[ids[0]])

    items, diffs = [], []
    for aid in ids:
        lst, crd = listed[aid], parse_card(cards[aid])
        for k in ("code", "price", "currency", "turnaround"):
            if crd[k] is not None and lst[k] is not None and crd[k] != lst[k]:
                diffs.append((aid, k, lst[k], crd[k]))
        # card is canonical, list is fallback
        pick = {k: crd[k] if crd[k] is not None else lst[k] for k in ("code", "title", "price", "currency", "turnaround")}
        items.append({
            "id": aid,
            "code": pick["code"],
            "title": pick["title"],
            "price": pick["price"],
            "currency": pick["currency"],
            "turnaround": pick["turnaround"],
            "biomaterial": crd["biomaterial"],
            "groups": sorted(member.get(aid, [])),
        })

    curs = sorted({i["currency"] for i in items if i["currency"]})
    out = {
        "site": base,
        "city": cfg["city"],
        "currency": curs[0] if len(curs) == 1 else curs,
        "fetched": FETCHED,
        "notice": clean(notice.group(1)) if notice else None,
        "groups": groups,
        "items": items,
    }
    (D / cfg["out"]).write_text(json.dumps(out, ensure_ascii=False, indent=1))
    n = len(items)
    print(
        f"{key}: {len(groups)} groups, {n} items; price {sum(i['price'] is not None for i in items)}, "
        f"turnaround {sum(i['turnaround'] is not None for i in items)}, "
        f"biomaterial {sum(i['biomaterial'] is not None for i in items)}, "
        f"no group {sum(not i['groups'] for i in items)}, not on index {n - len(parse_list(idx))}; "
        f"currencies {curs}; list/card diffs {len(diffs)} {diffs[:5]}"
    )


def selftest() -> None:
    assert money("12 406 000,00 UZS") == (12406000, "UZS")
    assert money("1 500,50 KZT") == (1500.5, "KZT")
    assert money(None) == (None, None)
    assert biomaterial("x\nМатериал для исследования: Венозная кровь 2 мл. Подготовка к исследованию: нет") == "Венозная кровь 2 мл."
    assert biomaterial("Материал для исследования:\nМатериал плода:\n1. амниотическая жидкость\n\nОграничения метода: нет") == (
        "Материал плода: 1. амниотическая жидкость"
    )
    assert biomaterial("ничего") is None
    print("selftest ok")


if __name__ == "__main__":
    args = sys.argv[1:]
    if args == ["test"]:
        selftest()
        sys.exit()
    if "--cache" in args:
        i = args.index("--cache")
        CACHE = Path(args[i + 1])
        CACHE.mkdir(parents=True, exist_ok=True)
        del args[i : i + 2]
    for key in args or list(SITES):
        crawl(key)
