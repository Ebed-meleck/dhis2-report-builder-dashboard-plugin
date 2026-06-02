import type { ReportType } from '../types/reportBuilder'

export const REPORT_BUILDER_NAMESPACE = 'report-builder'
export const REPORT_BUILDER_NAMESPACE_CANDIDATES = [REPORT_BUILDER_NAMESPACE]
export const REPORTS_KEY = 'reports'
export const LEGENDS_KEY = 'legends'
export const SMS_CONFIGS_KEY = 'smsConfigs'
export const REPORT_CONTENT_KEY_PREFIX = 'REPORT_'
export const LEGEND_CONTENT_KEY_PREFIX = 'LEGEND_'

export const PLUGIN_NAMESPACE = 'report-builder-dashboard-plugin'
export const DASHBOARD_ITEM_CONFIG_KEY_PREFIX = 'DASHBOARD_ITEM_'

export const AGGREGATE_DATA_TYPE = 'AGGREGATE'
export const TRACKER_DATA_TYPE = 'TRACKER'
export const OTHER_ELEMENT_DATA_TYPE = 'OTHER_ELEMENT'
export const SELECTED_DATE_DATA_IS = 'SELECTED_DATE'
export const ORGANISATION_UNIT_NAME_DATA_IS = 'ORGANISATION_UNIT_NAME'
export const CURRENT_ORG_UNIT_REF = 'CURRENT'
export const PARENT_ORG_UNIT_REF_PREFIX = 'PARENT_'

export const inferReportTypeFromHtml = (html: string): ReportType => {
  if (!html.trim()) {
    return 'UNKNOWN'
  }

  const parser = new DOMParser()
  const doc = parser.parseFromString(html, 'text/html')

  if (doc.querySelector(`[data-type="${AGGREGATE_DATA_TYPE}"]`)) {
    return 'AGGREGATE'
  }

  if (doc.querySelector(`[data-type="${TRACKER_DATA_TYPE}"]`)) {
    return 'TRACKER'
  }

  return 'UNKNOWN'
}

export const makeReportContentKey = (reportId: string): string =>
  `${REPORT_CONTENT_KEY_PREFIX}${reportId}`

export const makeLegendContentKey = (legendId: string): string =>
  `${LEGEND_CONTENT_KEY_PREFIX}${legendId}`

export const makeDashboardItemConfigKey = (dashboardItemId: string): string =>
  `${DASHBOARD_ITEM_CONFIG_KEY_PREFIX}${dashboardItemId}`
