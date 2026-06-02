import { useEffect, useState } from 'react'
import type { D2DataEngine } from '../types/datastore'
import type { ReportContent } from '../types/reportBuilder'
import { getReportContent } from '../services/reportBuilderService'
import { mockReportContents } from '../mocks/reports'

interface UseReportContentState {
  reportContent: ReportContent | null
  loading: boolean
  error: unknown
}

export const useReportContent = (
  engine: D2DataEngine,
  reportId: string | undefined,
  sourceNamespace: string | undefined,
  useMockData = false,
): UseReportContentState => {
  const [reportContent, setReportContent] = useState<ReportContent | null>(null)
  const [loading, setLoading] = useState(Boolean(reportId))
  const [error, setError] = useState<unknown>(null)

  useEffect(() => {
    let active = true

    const loadReportContent = async (): Promise<void> => {
      if (!reportId) {
        setReportContent(null)
        setLoading(false)
        setError(null)
        return
      }

      setLoading(true)
      setError(null)

      try {
        const content = useMockData
          ? mockReportContents[reportId]
          : await getReportContent(engine, reportId, sourceNamespace)

        if (active) {
          setReportContent(content ?? null)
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

    void loadReportContent()

    return () => {
      active = false
    }
  }, [engine, reportId, sourceNamespace, useMockData])

  return {
    reportContent,
    loading,
    error,
  }
}
