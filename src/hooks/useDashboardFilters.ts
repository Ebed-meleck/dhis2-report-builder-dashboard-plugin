import { useMemo } from 'react'
import type {
  DashboardItemConfig,
  DashboardItemFilters,
  ResolvedAggregateFilters,
} from '../types/dashboardPlugin'
import type { AggregateDimension } from '../types/reportBuilder'
import { resolveAggregateFilters } from '../utils/resolveDashboardFilters'

export const useDashboardFilters = (
  dimensions: AggregateDimension[],
  dashboardItemFilters: DashboardItemFilters | undefined,
  config: DashboardItemConfig,
): ResolvedAggregateFilters =>
  useMemo(
    () =>
      resolveAggregateFilters({
        dimensions,
        dashboardItemFilters,
        config,
      }),
    [config, dashboardItemFilters, dimensions],
  )
