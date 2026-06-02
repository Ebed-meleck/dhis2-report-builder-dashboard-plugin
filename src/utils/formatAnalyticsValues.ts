import type { AnalyticsDataValue } from '../types/analytics'

export const makeAnalyticsDxId = (value: AnalyticsDataValue): string =>
  value.categoryOptionCombo
    ? `${value.dataElement}.${value.categoryOptionCombo}`
    : value.dataElement

export const makeAnalyticsValueKey = (dx: string, orgUnit: string): string =>
  `${dx}|${orgUnit}`

export const createAnalyticsValueMap = (
  values: AnalyticsDataValue[],
): Map<string, AnalyticsDataValue> => {
  const valueMap = new Map<string, AnalyticsDataValue>()

  values.forEach((value) => {
    valueMap.set(
      makeAnalyticsValueKey(makeAnalyticsDxId(value), value.orgUnit),
      value,
    )
  })

  return valueMap
}
