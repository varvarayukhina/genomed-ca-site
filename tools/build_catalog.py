"""Собирает catalog-data.js: состав клеток (catalog_spec.py) + цены (data/prices-*.json) + названия.

Названия: data/catalog-names.json (проверенные) и data/to-translate.json + data/tr-{kk,ky,uz}.json (новые).
Запуск из корня сайта: python3 -I tools/build_catalog.py
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
from catalog_spec import POPULAR, SITUATIONS, TYPES  # noqa: E402

LANGS = ("ru", "kk", "ky", "uz")
DATA = ROOT / "data"


def load(name: str) -> dict:
    return json.loads((DATA / name).read_text())


def price_map(name: str) -> dict[str, list[int]]:
    out = {}
    for it in load(name)["items"]:
        m = re.match(r"(\d+)", it["turnaround"] or "")
        if it["price"] is None or not m:
            raise ValueError(f"{name}: {it['code']} без цены или срока")
        out[it["code"]] = [int(it["price"]), int(m.group(1))]
    return out


def main() -> None:
    uz, kz = price_map("prices-uz.json"), price_map("prices-kz.json")
    names = load("catalog-names.json")
    ru_new = load("to-translate.json")
    tr = {lang: load(f"tr-{lang}.json") for lang in ("kk", "ky", "uz")}
    for code, ru in ru_new.items():
        names[code] = {"ru": ru, **{lang: tr[lang][code] for lang in tr}, "keys": ""}

    tests: dict[str, dict] = {}
    sits = []
    for sid, (dir_id, cells) in SITUATIONS.items():
        sits.append({"id": sid, "dir": dir_id, "cells": cells})
        for codes in cells.values():
            for code in codes:
                if code not in uz and code not in kz:
                    raise ValueError(f"{code} нет ни в одном прайсе")
                t = tests.setdefault(code, {
                    "name": {lang: names[code][lang] for lang in LANGS},
                    "keys": names[code].get("keys", ""),
                    "dir": dir_id, "sits": [],
                    "uz": uz.get(code), "kz": kz.get(code),
                })
                if sid not in t["sits"]:
                    t["sits"].append(sid)
    type_of = {}
    for tid, codes in TYPES.items():
        for code in codes:
            if code in type_of:
                raise ValueError(f"{code} в двух типах: {type_of[code]}, {tid}")
            type_of[code] = tid
    if set(type_of) != set(tests):
        raise ValueError(f"тип не задан: {sorted(set(tests) - set(type_of))}; лишние: {sorted(set(type_of) - set(tests))}")
    for code, t in tests.items():
        t["type"] = type_of[code]
    for code in POPULAR:
        if code not in tests:
            raise ValueError(f"популярный {code} не в каталоге")
    for code, t in tests.items():
        for lang in LANGS:
            if not t["name"][lang].strip():
                raise ValueError(f"{code}: пустое название {lang}")

    js = ("// Сгенерировано tools/build_catalog.py — не править руками.\n"
          "// Цены: price.genomedmgc.uz (UZS, с НДС 12%) и price.genomedlab.com (KZT), выгрузка 08.12.2026.\n"
          "// uz / kz: [цена, срок в рабочих днях]; null — нет в прайсе страны.\n"
          f"export const SITUATIONS = {json.dumps(sits, ensure_ascii=False)};\n"
          f"export const POPULAR = {json.dumps(POPULAR)};\n"
          f"export const TYPES = {json.dumps(list(TYPES))};\n"
          f"export const TESTS = {json.dumps(tests, ensure_ascii=False, indent=1)};\n")
    (ROOT / "catalog-data.js").write_text(js)
    print(f"catalog-data.js: {len(tests)} исследований, {len(sits)} ситуаций")


if __name__ == "__main__":
    main()
