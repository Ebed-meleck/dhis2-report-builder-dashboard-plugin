import { Field, SingleSelect, SingleSelectOption } from '@dhis2/ui'
import type { ReportSummary } from '../types/reportBuilder'

interface ReportSelectorProps {
  reports: ReportSummary[]
  selectedReportId?: string
  disabled?: boolean
  onChange: (reportId: string) => void
}

export const ReportSelector = ({
  reports,
  selectedReportId,
  disabled,
  onChange,
}: ReportSelectorProps) => (
  <Field label="Report Builder report">
    <SingleSelect
      disabled={disabled}
      placeholder="Select a report"
      selected={selectedReportId}
      onChange={({ selected }: { selected: string }) => onChange(selected)}
    >
      {reports.map((report) => (
        <SingleSelectOption
          key={report.id}
          value={report.id}
          label={report.name}
        />
      ))}
    </SingleSelect>
  </Field>
)
