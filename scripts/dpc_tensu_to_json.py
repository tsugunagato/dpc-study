"""診断群分類（DPC）電子点数表（Excel）から、DPCコード解読ツール用の JSON を作る。

使い方:
    uv run --with openpyxl python scripts/dpc_tensu_to_json.py data/raw/001769153.xlsx

出力: public/data/r8-dpc-tensu.json
- codes : 「11）診断群分類点数表」の各行（14桁、各層の名称、入院日Ⅰ〜Ⅲ、点数Ⅰ〜Ⅲ）
- mdc / bunrui : MDC名称・分類名称
- ope / proc1 / proc2 / fuku : 上6桁×対応コード（14桁の各桁の値）ごとの定義
  （手術・手術・処置等１・手術・処置等２・定義副傷病名）。有効期間の終了日が 99999999 の行だけ使う
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import sys
from collections import defaultdict
from pathlib import Path

try:
    import openpyxl
    from openpyxl.utils import column_index_from_string as ci
except ImportError:  # pragma: no cover
    sys.exit("openpyxl が必要です: uv run --with openpyxl python scripts/dpc_tensu_to_json.py ...")

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "data" / "r8-dpc-tensu.json"

SOURCE = {
    "publisher": "厚生労働省",
    "title": "診断群分類（DPC）電子点数表（正式版）（令和８年11月13日更新）",
    "page": "https://www.mhlw.go.jp/stf/newpage_67729.html",
    "url": "https://www.mhlw.go.jp/content/12400000/001769153.xlsx",
}


def s(v):
    if v is None:
        return None
    v = str(v).replace("　", " ").strip()
    return v or None


def sheet(wb, prefix: str):
    for ws in wb.worksheets:
        if ws.title.strip().startswith(prefix):
            return ws
    sys.exit(f"シートが見つかりません: {prefix}")


def rows(ws, first: int):
    for r in ws.iter_rows(min_row=first, values_only=True):
        yield r


def val(r, col: str):
    return r[ci(col) - 1] if len(r) >= ci(col) else None


def current(r, end_col: str) -> bool:
    """有効期間の終了日が 99999999（現在有効）の行だけ使う"""
    return s(val(r, end_col)) == "99999999"


def num(v):
    if v in (None, ""):
        return None
    try:
        return int(v)
    except (TypeError, ValueError):
        return None


def defs(ws, key_col: str, name_cols: list[tuple[str, str]], end_col: str):
    """{上6桁: {対応コード: [[名称, コード], ...]}}"""
    out: dict[str, dict[str, list]] = defaultdict(lambda: defaultdict(list))
    for r in rows(ws, 3):
        mdc, cls = s(val(r, "A")), s(val(r, "B"))
        if not mdc or not cls or not mdc.isdigit() or not current(r, end_col):
            continue
        key = s(val(r, key_col))
        if key is None:
            continue
        names, codes = [], []
        for nc, cc in name_cols:
            n = s(val(r, nc))
            if n:
                names.append(n)
                c = s(val(r, cc)) if cc else None
                if c:
                    codes.append(c)
        if names:
            item = [" ＋ ".join(names), " ＋ ".join(codes)]
            if item not in out[mdc + cls][key]:
                out[mdc + cls][key].append(item)
    return {k: dict(v) for k, v in out.items()}


def rng(a, b) -> str:
    a, b = num(a), num(b)
    if a is None:
        return ""
    return f"{a}以上" if b in (None, 999) else f"{a}以上{b}未満"


def conditions(ws) -> dict:
    """５）年齢、出生時体重等：{上6桁: {値: "年齢 0以上15未満"}}（条件1〜5 は E・H・K・N・Q 列から3列ずつ）"""
    out: dict[str, dict[str, list[str]]] = defaultdict(lambda: defaultdict(list))
    for r in rows(ws, 3):
        mdc, cls = s(val(r, "A")), s(val(r, "B"))
        if not mdc or not mdc.isdigit() or not current(r, "X"):
            continue
        name = s(val(r, "D")) or ""
        for start in ("E", "H", "K", "N", "Q"):
            i = ci(start) - 1
            lo, hi, v = r[i], r[i + 1], s(r[i + 2])
            if v is None or s(lo) is None:
                continue
            out[mdc + cls][v].append(f"{name} {rng(lo, hi)}".strip())
    return {k: {v: "／".join(t) for v, t in d.items()} for k, d in out.items()}


def pathology(ws) -> dict:
    """３）病態等分類：{上6桁: {値: "年齢15以上 市中肺炎"}}"""
    out: dict[str, dict[str, list[str]]] = defaultdict(lambda: defaultdict(list))
    for r in rows(ws, 3):
        mdc, cls = s(val(r, "A")), s(val(r, "B"))
        if not mdc or not mdc.isdigit() or not current(r, "K"):
            continue
        text = " ".join(x for x in (f"年齢{rng(val(r, 'E'), val(r, 'F'))}", s(val(r, "H"))) if x)
        out[mdc + cls][s(val(r, "C"))].append(text)
    return {k: {v: "／".join(t) for v, t in d.items()} for k, d in out.items()}


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("xlsx", type=Path)
    args = ap.parse_args()
    wb = openpyxl.load_workbook(args.xlsx, read_only=True, data_only=True)

    mdc = {s(val(r, "A")): s(val(r, "B")) for r in rows(sheet(wb, "１）"), 3) if s(val(r, "A")) and current(r, "E")}
    bunrui = {
        s(val(r, "A")) + s(val(r, "B")): s(val(r, "C"))
        for r in rows(sheet(wb, "２）"), 3)
        if s(val(r, "A")) and s(val(r, "B")) and current(r, "F")
    }

    codes = []
    for r in rows(sheet(wb, "11）"), 5):
        code = s(val(r, "C"))
        if not code or len(code) != 14:
            continue
        codes.append(
            [code]
            + [s(val(r, c)) for c in ("D", "E", "F", "G", "H", "I")]
            + [num(val(r, c)) for c in ("J", "K", "L", "M", "N", "O")]
        )

    data = {
        "id": "r8-dpc-tensu",
        "title": SOURCE["title"],
        "source": {**SOURCE, "sheet": "１）〜３）、５）〜９）、11）"},
        "note": "厚生労働省の公開資料を加工して作成（解読に必要なシート・列のみ抽出し、現在有効な行に絞って再構成）",
        "generatedAt": dt.date.today().isoformat(),
        "codeColumns": ["診断群分類番号", "傷病名", "手術名", "手術・処置等１", "手術・処置等２", "定義副傷病", "重症度等",
                        "入院日Ⅰ", "入院日Ⅱ", "入院日Ⅲ", "点数Ⅰ", "点数Ⅱ", "点数Ⅲ"],
        "codes": codes,
        "mdc": mdc,
        "bunrui": bunrui,
        "ope": defs(sheet(wb, "６）"), "F", [("G", "H"), ("I", "J"), ("K", "L"), ("M", "N"), ("O", "P")], "S"),
        "proc1": defs(sheet(wb, "７）"), "C", [("F", "G"), ("H", "I")], "L"),
        "proc2": defs(sheet(wb, "８）"), "C", [("E", "F"), ("G", "H")], "K"),
        "patho": pathology(sheet(wb, "３）")),
        "age": conditions(sheet(wb, "５）")),
        "fuku": defs(sheet(wb, "９）"), "C", [("E", "F")], "I"),
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"-> {OUT.relative_to(ROOT)}  codes={len(codes)} bunrui={len(bunrui)} ({OUT.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()
