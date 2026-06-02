import type {
  DashboardItemConfig,
  DashboardItemFilters,
} from '../types/dashboardPlugin'
import type { D2DataEngine } from '../types/datastore'
import type { ReportContent } from '../types/reportBuilder'
import { inferReportTypeFromHtml } from '../utils/reportTypes'
import { AggregateReportRenderer } from './AggregateReportRenderer'
import { ErrorState } from './ErrorState'

interface ReportRendererProps {
  engine: D2DataEngine
  reportContent: ReportContent
  config: DashboardItemConfig
  dashboardItemFilters?: DashboardItemFilters
  useMockData?: boolean
}

export const ReportRenderer = ({
  engine,
  reportContent,
  config,
  dashboardItemFilters,
  useMockData = false,
}: ReportRendererProps) => {
  const reportType = inferReportTypeFromHtml(reportContent.html)

  if (reportType === 'TRACKER') {
    return (
      <ErrorState
        title="Unsupported report type"
        message="This report type is not supported in the dashboard plugin yet. Version 1 supports aggregate reports only."
      />
    )
  }

  if (reportType === 'UNKNOWN') {
    return (
      <ErrorState
        title="Unsupported report structure"
        message="The selected report does not contain aggregate placeholders that this plugin can render."
      />
    )
  }

  return (
    <AggregateReportRenderer
      engine={engine}
      reportContent={reportContent}
      config={config}
      dashboardItemFilters={dashboardItemFilters}
      useMockData={useMockData}
    />
  )
}
