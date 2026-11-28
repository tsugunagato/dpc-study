"""厚生労働省の公開 Excel から、アプリに同梱する軽量 JSON を作る。

使い方（uv を使う場合）:
    uv run --with openpyxl python scripts/xlsx_to_json.py --download          # 全データセット
    uv run --with openpyxl python scripts/xlsx_to_json.py r6-mdc-composition  # 指定したものだけ

- 元の Excel は data/raw/ に置く（.gitignore 済み。リポジトリには入れない）
- 出力は src/data/<id>.json。必要な行・列だけを抜き出し、出典と加工した旨を埋め込む
- 設定は scripts/datasets.json
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import sys
import urllib.request
from pathlib import Path

try:
    import openpyxl
    from openpyxl.utils import column_index_from_string
except ImportError:  # pragma: no cover
    sys.exit("openpyxl が必要です: uv run --with openpyxl python scripts/xlsx_to_json.py ...")

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "data" / "raw"
OUT = ROOT / "src" / "data"
CONFIG = Path(__file__).resolve().parent / "datasets.json"
USER_AGENT = "dpc-study-data-script/0.1"


def col_range(spec: str) -> list[int]:
    """'C:L' -> [3, 4, ..., 12]"""
    start, _, end = spec.partition(":")
    a = column_index_from_string(start)
    b = column_index_from_string(end or start)
    return list(range(a, b + 1))


def clean(v):
    if isinstance(v, str):
        v = v.replace("　", " ").strip()
        return v or None
    return v


def rounded(v, digits: int | None):
    if digits is not None and isinstance(v, float):
        return round(v, digits)
    return v


def download(ds: dict) -> Path:
    RAW.mkdir(parents=True, exist_ok=True)
    dest = RAW / Path(ds["url"]).name
    if not dest.exists():
        print(f"  download {ds['url']}")
        req = urllib.request.Request(ds["url"], headers={"User-Agent": USER_AGENT})
        with urllib.request.urlopen(req, timeout=120) as r, open(dest, "wb") as f:
            f.write(r.read())
    return dest


def header_labels(ws, rows: list[int], cols: list[int]) -> list[list[str]]:
    """複数行のヘッダを読み、結合セルの空欄は左の値で埋める。戻り値は列ごとのラベルのリスト"""
    levels: list[list[str]] = []
    for r in rows:
        last = None
        level = []
        for c in cols:
            v = clean(ws.cell(row=r, column=c).value)
            if v is None:
                v = last
            last = v
            level.append(v)
        levels.append(level)
    return [[lvl[i] for lvl in levels] for i in range(len(cols))]


def convert(ds: dict, src: Path) -> dict:
    wb = openpyxl.load_workbook(src, read_only=False, data_only=True)
    sheet = ds.get("sheet", 0)
    ws = wb.worksheets[sheet] if isinstance(sheet, int) else wb[sheet]
    value_cols = col_range(ds["value_columns"])
    labels = header_labels(ws, ds["header_rows"], value_cols)
    label_cols = {column_index_from_string(k): v for k, v in ds["label_columns"].items()}
    first, last = ds["data_rows"]
    digits = ds.get("round")
    melt = ds.get("melt")

    rows = []
    for r in range(first, last + 1):
        base = {name: clean(ws.cell(row=r, column=c).value) for c, name in label_cols.items()}
        if all(v is None for v in base.values()):
            continue
        if melt:
            for c, lab in zip(value_cols, labels):
                rec = dict(base)
                rec.update({name: lab[i] for i, name in enumerate(melt)})
                rec[ds.get("value_name", "value")] = rounded(clean(ws.cell(row=r, column=c).value), digits)
                rows.append(rec)
        else:
            rec = dict(base)
            for c, lab in zip(value_cols, labels):
                key = " / ".join(x for x in lab if x)
                rec[key] = rounded(clean(ws.cell(row=r, column=c).value), digits)
            rows.append(rec)

    return {
        "id": ds["id"],
        "title": ds["title"],
        "source": {
            "publisher": "厚生労働省",
            "title": ds["title"],
            "page": ds.get("page"),
            "url": ds["url"],
            "sheet": ws.title,
        },
        "note": "厚生労働省の公開資料を加工して作成（必要な行・列のみ抽出し、縦持ちに変換）",
        "generatedAt": dt.date.today().isoformat(),
        "rows": rows,
    }


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("ids", nargs="*", help="変換するデータセット id（省略で全部）")
    ap.add_argument("--download", action="store_true", help="data/raw/ にない Excel を取得する")
    ap.add_argument("--raw", type=Path, default=RAW, help="元 Excel の置き場所（既定: data/raw）")
    args = ap.parse_args()

    config = json.loads(CONFIG.read_text(encoding="utf-8"))["datasets"]
    targets = [d for d in config if not args.ids or d["id"] in args.ids]
    if not targets:
        sys.exit(f"該当するデータセットがありません: {args.ids}")

    OUT.mkdir(parents=True, exist_ok=True)
    for ds in targets:
        print(f"[{ds['id']}]")
        src = args.raw / Path(ds["url"]).name
        if not src.exists():
            if not args.download:
                sys.exit(f"  {src} がありません。--download を付けて実行してください")
            src = download(ds)
        data = convert(ds, src)
        out = OUT / f"{ds['id']}.json"
        out.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        print(f"  -> {out.relative_to(ROOT)}  ({len(data['rows'])} rows, {out.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()
