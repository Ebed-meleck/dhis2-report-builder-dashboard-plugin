import type { AnalyticsDataValue } from '../types/analytics'
import type {
  DashboardItemConfig,
  ResolvedAggregateFilters,
} from '../types/dashboardPlugin'
import type { LegendContent } from '../types/legend'
import type { AggregateDimension } from '../types/reportBuilder'
import { renderLegendValue } from '../services/legendService'
import {
  createAnalyticsValueMap,
  makeAnalyticsValueKey,
} from './formatAnalyticsValues'
import { injectOtherElementsIntoDocument } from './injectOtherElementsIntoHtml'
import { parseReportHtml } from './parseReportHtml'
import { AGGREGATE_DATA_TYPE, getReportElementsByDataType } from './reportTypes'
import { sanitizeReportHtml } from './sanitizeReportHtml'

const resetElement = (element: HTMLElement): void => {
  element.textContent = ''
  element.style.backgroundColor = ''
  element.style.color = ''
  element.style.textAlign = ''
}

const findElementsByHtmlId = (
  document: Document,
  htmlId: string,
): HTMLElement[] =>
  getReportElementsByDataType(document, AGGREGATE_DATA_TYPE).filter(
    (element) => element.getAttribute('id') === htmlId,
  )

export const injectAggregateValuesIntoHtml = (params: {
  html: string
  dimensions: AggregateDimension[]
  values: AnalyticsDataValue[]
  legendContents: LegendContent[]
  config: DashboardItemConfig
  resolvedFilters: ResolvedAggregateFilters
}): string => {
  // Parse the original HTML directly so that <head> styles and <link> elements
  // remain accessible in doc.head throughout the injection process.
  // Sanitizing first then re-parsing caused DOMParser to move the styles back
  // to <head>, which serializeReportDocument (body.innerHTML only) then lost.
  const doc = parseReportHtml(params.html)
  const valueMap = createAnalyticsValueMap(params.values)
  const legendById = new Map(
    params.legendContents.map((legendContent) => [
      legendContent.id,
      legendContent,
    ]),
  )
  const analyticsPeriod =
    params.resolvedFilters.periods[0] ?? params.config.fallbackPeriod ?? ''

  params.dimensions.forEach((dimension) => {
    const orgUnitId = params.resolvedFilters.orgUnitByHtmlId[dimension.htmlId]
    const analyticsValue = orgUnitId
      ? valueMap.get(makeAnalyticsValueKey(dimension.dx, orgUnitId))
      : undefined

    findElementsByHtmlId(doc, dimension.htmlId).forEach((element) => {
      resetElement(element)

      if (dimension.hasLegend) {
        const legendResult = renderLegendValue({
          legendContent: dimension.legendId
            ? legendById.get(dimension.legendId)
            : undefined,
          legendType: dimension.legendType,
          value: analyticsValue?.value,
          analyticsPeriod,
        })

        element.innerHTML = legendResult.html

        if (legendResult.style) {
          Object.assign(element.style, legendResult.style)
        }

        return
      }

      element.textContent = analyticsValue?.value ?? ''
    })
  })

  injectOtherElementsIntoDocument({
    document: doc,
    config: params.config,
    resolvedFilters: params.resolvedFilters,
  })

  // Use the full document HTML (outerHTML) so sanitizeReportHtml can find
  // <head> styles and move them into the body before serializing.
  // Using body.innerHTML alone loses any head-level <style>/<link> elements.
  return sanitizeReportHtml(doc.documentElement.outerHTML)
}
