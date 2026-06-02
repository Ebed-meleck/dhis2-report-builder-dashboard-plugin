import type {
  DashboardFilterItem,
  DashboardItemConfig,
  DashboardItemFilters,
} from '../types/dashboardPlugin'
import type { AggregateDimension } from '../types/reportBuilder'
import { getDhis2BaseUrl } from './dhis2Runtime'
import { getUniqueAggregateDx } from './extractAggregateDimensions'

export interface ReportRuntimePayload {
  dashboardItemFilters: DashboardItemFilters
  default_ou?: DashboardFilterItem
  default_period?: string
  server_url: string
  serverUrl: string
}

const uniqueItems = (items: DashboardFilterItem[]): DashboardFilterItem[] => {
  const seen = new Set<string>()

  return items.filter((item) => {
    if (!item.id || seen.has(item.id)) {
      return false
    }

    seen.add(item.id)
    return true
  })
}

const filterItems = (
  items: DashboardFilterItem[] | undefined,
  blockedIds: Set<string>,
): DashboardFilterItem[] =>
  uniqueItems(
    items
      ?.filter((item) => item.id && !blockedIds.has(item.id))
      .map((item) => ({
        ...item,
        name: item.name ?? item.id,
      })) ?? [],
  )

const fallbackItem = (
  value: string | undefined,
  blockedIds: Set<string>,
): DashboardFilterItem[] => {
  const id = value?.trim()

  if (!id || blockedIds.has(id)) {
    return []
  }

  return [{ id, name: id }]
}

export const buildReportRuntimePayload = (params: {
  config: DashboardItemConfig
  dashboardItemFilters?: DashboardItemFilters
  dimensions: AggregateDimension[]
}): ReportRuntimePayload => {
  const blockedIds = new Set(getUniqueAggregateDx(params.dimensions))
  const dashboardPeriodItems = params.config.useDashboardFilters
    ? filterItems(params.dashboardItemFilters?.pe, blockedIds)
    : []
  const dashboardOrgUnitItems = params.config.useDashboardFilters
    ? filterItems(params.dashboardItemFilters?.ou, blockedIds)
    : []
  const periodItems =
    dashboardPeriodItems.length > 0
      ? dashboardPeriodItems
      : fallbackItem(params.config.fallbackPeriod, blockedIds)
  const orgUnitItems =
    dashboardOrgUnitItems.length > 0
      ? dashboardOrgUnitItems
      : fallbackItem(params.config.fallbackOrgUnit, blockedIds)
  const serverUrl = getDhis2BaseUrl() ?? ''

  return {
    dashboardItemFilters: {
      pe: periodItems,
      ou: orgUnitItems,
    },
    default_period: periodItems[periodItems.length - 1]?.id,
    default_ou: orgUnitItems[orgUnitItems.length - 1],
    server_url: serverUrl,
    serverUrl,
  }
}

export const makeReportRuntimePayloadKey = (
  payload: ReportRuntimePayload,
): string =>
  JSON.stringify({
    default_ou: payload.default_ou?.id,
    default_period: payload.default_period,
    ou: payload.dashboardItemFilters.ou?.map((item) => item.id) ?? [],
    pe: payload.dashboardItemFilters.pe?.map((item) => item.id) ?? [],
    server_url: payload.server_url,
  })
