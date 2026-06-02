export const DHIS2_API_VERSION = 41

const DHIS2_APP_PATH_MARKERS = ['/api/', '/apps/', '/dhis-web-']

export const getDhis2BaseUrl = (): string | undefined => {
  if (typeof window === 'undefined') {
    return undefined
  }

  const { origin, pathname } = window.location

  for (const marker of DHIS2_APP_PATH_MARKERS) {
    const markerIndex = pathname.indexOf(marker)

    if (markerIndex >= 0) {
      return `${origin}${pathname.slice(0, markerIndex)}`
    }
  }

  return origin
}

export const getReportBuilderAppUrl = (): string | undefined => {
  const baseUrl = getDhis2BaseUrl()

  if (!baseUrl) {
    return undefined
  }

  return `${baseUrl}/api/apps/report-builder/index.html`
}
