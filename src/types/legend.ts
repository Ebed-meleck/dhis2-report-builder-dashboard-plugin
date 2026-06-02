export type LegendDisplayType = 'color' | 'label' | 'image' | 'pie' | string

export interface LegendSummary {
  id: string
  name: string
  createdAt?: string
  updatedAt?: string
}

export interface LegendItem {
  start: string | number
  end: string | number
  name?: string
  color?: string
  image?: string
}

export interface LegendPeriod {
  name: string
  start?: string
  end?: string
  defaultType?: string
  missingData?: string
  notApplicable?: string
  items?: LegendItem[]
}

export interface LegendContent {
  id: string
  name: string
  periods?: Record<string, LegendPeriod> | null
  createdAt?: string
  updatedAt?: string
}

export interface LegendRenderResult {
  html: string
  style?: Partial<CSSStyleDeclaration>
  warning?: string
}
