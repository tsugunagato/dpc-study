import type { FigureId } from '@/content/types'
import type { ComponentType } from 'react'
import { BedFunctionsFigure, HitsuyodoFigure, HokatsuFigure, HospitalTypesFigure, KeisuStackFigure, ReceiptFileFigure, SubmitFlowFigure, TensuPartsFigure } from './boxFigures'
import { DpcCodeFigure, FileMapChapterFigure, MonthTimelineFigure, NdbVennFigure, StairFigure } from './svgFigures'

export const figures: Record<FigureId, ComponentType> = {
  dpcCode: DpcCodeFigure,
  fileMap: FileMapChapterFigure,
  hokatsu: HokatsuFigure,
  tensuParts: TensuPartsFigure,
  stair: StairFigure,
  hospitalTypes: HospitalTypesFigure,
  keisuStack: KeisuStackFigure,
  submitFlow: SubmitFlowFigure,
  receiptFile: ReceiptFileFigure,
  monthTimeline: MonthTimelineFigure,
  hitsuyodo: HitsuyodoFigure,
  bedFunctions: BedFunctionsFigure,
  ndbVenn: NdbVennFigure,
}
