import { href } from '@/lib/router'
import { Button } from '@/components/ui/button'

export function NotFound() {
  return (
    <div className="py-16 text-center">
      <p className="mb-4 text-muted-foreground">ページが見つかりませんでした。</p>
      <Button asChild variant="outline">
        <a href={href('/learn')}>学ぶ に戻る</a>
      </Button>
    </div>
  )
}
