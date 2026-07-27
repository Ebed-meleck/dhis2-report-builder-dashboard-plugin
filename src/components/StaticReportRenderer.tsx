import { useMemo } from 'react'
import type { ReportContent } from '../types/reportBuilder'
import { sanitizeReportHtml } from '../utils/sanitizeReportHtml'
import { ExecutableReportHtml } from './ExecutableReportHtml'

interface StaticReportRendererProps {
  reportContent: ReportContent
}

export const StaticReportRenderer = ({
  reportContent,
}: StaticReportRendererProps) => {
  const renderedHtml = useMemo(
    () => sanitizeReportHtml(reportContent.html),
    [reportContent.html],
  )
  const runtimePayload = useMemo(() => ({}), [])
  const runtimePayloadKey = `static:${reportContent.id}:${
    reportContent.updatedAt ?? ''
  }`

  return (
    <ExecutableReportHtml
      html={renderedHtml}
      payload={runtimePayload}
      payloadKey={runtimePayloadKey}
      ready
      sourceHtml={reportContent.html}
    />
  )
}
