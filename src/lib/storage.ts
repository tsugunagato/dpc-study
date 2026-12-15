import { useCallback, useEffect, useRef, useState } from 'react'

const PREFIX = 'dpc-study:'

const memory = new Map<string, unknown>()
const listeners = new Map<string, Set<() => void>>()

function notify(key: string) {
  const subs = listeners.get(key)
  if (!subs) return
  for (const fn of subs) fn()
}

function readStorage<T>(key: string, fallback: T, parse?: (raw: unknown) => T): T {
  try {
    const raw = window.localStorage.getItem(PREFIX + key)
    if (raw == null) return fallback
    const parsed: unknown = JSON.parse(raw)
    return parse ? parse(parsed) : (parsed as T)
  } catch {
    return fallback
  }
}

function readValue<T>(key: string, fallback: T, parse?: (raw: unknown) => T): T {
  if (memory.has(key)) return memory.get(key) as T
  const value = readStorage(key, fallback, parse)
  memory.set(key, value)
  return value
}

function writeValue<T>(key: string, value: T) {
  memory.set(key, value)
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    // プライベートモードなどで保存できなくてもメモリ上の状態で動作を続ける
  }
  notify(key)
}

export function useStoredState<T>(key: string, fallback: T, parse?: (raw: unknown) => T) {
  const fallbackRef = useRef(fallback)
  fallbackRef.current = fallback
  const parseRef = useRef(parse)
  parseRef.current = parse

  const [value, setValue] = useState<T>(() => readValue(key, fallback, parse))

  useEffect(() => {
    const syncMemory = () => setValue(readValue(key, fallbackRef.current, parseRef.current))
    const onStorage = (e: StorageEvent) => {
      if (e.key !== PREFIX + key) return
      const next = readStorage(key, fallbackRef.current, parseRef.current)
      memory.set(key, next)
      setValue(next)
    }

    let subs = listeners.get(key)
    if (!subs) {
      subs = new Set()
      listeners.set(key, subs)
    }
    subs.add(syncMemory)
    window.addEventListener('storage', onStorage)
    return () => {
      subs.delete(syncMemory)
      if (subs.size === 0) listeners.delete(key)
      window.removeEventListener('storage', onStorage)
    }
  }, [key])

  const update = useCallback(
    (next: T | ((prev: T) => T)) => {
      const prev = readValue(key, fallbackRef.current, parseRef.current)
      const v = typeof next === 'function' ? (next as (p: T) => T)(prev) : next
      writeValue(key, v)
    },
    [key],
  )
  return [value, update] as const
}
