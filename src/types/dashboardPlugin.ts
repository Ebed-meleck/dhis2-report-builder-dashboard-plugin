export type DashboardMode = 'view' | 'edit' | 'print' | string

export interface DashboardFilterItem {
  id: string
  name?: string
  path?: string
}

export interface DashboardItemFilters {
  ou?: DashboardFilterItem[]
  pe?: DashboardFilterItem[]
  [dimensionId: string]: DashboardFilterItem[] | undefined
}

export interface DashboardItemDetails {
  itemTitle?: string
  appUrl?: string
  onRemove?: () => Promise<void>
}

export interface DashboardPluginProps {
  dashboardItemId?: string
  dashboardItemFilters?: DashboardItemFilters
  dashboardMode?: DashboardMode
  setDashboardItemDetails?: (details: DashboardItemDetails) => void
}

export interface DashboardItemConfig {
  dashboardItemId: string
  reportId: string
  reportName?: string
  sourceNamespace?: string
  useDashboardFilters: boolean
  fallbackPeriod?: string
  fallbackOrgUnit?: string
  supportedMode: 'AGGREGATE'
  createdAt: string
  updatedAt: string
}

export interface DashboardItemConfigInput {
  reportId: string
  reportName?: string
  sourceNamespace?: string
  useDashboardFilters?: boolean
  fallbackPeriod?: string
  fallbackOrgUnit?: string
}

export interface DashboardFilters {
  periods: string[]
  organisationUnits: DashboardFilterItem[]
}

export interface ResolvedAggregateFilters {
  periods: string[]
  orgUnitIds: string[]
  orgUnitByHtmlId: Record<string, string>
  selectedOrgUnit?: DashboardFilterItem
  warnings: string[]
  isComplete: boolean
}
