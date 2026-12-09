import { useEffect, useState } from 'react'

/**
 * 入力した文字をまず画面に出し、重い絞り込みはそのあとの描画で行う。
 * preact/compat の useDeferredValue は値をそのまま返すだけなので、その代わりに使う（effect は描画のあとに動く）
 */
export function useDeferredValue<T>(value: T): T {
  const [deferred, setDeferred] = useState(value)
  useEffect(() => setDeferred(value), [value])
  return deferred
}
