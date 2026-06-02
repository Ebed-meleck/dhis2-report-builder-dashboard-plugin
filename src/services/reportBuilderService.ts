import type { D2DataEngine } from '../types/datastore'
import type { LegendContent, LegendSummary } from '../types/legend'
import type {
  ReportBuilderDataStoreDiagnostic,
  ReportBuilderReportsResult,
  ReportContent,
  ReportSummary,
} from '../types/reportBuilder'
import {
  getDataStoreValue,
  getErrorMessage,
  isNotFoundError,
  isUnauthorizedError,
  listDataStoreKeys,
  listDataStoreNamespaces,
} from './dataStoreService'
import {
  LEGENDS_KEY,
  REPORTS_KEY,
  REPORT_BUILDER_NAMESPACE,
  REPORT_BUILDER_NAMESPACE_CANDIDATES,
  inferReportTypeFromHtml,
  makeLegendContentKey,
  makeReportContentKey,
} from '../utils/reportTypes'

const ensureArray = <TValue>(value: unknown): TValue[] =>
  Array.isArray(value) ? (value as TValue[]) : []

const unique = (values: string[]): string[] => Array.from(new Set(values))

const looksLikeReportBuilderNamespace = (namespace: string): boolean => {
  const normalized = namespace.toLowerCase()
  return normalized.includes('report') || normalized.includes('builder')
}

const withSourceNamespace = (
  reports: ReportSummary[],
  namespace: string,
): ReportSummary[] =>
  reports.map((report) => ({
    ...report,
    sourceNamespace: namespace,
  }))

const diagnoseNamespaceKeys = async (
  engine: D2DataEngine,
  namespace: string,
): Promise<ReportBuilderDataStoreDiagnostic> => {
  try {
    const keys = await listDataStoreKeys(engine, namespace)

    return {
      status: keys.includes(REPORTS_KEY)
        ? 'invalid-reports-format'
        : 'reports-key-missing',
      namespace,
      reportsKey: REPORTS_KEY,
      keys,
      message: keys.includes(REPORTS_KEY)
        ? `The namespace "${namespace}" contains "${REPORTS_KEY}", but it could not be read as a report list.`
        : `The namespace "${namespace}" exists, but it does not contain the "${REPORTS_KEY}" key.`,
    }
  } catch (error) {
    if (isUnauthorizedError(error)) {
      return {
        status: 'unauthorized',
        namespace,
        reportsKey: REPORTS_KEY,
        message: `The current user cannot list keys in the "${namespace}" Data Store namespace.`,
        errorMessage: getErrorMessage(error),
      }
    }

    if (isNotFoundError(error)) {
      return {
        status: 'namespace-missing',
        namespace,
        reportsKey: REPORTS_KEY,
        message: `The "${namespace}" Data Store namespace was not found.`,
        errorMessage: getErrorMessage(error),
      }
    }

    return {
      status: 'error',
      namespace,
      reportsKey: REPORTS_KEY,
      message: `Unable to inspect the "${namespace}" Data Store namespace.`,
      errorMessage: getErrorMessage(error),
    }
  }
}

const readReportsFromNamespace = async (
  engine: D2DataEngine,
  namespace: string,
): Promise<{
  reports: ReportSummary[]
  diagnostic: ReportBuilderDataStoreDiagnostic
}> => {
  try {
    const rawReports = await getDataStoreValue<unknown>(
      engine,
      namespace,
      REPORTS_KEY,
    )

    if (!Array.isArray(rawReports)) {
      return {
        reports: [],
        diagnostic: {
          status: 'invalid-reports-format',
          namespace,
          reportsKey: REPORTS_KEY,
          message: `The "${namespace}/${REPORTS_KEY}" Data Store value exists, but it is not an array.`,
        },
      }
    }

    const reports = withSourceNamespace(
      ensureArray<ReportSummary>(rawReports),
      namespace,
    )

    return {
      reports,
      diagnostic: {
        status: reports.length > 0 ? 'ready' : 'empty-reports',
        namespace,
        reportsKey: REPORTS_KEY,
        message:
          reports.length > 0
            ? `Found ${reports.length} Report Builder report(s) in "${namespace}/${REPORTS_KEY}".`
            : `The "${namespace}/${REPORTS_KEY}" report list exists but is empty.`,
      },
    }
  } catch (error) {
    if (isUnauthorizedError(error)) {
      return {
        reports: [],
        diagnostic: {
          status: 'unauthorized',
          namespace,
          reportsKey: REPORTS_KEY,
          message: `The current user cannot read "${namespace}/${REPORTS_KEY}".`,
          errorMessage: getErrorMessage(error),
        },
      }
    }

    if (isNotFoundError(error)) {
      return {
        reports: [],
        diagnostic: await diagnoseNamespaceKeys(engine, namespace),
      }
    }

    return {
      reports: [],
      diagnostic: {
        status: 'error',
        namespace,
        reportsKey: REPORTS_KEY,
        message: `Unable to read "${namespace}/${REPORTS_KEY}".`,
        errorMessage: getErrorMessage(error),
      },
    }
  }
}

export const discoverReportBuilderReports = async (
  engine: D2DataEngine,
): Promise<ReportBuilderReportsResult> => {
  const diagnostics: ReportBuilderDataStoreDiagnostic[] = []
  let namespaces = [...REPORT_BUILDER_NAMESPACE_CANDIDATES]

  try {
    const discoveredNamespaces = await listDataStoreNamespaces(engine)
    namespaces = unique([
      ...namespaces,
      ...discoveredNamespaces.filter(looksLikeReportBuilderNamespace),
    ])
  } catch {
    namespaces = unique(namespaces)
  }

  for (const namespace of namespaces) {
    const result = await readReportsFromNamespace(engine, namespace)
    diagnostics.push(result.diagnostic)

    if (result.reports.length > 0) {
      return {
        reports: result.reports,
        sourceNamespace: namespace,
        diagnostics,
      }
    }
  }

  return {
    reports: [],
    sourceNamespace: REPORT_BUILDER_NAMESPACE,
    diagnostics,
  }
}

export const getReports = async (
  engine: D2DataEngine,
): Promise<ReportSummary[]> => {
  const result = await discoverReportBuilderReports(engine)
  return result.reports
}

export const getReportContent = async (
  engine: D2DataEngine,
  reportId: string,
  namespace = REPORT_BUILDER_NAMESPACE,
): Promise<ReportContent> => {
  const content = await getDataStoreValue<ReportContent>(
    engine,
    namespace,
    makeReportContentKey(reportId),
  )

  return {
    ...content,
    type: inferReportTypeFromHtml(content.html ?? ''),
  } as ReportContent
}

export const getLegends = async (
  engine: D2DataEngine,
  namespace = REPORT_BUILDER_NAMESPACE,
): Promise<LegendSummary[]> => {
  try {
    const legends = await getDataStoreValue<LegendSummary[]>(
      engine,
      namespace,
      LEGENDS_KEY,
    )

    return ensureArray<LegendSummary>(legends)
  } catch (error) {
    if (isNotFoundError(error)) {
      return []
    }

    throw error
  }
}

export const getLegendContent = async (
  engine: D2DataEngine,
  legendId: string,
  namespace = REPORT_BUILDER_NAMESPACE,
): Promise<LegendContent | null> => {
  try {
    return await getDataStoreValue<LegendContent>(
      engine,
      namespace,
      makeLegendContentKey(legendId),
    )
  } catch (error) {
    if (isNotFoundError(error)) {
      return null
    }

    throw error
  }
}
