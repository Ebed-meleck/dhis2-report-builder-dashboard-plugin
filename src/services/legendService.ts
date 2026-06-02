import type {
  LegendContent,
  LegendDisplayType,
  LegendItem,
  LegendPeriod,
  LegendRenderResult,
} from '../types/legend'

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')

const normalizeNumber = (value: string | number | undefined): number =>
  typeof value === 'number' ? value : Number(value)

const parsePeriodDate = (period: string): Date => {
  if (/^\d{4}$/.test(period)) {
    return new Date(Number(period), 0, 1)
  }

  if (/^\d{6}$/.test(period)) {
    return new Date(Number(period.slice(0, 4)), Number(period.slice(4)) - 1, 1)
  }

  if (/^\d{8}$/.test(period)) {
    return new Date(
      Number(period.slice(0, 4)),
      Number(period.slice(4, 6)) - 1,
      Number(period.slice(6, 8)),
    )
  }

  if (period === 'LAST_YEAR') {
    const now = new Date()
    return new Date(now.getFullYear() - 1, 0, 1)
  }

  return new Date()
}

const dateValue = (value?: string): number | undefined => {
  if (!value) {
    return undefined
  }

  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? undefined : parsed.getTime()
}

const getPeriodStart = (period: LegendPeriod): number | undefined =>
  dateValue(period.start ?? period.name.split('_')[0])

const getPeriodEnd = (period: LegendPeriod): number | undefined =>
  dateValue(period.end ?? period.name.split('_')[1])

export const selectLegendPeriod = (
  legendContent: LegendContent | undefined,
  analyticsPeriod: string,
): LegendPeriod | null => {
  const periods = Object.values(legendContent?.periods ?? {})
  if (periods.length === 0) {
    return null
  }

  const selectedDate = parsePeriodDate(analyticsPeriod).getTime()

  const exactPeriod = periods.find((period) => {
    const start = getPeriodStart(period)
    const end = getPeriodEnd(period)

    if (!start) {
      return false
    }

    if (!end) {
      return start <= selectedDate
    }

    return start <= selectedDate && selectedDate <= end
  })

  return exactPeriod ?? periods[0] ?? null
}

const findLegendItem = (
  items: LegendItem[] | undefined,
  value: string,
): LegendItem | undefined => {
  const numberValue = Number(value)

  if (!Number.isFinite(numberValue)) {
    return undefined
  }

  return items?.find((item) => {
    const start = normalizeNumber(item.start)
    const end = normalizeNumber(item.end)

    if (!Number.isFinite(start) || !Number.isFinite(end)) {
      return false
    }

    return numberValue >= start && numberValue <= end
  })
}

const renderDefaultLegendValue = (
  legendPeriod: LegendPeriod,
  defaultValue: string | undefined,
): LegendRenderResult => {
  if (!defaultValue) {
    return {
      html: '',
    }
  }

  if (legendPeriod.defaultType === 'COLOR') {
    return {
      html: '',
      style: {
        backgroundColor: defaultValue,
      },
    }
  }

  if (legendPeriod.defaultType === 'IMAGE') {
    return {
      html: `<img src="${escapeHtml(defaultValue)}" alt="" style="width: 40px; height: 40px; object-fit: contain;" />`,
    }
  }

  return {
    html: `<span>${escapeHtml(defaultValue)}</span>`,
  }
}

export const renderLegendValue = (params: {
  legendContent?: LegendContent
  legendType?: LegendDisplayType
  value?: string
  analyticsPeriod: string
}): LegendRenderResult => {
  const legendPeriod = selectLegendPeriod(
    params.legendContent,
    params.analyticsPeriod,
  )

  if (!legendPeriod) {
    return {
      html: escapeHtml(params.value ?? ''),
      warning: params.legendContent
        ? `Legend ${params.legendContent.name} has no usable period.`
        : 'Legend content is missing.',
    }
  }

  if (!params.value) {
    return renderDefaultLegendValue(legendPeriod, legendPeriod.missingData)
  }

  const item = findLegendItem(legendPeriod.items, params.value)

  if (!item) {
    return {
      html: escapeHtml(params.value),
      warning: `No legend interval matched value ${params.value}.`,
    }
  }

  if (params.legendType === 'color') {
    return {
      html: `<span style="font-weight: 700;">${escapeHtml(params.value)}</span>`,
      style: {
        backgroundColor: item.color ?? '',
        color: '#ffffff',
        textAlign: 'center',
      },
    }
  }

  if (params.legendType === 'label') {
    return {
      html: `<span>${escapeHtml(item.name ?? params.value)}</span>`,
    }
  }

  if (params.legendType === 'image') {
    return {
      html: item.image
        ? `<img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name ?? '')}" style="width: 40px; height: 40px; object-fit: contain;" />`
        : escapeHtml(params.value),
    }
  }

  return {
    html: escapeHtml(params.value),
    warning: `Legend display type ${params.legendType ?? 'unknown'} is not supported in V1.`,
  }
}
