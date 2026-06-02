import type { AggregateDimension } from '../types/reportBuilder'
import { AGGREGATE_DATA_TYPE, CURRENT_ORG_UNIT_REF } from './reportTypes'
import { parseReportHtml } from './parseReportHtml'

const isYes = (value: string | null): boolean =>
  value?.trim().toUpperCase() === 'YES'

export const extractAggregateDimensions = (
  html: string,
): AggregateDimension[] => {
  const doc = parseReportHtml(html)
  const elements = Array.from(
    doc.querySelectorAll<HTMLElement>(`[data-type="${AGGREGATE_DATA_TYPE}"]`),
  )

  return elements.reduce<AggregateDimension[]>((dimensions, element) => {
    const htmlId = element.getAttribute('id')?.trim()
    if (!htmlId) {
      return dimensions
    }

    const parts = htmlId.split('|').map((part) => part.trim())
    const dx = parts[0]
    const orgUnitRef = parts[1] || CURRENT_ORG_UNIT_REF

    if (!dx) {
      return dimensions
    }

    const hasLegend = isYes(element.getAttribute('data-has-legend'))
    const hasOrganisationUnitGroup = isYes(
      element.getAttribute('data-has-organisationunitgroup'),
    )

    const dimension: AggregateDimension = {
      htmlId,
      dx,
      orgUnitRef,
      hasLegend,
      hasOrganisationUnitGroup,
      elementId: element.id,
    }

    if (hasLegend) {
      dimension.legendId = parts[2]
      dimension.legendType = parts[3]
      dimension.orgUnitGroupId = parts[4]
    } else if (hasOrganisationUnitGroup) {
      dimension.orgUnitGroupId = parts[2]
    }

    dimensions.push(dimension)
    return dimensions
  }, [])
}

export const getUniqueAggregateDx = (
  dimensions: AggregateDimension[],
): string[] => Array.from(new Set(dimensions.map((dimension) => dimension.dx)))

export const getUniqueLegendIds = (
  dimensions: AggregateDimension[],
): string[] =>
  Array.from(
    new Set(
      dimensions
        .map((dimension) => dimension.legendId)
        .filter((legendId): legendId is string => Boolean(legendId)),
    ),
  )
