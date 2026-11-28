import { href } from '@/lib/router'

export function AppFooter() {
  return (
    <footer className="mt-12 border-t pt-5 pb-4 text-xs leading-5 text-muted-foreground">
      <p>
        本アプリは、厚生労働省が公開している資料（公共データ利用規約 第1.0版（PDL1.0）が適用されるもの）をもとに、作成者が要約・加工して作成した非公式の学習用教材です。厚生労働省が作成・監修したものではありません。
      </p>
      <p className="mt-2">
        各ページの出典欄と
        <a href={href('/search/sources')} className="mx-0.5 text-primary underline-offset-2 hover:underline">
          出典リンク集
        </a>
        に元資料を記載しています。制度やコードの正確な内容は、必ず元資料で確認してください。
      </p>
      <p className="mt-2">
        利用規約：
        <a
          href="https://www.mhlw.go.jp/chosakuken/index.html"
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary underline-offset-2 hover:underline"
        >
          厚生労働省「利用規約・リンク・著作権等」
        </a>
      </p>
    </footer>
  )
}
