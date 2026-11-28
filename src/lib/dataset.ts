import { useEffect, useState } from 'react'

/** scripts/xlsx_to_json.py が出力する JSON の共通部分 */
export type DatasetMeta = {
  id: string
  title: string
  source: { publisher: string; title: string; page?: string; url: string; sheet: string }
  note: string
  generatedAt: string
}
export type TableDataset = DatasetMeta & { columns: string[]; rows: (string | number | null)[][] }
export type LongDataset<T> = DatasetMeta & { rows: T[] }

const cache = new Map<string, Promise<unknown>>()

function load<T>(id: string): Promise<T> {
  if (!cache.has(id)) {
    const p = fetch(`${import.meta.env.BASE_URL}data/${id}.json`).then((r) => {
      if (!r.ok) throw new Error(`${r.status} ${r.statusText}`)
      return r.json()
    })
    p.catch(() => cache.delete(id))
    cache.set(id, p)
  }
  return cache.get(id) as Promise<T>
}

/** public/data/<id>.json を読み込む。同じ id は1回だけ取得する */
export function useDataset<T>(id: string) {
  const [state, setState] = useState<{ data?: T; error?: string }>({})
  useEffect(() => {
    let alive = true
    load<T>(id).then(
      (data) => alive && setState({ data }),
      (e: Error) => alive && setState({ error: e.message }),
    )
    return () => {
      alive = false
    }
  }, [id])
  return state
}

export const fmtInt = (v: unknown) => (typeof v === 'number' ? v.toLocaleString('ja-JP') : '—')
export const fmtDays = (v: unknown) => (typeof v === 'number' ? `${v.toFixed(1)}日` : '—')
export const fmtPct = (v: unknown) => (typeof v === 'number' ? `${(v * 100).toFixed(1)}%` : '—')
