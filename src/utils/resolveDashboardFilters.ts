import type { AggregateDimension } from '../types/reportBuilder'
import type {
  DashboardFilterItem,
  DashboardFilters,
  DashboardItemConfig,
  DashboardItemFilters,
  ResolvedAggregateFilters,
} from '../types/dashboardPlugin'
import { CURRENT_ORG_UNIT_REF, PARENT_ORG_UNIT_REF_PREFIX } from './reportTypes'

const defined = <TValue>(value: TValue | null | undefined): value is TValue =>
  value !== null && value !== undefined

const getFilterItems = (
  filters: DashboardItemFilters | undefined,
  dimension: string,
): DashboardFilterItem[] =>
  filters?.[dimension]?.filter((item) => item.id) ?? []

export const normalizeDashboardFilters = (
  filters?: DashboardItemFilters,
): DashboardFilters => ({
  periods: getFilterItems(filters, 'pe').map((period) => period.id),
  organisationUnits: getFilterItems(filters, 'ou'),
})

const getFallbackOrgUnit = (
  config: DashboardItemConfig,
): DashboardFilterItem | undefined =>
  config.fallbackOrgUnit
    ? {
        id: config.fallbackOrgUnit,
        name: config.fallbackOrgUnit,
      }
    : undefined

const getSelectedOrgUnit = (
  dashboardFilters: DashboardFilters,
  config: DashboardItemConfig,
): DashboardFilterItem | undefined => {
  if (config.useDashboardFilters && dashboardFilters.organisationUnits[0]) {
    return dashboardFilters.organisationUnits[0]
  }

  return getFallbackOrgUnit(config)
}

const getPeriods = (
  dashboardFilters: DashboardFilters,
  config: DashboardItemConfig,
): string[] => {
  if (config.useDashboardFilters && dashboardFilters.periods.length > 0) {
    return dashboardFilters.periods
  }

  return config.fallbackPeriod ? [config.fallbackPeriod] : []
}

const getPathSegments = (path?: string): string[] =>
  path
    ?.split('/')
    .map((segment) => segment.trim())
    .filter(Boolean) ?? []

export const resolveOrgUnitRef = (
  orgUnitRef: string,
  selectedOrgUnit: DashboardFilterItem | undefined,
  fallbackOrgUnit?: string,
): string | undefined => {
  if (!selectedOrgUnit && fallbackOrgUnit) {
    return fallbackOrgUnit
  }

  if (!selectedOrgUnit) {
    return undefined
  }

  if (orgUnitRef === CURRENT_ORG_UNIT_REF) {
    return selectedOrgUnit.id
  }

  if (orgUnitRef.startsWith(PARENT_ORG_UNIT_REF_PREFIX)) {
    const parentDistance = Number(
      orgUnitRef.slice(PARENT_ORG_UNIT_REF_PREFIX.length),
    )
    const pathSegments = getPathSegments(selectedOrgUnit.path)

    if (Number.isFinite(parentDistance) && pathSegments.length > 0) {
      const selectedIndex = pathSegments.length - 1
      const parentIndex = selectedIndex - parentDistance
      return pathSegments[parentIndex]
    }

    return fallbackOrgUnit ?? selectedOrgUnit.id
  }

  return orgUnitRef
}

export const resolveAggregateFilters = (params: {
  dimensions: AggregateDimension[]
  dashboardItemFilters?: DashboardItemFilters
  config: DashboardItemConfig
}): ResolvedAggregateFilters => {
  const dashboardFilters = normalizeDashboardFilters(
    params.dashboardItemFilters,
  )
  const periods = getPeriods(dashboardFilters, params.config)
  const selectedOrgUnit = getSelectedOrgUnit(dashboardFilters, params.config)
  const warnings: string[] = []
  const orgUnitByHtmlId: Record<string, string> = {}
  let unresolvedOrgUnitCount = 0

  params.dimensions.forEach((dimension) => {
    const orgUnitId = resolveOrgUnitRef(
      dimension.orgUnitRef,
      selectedOrgUnit,
      params.config.fallbackOrgUnit,
    )

    if (orgUnitId) {
      orgUnitByHtmlId[dimension.htmlId] = orgUnitId
      return
    }

    unresolvedOrgUnitCount += 1
  })

  if (unresolvedOrgUnitCount > 0) {
    warnings.push(
      `Organisation unit cannot be resolved for ${unresolvedOrgUnitCount} aggregate element(s).`,
    )
  }

  if (periods.length === 0) {
    warnings.push('No period is available from dashboard filters or fallback.')
  }

  if (!selectedOrgUnit && !params.config.fallbackOrgUnit) {
    warnings.push(
      'No organisation unit is available from dashboard filters or fallback.',
    )
  }

  const orgUnitIds = Array.from(
    new Set(Object.values(orgUnitByHtmlId).filter(defined)),
  )

  return {
    periods,
    orgUnitIds,
    orgUnitByHtmlId,
    selectedOrgUnit,
    warnings,
    isComplete: periods.length > 0 && orgUnitIds.length > 0,
  }
}
