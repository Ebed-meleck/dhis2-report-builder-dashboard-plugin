import type {
  AnalyticsDataValue,
  AnalyticsDataValueSetResponse,
  AnalyticsRequest,
} from '../types/analytics'
import type { D2DataEngine } from '../types/datastore'

const makeAnalyticsResource = (request: AnalyticsRequest): string => {
  const dimensions = [
    `dx:${request.dx.join(';')}`,
    `pe:${request.periods.join(';')}`,
    `ou:${request.orgUnits.join(';')}`,
  ]
  const queryString = dimensions
    .map((dimension) => `dimension=${encodeURIComponent(dimension)}`)
    .join('&')

  return `../analytics/dataValueSet.json?${queryString}`
}

export const getAggregateAnalyticsValues = async (
  engine: D2DataEngine,
  request: AnalyticsRequest,
): Promise<AnalyticsDataValue[]> => {
  if (
    request.dx.length === 0 ||
    request.periods.length === 0 ||
    request.orgUnits.length === 0
  ) {
    return []
  }

  const response = await engine.query<{
    analytics: AnalyticsDataValueSetResponse
  }>({
    analytics: {
      resource: makeAnalyticsResource(request),
    },
  })

  if (response.analytics.status === 'ERROR') {
    throw new Error(
      response.analytics.message ?? 'DHIS2 analytics request failed',
    )
  }

  return response.analytics.dataValues ?? []
}
