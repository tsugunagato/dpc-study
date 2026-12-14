import type { FigureId } from '@/content/types'
import type { ComponentType } from 'react'
import {
  BedFunctionsFigure,
  BillingFlowFigure,
  DpcTreeFigure,
  HitsuyodoFigure,
  HokatsuFigure,
  HospitalSystemsFigure,
  HospitalTypesFigure,
  KeisuStackFigure,
  ReceiptFileFigure,
  SubmitFlowFigure,
  TensuPartsFigure,
} from './boxFigures'
import { DpcCodeFigure, FileMapChapterFigure, MonthTimelineFigure, NdbVennFigure, StairFigure } from './svgFigures'

export const figures: Record<FigureId, ComponentType> = {
  billingFlow: BillingFlowFigure,
  dpcCode: DpcCodeFigure,
  dpcTree: DpcTreeFigure,
  fileMap: FileMapChapterFigure,
  hokatsu: HokatsuFigure,
  tensuParts: TensuPartsFigure,
  stair: StairFigure,
  hospitalTypes: HospitalTypesFigure,
  hospitalSystems: HospitalSystemsFigure,
  keisuStack: KeisuStackFigure,
  submitFlow: SubmitFlowFigure,
  receiptFile: ReceiptFileFigure,
  monthTimeline: MonthTimelineFigure,
  hitsuyodo: HitsuyodoFigure,
  bedFunctions: BedFunctionsFigure,
  ndbVenn: NdbVennFigure,
}
