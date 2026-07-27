import type {
  DashboardItemConfig,
  ResolvedAggregateFilters,
} from '../types/dashboardPlugin'
import {
  ORGANISATION_UNIT_NAME_DATA_IS,
  OTHER_ELEMENT_DATA_TYPE,
  SELECTED_DATE_DATA_IS,
  getReportElementsByDataType,
} from './reportTypes'

export const injectOtherElementsIntoDocument = (params: {
  document: Document
  config: DashboardItemConfig
  resolvedFilters: ResolvedAggregateFilters
}): void => {
  const selectedPeriod =
    params.resolvedFilters.periods[0] ?? params.config.fallbackPeriod ?? ''
  const selectedOrgUnitName =
    params.resolvedFilters.selectedOrgUnit?.name ??
    params.config.fallbackOrgUnit ??
    ''

  getReportElementsByDataType(params.document, OTHER_ELEMENT_DATA_TYPE).forEach(
    (element) => {
      const dataIs = element.getAttribute('data-is')

      if (dataIs === SELECTED_DATE_DATA_IS) {
        element.textContent = selectedPeriod
      }

      if (dataIs === ORGANISATION_UNIT_NAME_DATA_IS) {
        element.textContent = selectedOrgUnitName
      }
    },
  )
}
