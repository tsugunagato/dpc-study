import { getSource } from '@/content/sources'
import { PageHeader } from '@/components/PageHeader'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useStoredState } from '@/lib/storage'
import { MdcView } from './data/MdcView'
import { LosView } from './data/LosView'
import { FacilityView } from './data/FacilityView'
import { RegionView } from './data/RegionView'
import { KeisuView } from './data/KeisuView'

const views = [
  { id: 'mdc', label: 'MDC構成比' },
  { id: 'los', label: '在院日数' },
  { id: 'facility', label: '病院' },
  { id: 'region', label: '医療圏' },
  { id: 'keisu', label: '係数' },
] as const

type DataTab = (typeof views)[number]['id']

function isDataTab(v: unknown): v is DataTab {
  return typeof v === 'string' && views.some((x) => x.id === v)
}

function parseDataTab(raw: unknown): DataTab {
  return isDataTab(raw) ? raw : 'mdc'
}

export function DataPage() {
  const [tab, setTab] = useStoredState<DataTab>('data-tab', 'mdc', parseDataTab)
  const r6 = getSource('r6Results')
  return (
    <>
      <PageHeader
        title="データを見る"
        lead="令和6年度「退院患者調査」の公開集計を、スマホで見やすくしたビューアです。元のExcelから必要な列だけを抜き出しています。"
      />
      <Tabs value={tab} onValueChange={(v) => { if (isDataTab(v)) setTab(v) }}>
        <TabsList className="mb-4 w-full">
          {views.map((v) => (
            <TabsTrigger key={v.id} value={v.id} className="px-1 text-[12px]">
              {v.label}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value="mdc">
          <MdcView />
        </TabsContent>
        <TabsContent value="los">
          <LosView />
        </TabsContent>
        <TabsContent value="facility">
          <FacilityView />
        </TabsContent>
        <TabsContent value="region">
          <RegionView />
        </TabsContent>
        <TabsContent value="keisu">
          <KeisuView />
        </TabsContent>
      </Tabs>
      <p className="mt-6 text-[12px] leading-5 text-muted-foreground">
        退院患者調査の集計表は約90本あり、ここではそのうち4本を使っています（「係数」は係数告示から作成）。すべての表は
        <a href={r6.url} target="_blank" rel="noopener noreferrer" className="mx-0.5 text-primary underline-offset-2 hover:underline">
          厚生労働省のページ
        </a>
        から見られます。
      </p>
    </>
  )
}
