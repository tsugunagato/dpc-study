import { useCallback, useEffect, useState } from 'react'

const PREFIX = 'dpc-study:'
/** 同じ画面の別の部品にも書き換えを知らせる（storage イベントは別のタブにしか届かない） */
const LOCAL_EVENT = 'dpc-study-storage'

function read<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(PREFIX + key)
    return raw == null ? fallback : (JSON.parse(raw) as T)
  } catch {
    return fallback
  }
}

function write<T>(key: string, value: T) {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    // プライベートモードなどで保存できなくても動作は続ける
  }
  // 描画の途中で他の部品を更新しないよう、少し後で知らせる
  queueMicrotask(() => window.dispatchEvent(new CustomEvent(LOCAL_EVENT, { detail: key })))
}

/** localStorage に保存される状態。保存できない環境ではメモリ上だけで動く */
export function useStoredState<T>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(() => read(key, fallback))
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === PREFIX + key) setValue(read(key, fallback))
    }
    const onLocal = (e: Event) => {
      if ((e as CustomEvent<string>).detail === key) setValue(read(key, fallback))
    }
    window.addEventListener('storage', onStorage)
    window.addEventListener(LOCAL_EVENT, onLocal)
    return () => {
      window.removeEventListener('storage', onStorage)
      window.removeEventListener(LOCAL_EVENT, onLocal)
    }
    // fallback は初期値なので依存に入れない
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  const update = useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const v = typeof next === 'function' ? (next as (p: T) => T)(prev) : next
        write(key, v)
        return v
      })
    },
    [key],
  )
  return [value, update] as const
}
