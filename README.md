# Chart 病院データのしくみ帳（dpc-study）

DPCデータ（DPCの評価・検証等に係る調査で病院が提出するデータ）を入り口に、電子レセプト、施設基準、病床機能報告、NDBまで、病院データのしくみをエンジニア向けに学ぶためのスマホ向け学習アプリ（PWA）です。名前の Chart は、カルテ（診療録）と図表の両方の意味です。

**公開URL**: https://tsugunagato.github.io/dpc-study/

> 本アプリは、厚生労働省が公開している資料をもとに作成者が要約・加工した**非公式**の学習用教材です。厚生労働省が作成・監修したものではありません。制度やコードの正確な内容は、必ず元資料で確認してください。

## 中身

| タブ | 内容 |
|---|---|
| 学ぶ | DPC/PDPSの全体像、病院の種類、医療機関別係数のしくみ、データ提出の流れ、レセプトと集計単位、施設基準と重症度、医療・看護必要度、病床機能報告と外来機能報告、NDBとの関係 |
| 図鑑 | 提出ファイル8種類（様式1・様式3・様式4・Hファイル・入院EF統合・外来EF統合・Dファイル・Kファイル）、結合キー、結合のサンプル（SQL） |
| 調べる | 用語集（検索付き）、DPCコード解読（14桁を桁ごとに読む）、出典リンク集 |
| データ | 令和6年度退院患者調査の公開集計ビューア（MDC構成比・診断群分類別在院日数・病院一覧・二次医療圏別）と、令和8年度係数告示の病院別係数 |
| クイズ | 各章5問のクイズと単語カード。進み具合は端末の localStorage に保存 |

## 開発

```bash
npm install
npm run dev      # http://localhost:5173/dpc-study/
npm run build    # dist/ に静的ファイルを出力
```

- Vite + React + TypeScript + Tailwind CSS + shadcn/ui
- PWA は vite-plugin-pwa。アイコンは `public/icon.svg` から `npm run icons` で生成
- GitHub Pages に配信するため、ルーティングはハッシュ方式（`#/files/yoshiki1` など）
- `main` に push すると GitHub Actions（`.github/workflows/deploy.yml`）が Pages にデプロイする

### 原稿の置き場所

| ファイル | 中身 |
|---|---|
| `src/content/chapters/` | 学ぶタブの章（1章1ファイル） |
| `src/content/files.ts` | 図鑑の説明・用途・落とし穴・結合キー |
| `src/content/file-columns.json` | 図鑑の項目一覧（実施説明資料から転記） |
| `src/content/glossary.ts` | 用語集 |
| `src/content/quiz.ts` | クイズ |
| `src/content/sources.ts` | 出典の一覧 |

医療・制度の用語は厚生労働省の資料の表記をそのまま使い、説明文は自分の言葉で書いています。

## 公開データの変換

厚生労働省の公開 Excel から、必要な行・列だけを抜き出した JSON を `public/data/` に作ります。アプリは画面を開いたときに読み込み、PWA のキャッシュに入れます。元の Excel は `data/raw/` に置き、リポジトリには入れません（`.gitignore` 済み）。

```bash
# 退院患者調査の公開集計（対象と抜き出す範囲は scripts/datasets.json）
uv run --with openpyxl python scripts/xlsx_to_json.py --download

# DPCコード解読ツール用（診断群分類（DPC）電子点数表）
uv run --with openpyxl python scripts/dpc_tensu_to_json.py data/raw/001769153.xlsx

# 係数ビュー用（令和8年厚生労働省告示第99号の PDF）
uv run --with pymupdf python scripts/keisu_kokuji_to_json.py data/raw/001675969.pdf
```

電子点数表は更新されることがあります。新しい版を使うときは、`scripts/dpc_tensu_to_json.py` の `SOURCE` を書き換えてから実行してください。

## 出典と利用条件

厚生労働省ホームページのコンテンツは「公共データ利用規約（第1.0版）」（PDL1.0）に準拠して利用しています。

- 各ページの末尾に出典（資料名・URL）を記載
- 資料を要約・加工して作成した旨を各ページとフッターに記載
- 厚生労働省のロゴ等は使用しない

主な資料は次のとおりです（アプリ内の「出典リンク集」に一覧があります）。

- 「2026年度 DPCの評価・検証等に係る調査（退院患者調査）実施説明資料」（2026年7月17日版）https://www.mhlw.go.jp/content/12400000/001738680.pdf
- 「DPC／PDPS 傷病名コーディングテキスト 改定版（第７版）」https://www.mhlw.go.jp/content/12400000/001684575.pdf
- 「令和６年度DPCの評価・検証等に係る調査「退院患者調査」の結果報告について」https://www.mhlw.go.jp/stf/shingi2/newpage_00203.html
- 利用規約：https://www.mhlw.go.jp/chosakuken/index.html
