"""係数告示（PDF）から、病院ごとの医療機関別係数の JSON を作る。

使い方:
    uv run --with pymupdf python scripts/keisu_kokuji_to_json.py data/raw/001675969.pdf

対象: 「厚生労働大臣が指定する病院の病棟並びに厚生労働大臣が定める病院、基礎係数、機能評価係数Ⅰ、
機能評価係数Ⅱ、救急補正係数及び激変緩和係数の一部を改正する件」（令和８年厚生労働省告示第99号）
出力: public/data/r8-keisu.json
- hospitals : 別表第一〜第三（告示番号・都道府県・病院・基礎係数・機能評価係数Ⅱ・救急補正係数・激変緩和係数）
- kino1     : 別表第四（医科点数表に規定する診療料ごとの機能評価係数Ⅰ）
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import re
import sys
from pathlib import Path

try:
    import pymupdf
except ImportError:  # pragma: no cover
    sys.exit("pymupdf が必要です: uv run --with pymupdf python scripts/keisu_kokuji_to_json.py ...")

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "data" / "r8-keisu.json"
SOURCE = {
    "publisher": "厚生労働省",
    "title": "厚生労働大臣が指定する病院の病棟並びに厚生労働大臣が定める病院、基礎係数、機能評価係数Ⅰ、"
    "機能評価係数Ⅱ、救急補正係数及び激変緩和係数の一部を改正する件（令和８年厚生労働省告示第99号）",
    "page": "https://www.mhlw.go.jp/stf/newpage_67729.html",
    "url": "https://www.mhlw.go.jp/content/12400000/001675969.pdf",
}

NUM = re.compile(r"^-?\s*\d+\.\d+$")
TABLE = re.compile(r"^別表第([一二三四五六])$")


def to_num(tok: str) -> float:
    return float(tok.replace(" ", ""))


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("pdf", type=Path)
    args = ap.parse_args()

    # ページ順のテキスト（並べ替えなし）だと、1つのセルが1行になり、マイナス値も崩れない
    lines: list[str] = []
    for page in pymupdf.open(args.pdf):
        lines += [l.strip() for l in page.get_text("text").splitlines() if l.strip()]

    table = None
    hospitals: list[list] = []
    kino1: list[list] = []
    pending_name: list[str] = []
    i = 0
    while i < len(lines):
        tok = lines[i]
        m = TABLE.match(tok)
        if m:
            table = m.group(1)
            pending_name = []
            i += 1
            continue
        if table in ("一", "二", "三") and re.fullmatch(r"\d{5}", tok):
            # 告示番号 → 都道府県 → 病院名（折り返しあり） → 数値4つ
            pref = lines[i + 1]
            j, name = i + 2, []
            while j < len(lines) and not NUM.match(lines[j]):
                name.append(lines[j])
                j += 1
            nums = [to_num(x) for x in lines[j : j + 4]]
            if len(nums) == 4 and all(NUM.match(x) for x in lines[j : j + 4]):
                hospitals.append([f"別表第{table}", tok, pref, "".join(name), *nums])
                i = j + 4
                continue
        if table == "四":
            if NUM.match(tok) and pending_name:
                kino1.append(["".join(pending_name), to_num(tok)])
                pending_name = []
            elif tok.startswith(("Ａ", "Ｂ", "Ｃ")) or pending_name:
                if not tok.startswith("医科点数表"):
                    pending_name.append(tok)
        i += 1

    data = {
        "id": "r8-keisu",
        "title": SOURCE["title"],
        "source": {**SOURCE, "sheet": "別表第一〜第四"},
        "note": "厚生労働省の公開資料を加工して作成（告示の別表から病院ごとの係数を抽出）",
        "generatedAt": dt.date.today().isoformat(),
        "columns": ["別表", "告示番号", "都道府県", "病院", "基礎係数", "機能評価係数Ⅱ", "救急補正係数", "激変緩和係数"],
        "rows": hospitals,
        "kino1": kino1,
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    counts = {t: sum(1 for h in hospitals if h[0] == t) for t in ("別表第一", "別表第二", "別表第三")}
    print(f"-> {OUT.relative_to(ROOT)}  hospitals={len(hospitals)} {counts} kino1={len(kino1)}")


if __name__ == "__main__":
    main()
