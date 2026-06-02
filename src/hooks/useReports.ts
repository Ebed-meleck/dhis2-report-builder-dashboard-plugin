import { useEffect, useState } from 'react'
import type { D2DataEngine } from '../types/datastore'
import type {
  ReportBuilderDataStoreDiagnostic,
  ReportSummary,
} from '../types/reportBuilder'
import { discoverReportBuilderReports } from '../services/reportBuilderService'
import { inferReportTypeFromHtml } from '../utils/reportTypes'
import { mockReportContents, mockReports } from '../mocks/reports'

interface UseReportsState {
  reports: ReportSummary[]
  sourceNamespace: string
  diagnostics: ReportBuilderDataStoreDiagnostic[]
  loading: boolean
  error: unknown
  reload: () => void
}

export const useReports = (
  engine: D2DataEngine,
  useMockData = false,
): UseReportsState => {
  const [reports, setReports] = useState<ReportSummary[]>([])
  const [sourceNamespace, setSourceNamespace] = useState('report-builder')
  const [diagnostics, setDiagnostics] = useState<
    ReportBuilderDataStoreDiagnostic[]
  >([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<unknown>(null)
  const [reloadToken, setReloadToken] = useState(0)

  useEffect(() => {
    let active = true

    const loadReports = async (): Promise<void> => {
      setLoading(true)
      setError(null)

      try {
        if (useMockData) {
          const enrichedReports = mockReports.map((report) => ({
            ...report,
            type:
              report.type ??
              inferReportTypeFromHtml(
                mockReportContents[report.id]?.html ?? '',
              ),
          }))
          setReports(enrichedReports)
          setSourceNamespace('report-builder')
          setDiagnostics([
            {
              status: 'ready',
              namespace: 'report-builder',
              reportsKey: 'reports',
              message: 'Using local mock Report Builder reports.',
            },
          ])
          return
        }

        const result = await discoverReportBuilderReports(engine)
        if (active) {
          setReports(result.reports)
          setSourceNamespace(result.sourceNamespace)
          setDiagnostics(result.diagnostics)
        }
      } catch (loadError) {
        if (active) {
          setError(loadError)
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    void loadReports()

    return () => {
      active = false
    }
  }, [engine, reloadToken, useMockData])

  return {
    reports,
    sourceNamespace,
    diagnostics,
    loading,
    error,
    reload: () => setReloadToken((value) => value + 1),
  }
}
