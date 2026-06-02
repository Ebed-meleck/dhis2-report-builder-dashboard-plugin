export interface AnalyticsDataValue {
  dataElement: string
  categoryOptionCombo?: string
  orgUnit: string
  period?: string
  value: string
}

export interface AnalyticsDataValueSetResponse {
  dataValues?: AnalyticsDataValue[]
  status?: string
  message?: string
}

export interface AnalyticsRequest {
  dx: string[]
  periods: string[]
  orgUnits: string[]
}
