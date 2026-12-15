import { useEffect, useState } from 'react'

export type DatasetMeta = {
  id: string
  title: string
  source: { publisher: string; title: string; page?: string; url: string; sheet: string }
  note: string
  generatedAt: string
}
export type TableDataset = DatasetMeta & { columns: string[]; rows: (string | number | null)[][] }
export type LongDataset<T> = DatasetMeta & { rows: T[] }

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null
}

function isDatasetMeta(v: unknown): v is DatasetMeta {
  return (
    isRecord(v) &&
    typeof v.id === 'string' &&
    typeof v.title === 'string' &&
    typeof v.note === 'string' &&
    typeof v.generatedAt === 'string' &&
    isRecord(v.source) &&
    typeof v.source.title === 'string' &&
    typeof v.source.url === 'string'
  )
}

const cache = new Map<string, Promise<unknown>>()

async function load<T extends DatasetMeta>(id: string): Promise<T> {
  if (!cache.has(id)) {
    const p = fetch(`${import.meta.env.BASE_URL}data/${id}.json`).then(async (r) => {
      if (!r.ok) throw new Error(`${r.status} ${r.statusText}`)
      const json: unknown = await r.json()
      if (!isDatasetMeta(json)) throw new Error('データの形式が正しくありません')
      return json
    })
    p.catch(() => cache.delete(id))
    cache.set(id, p)
  }
  return (await cache.get(id)) as T
}

type FetchResult<T> =
  | { id: string; status: 'ready'; data: T }
  | { id: string; status: 'error'; error: string }

export function useDataset<T extends DatasetMeta>(id: string) {
  const [result, setResult] = useState<FetchResult<T> | null>(null)
  useEffect(() => {
    let alive = true
    load<T>(id).then(
      (data) => alive && setResult({ id, status: 'ready', data }),
      (e: unknown) => alive && setResult({ id, status: 'error', error: e instanceof Error ? e.message : String(e) }),
    )
    return () => {
      alive = false
    }
  }, [id])

  if (!result || result.id !== id) return { data: undefined, error: undefined }
  if (result.status === 'error') return { data: undefined, error: result.error }
  return { data: result.data, error: undefined }
}

export const fmtInt = (v: unknown) => (typeof v === 'number' ? v.toLocaleString('ja-JP') : '—')
export const fmtDays = (v: unknown) => (typeof v === 'number' ? `${v.toFixed(1)}日` : '—')
export const fmtPct = (v: unknown) => (typeof v === 'number' ? `${(v * 100).toFixed(1)}%` : '—')
