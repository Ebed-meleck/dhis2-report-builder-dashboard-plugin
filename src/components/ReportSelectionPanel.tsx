import { NoticeBox } from '@dhis2/ui'
import type { ReportSummary } from '../types/reportBuilder'
import { ReportSelector } from './ReportSelector'

interface ReportSelectionPanelProps {
  reports: ReportSummary[]
  selectedReportId?: string
  saving: boolean
  onSelectReport: (reportId: string) => void
}

export const ReportSelectionPanel = ({
  reports,
  selectedReportId,
  saving,
  onSelectReport,
}: ReportSelectionPanelProps) => (
  <div className="rbdp-report-picker">
    <ReportSelector
      reports={reports}
      selectedReportId={selectedReportId}
      disabled={saving || reports.length === 0}
      onChange={onSelectReport}
    />

    {reports.length === 0 && (
      <NoticeBox warning title="No reports available">
        No Report Builder reports were found.
      </NoticeBox>
    )}
  </div>
)
