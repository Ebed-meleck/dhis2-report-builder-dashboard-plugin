import { useEffect, useMemo, useState } from 'react'
import type { AnalyticsDataValue } from '../types/analytics'
import type { ResolvedAggregateFilters } from '../types/dashboardPlugin'
import type { D2DataEngine } from '../types/datastore'
import type { AggregateDimension } from '../types/reportBuilder'
import { getAggregateAnalyticsValues } from '../services/analyticsService'
import { mockAnalyticsValues } from '../mocks/reports'
import { getUniqueAggregateDx } from '../utils/extractAggregateDimensions'

interface UseAggregateReportDataState {
  values: AnalyticsDataValue[]
  loading: boolean
  error: unknown
}

export const useAggregateReportData = (
  engine: D2DataEngine,
  dimensions: AggregateDimension[],
  resolvedFilters: ResolvedAggregateFilters,
  useMockData = false,
): UseAggregateReportDataState => {
  const [values, setValues] = useState<AnalyticsDataValue[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<unknown>(null)
  const [completedRequestKey, setCompletedRequestKey] = useState<string | null>(
    null,
  )
  const dx = useMemo(() => getUniqueAggregateDx(dimensions), [dimensions])
  const orgUnitIds = useMemo(
    () =>
      resolvedFilters.orgUnitIds.filter((orgUnitId) => !dx.includes(orgUnitId)),
    [dx, resolvedFilters.orgUnitIds],
  )
  const requestKey = useMemo(() => {
    if (
      !resolvedFilters.isComplete ||
      dx.length === 0 ||
      orgUnitIds.length === 0
    ) {
      return null
    }

    return JSON.stringify({
      dx,
      orgUnitIds,
      periods: resolvedFilters.periods,
    })
  }, [dx, orgUnitIds, resolvedFilters.isComplete, resolvedFilters.periods])

  useEffect(() => {
    let active = true

    const loadValues = async (): Promise<void> => {
      if (!requestKey) {
        if (active) {
          setValues([])
          setLoading(false)
          setError(null)
          setCompletedRequestKey(null)
        }
        return
      }

      setLoading(true)
      setError(null)

      try {
        const loadedValues = useMockData
          ? mockAnalyticsValues.filter(
              (value) =>
                dx.includes(value.dataElement) &&
                orgUnitIds.includes(value.orgUnit),
            )
          : await getAggregateAnalyticsValues(engine, {
              dx,
              periods: resolvedFilters.periods,
              orgUnits: orgUnitIds,
            })

        if (active) {
          setValues(loadedValues)
          setCompletedRequestKey(requestKey)
        }
      } catch (loadError) {
        if (active) {
          setValues([])
          setError(loadError)
          setCompletedRequestKey(requestKey)
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    void loadValues()

    return () => {
      active = false
    }
  }, [dx, engine, orgUnitIds, resolvedFilters.periods, requestKey, useMockData])

  return {
    values,
    loading:
      loading || (Boolean(requestKey) && completedRequestKey !== requestKey),
    error,
  }
}
