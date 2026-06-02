import { useMemo, useState } from 'react'
import {
  Button,
  ButtonStrip,
  Checkbox,
  Field,
  Input,
  NoticeBox,
} from '@dhis2/ui'
import type {
  DashboardItemConfig,
  DashboardItemConfigInput,
} from '../types/dashboardPlugin'
import type {
  ReportBuilderDataStoreDiagnostic,
  ReportSummary,
} from '../types/reportBuilder'
import { ReportSelector } from './ReportSelector'

interface ConfigurationPanelProps {
  reports: ReportSummary[]
  sourceNamespace: string
  diagnostics: ReportBuilderDataStoreDiagnostic[]
  openInReportBuilderUrl?: string
  config: DashboardItemConfig | null
  saving: boolean
  onRefreshReports: () => void
  onSave: (input: DashboardItemConfigInput) => Promise<void>
  onCancel: () => void
}

const getDiagnosticTitle = (
  diagnostic: ReportBuilderDataStoreDiagnostic,
): string => {
  if (diagnostic.status === 'ready') {
    return 'Report Builder source found'
  }

  if (diagnostic.status === 'unauthorized') {
    return 'Data Store permission issue'
  }

  if (diagnostic.status === 'namespace-missing') {
    return 'Data Store namespace missing'
  }

  if (diagnostic.status === 'reports-key-missing') {
    return 'Report list key missing'
  }

  if (diagnostic.status === 'invalid-reports-format') {
    return 'Report list format issue'
  }

  if (diagnostic.status === 'empty-reports') {
    return 'Report list is empty'
  }

  return 'Data Store diagnostic'
}

const DataStoreDiagnostics = ({
  diagnostics,
  openInReportBuilderUrl,
  onRefreshReports,
}: {
  diagnostics: ReportBuilderDataStoreDiagnostic[]
  openInReportBuilderUrl?: string
  onRefreshReports: () => void
}) => {
  const primaryDiagnostic = diagnostics[0]

  if (!primaryDiagnostic) {
    return (
      <NoticeBox warning title="No reports available">
        The plugin could not inspect the Report Builder Data Store yet.
      </NoticeBox>
    )
  }

  return (
    <NoticeBox warning title={getDiagnosticTitle(primaryDiagnostic)}>
      <div className="rbdp-diagnostic">
        {diagnostics.map((diagnostic) => (
          <div key={`${diagnostic.namespace}-${diagnostic.status}`}>
            <strong>
              {diagnostic.namespace}/{diagnostic.reportsKey}
            </strong>
            <div>{diagnostic.message}</div>
            {diagnostic.keys && diagnostic.keys.length > 0 && (
              <div className="rbdp-diagnostic-muted">
                Keys found: {diagnostic.keys.slice(0, 8).join(', ')}
                {diagnostic.keys.length > 8 ? ' ...' : ''}
              </div>
            )}
            {diagnostic.errorMessage && (
              <div className="rbdp-diagnostic-muted">
                API message: {diagnostic.errorMessage}
              </div>
            )}
          </div>
        ))}

        <div className="rbdp-diagnostic-actions">
          <Button small onClick={onRefreshReports}>
            Refresh reports
          </Button>
          {openInReportBuilderUrl && (
            <Button
              small
              onClick={() => {
                window.open(openInReportBuilderUrl, '_blank', 'noopener')
              }}
            >
              Open Report Builder
            </Button>
          )}
        </div>
      </div>
    </NoticeBox>
  )
}

export const ConfigurationPanel = ({
  reports,
  sourceNamespace: discoveredSourceNamespace,
  diagnostics,
  openInReportBuilderUrl,
  config,
  saving,
  onRefreshReports,
  onSave,
  onCancel,
}: ConfigurationPanelProps) => {
  const [selectedReportId, setSelectedReportId] = useState(
    config?.reportId ?? '',
  )
  const [manualReportId, setManualReportId] = useState('')
  const [sourceNamespace, setSourceNamespace] = useState(
    config?.sourceNamespace ?? discoveredSourceNamespace,
  )
  const [useDashboardFilters, setUseDashboardFilters] = useState(
    config?.useDashboardFilters ?? false,
  )
  const [fallbackPeriod, setFallbackPeriod] = useState(
    config?.fallbackPeriod ?? '',
  )
  const [fallbackOrgUnit, setFallbackOrgUnit] = useState(
    config?.fallbackOrgUnit ?? '',
  )
  const selectedReport = useMemo(
    () => reports.find((report) => report.id === selectedReportId),
    [reports, selectedReportId],
  )
  const reportIdToSave = selectedReportId || manualReportId.trim()
  const canSave = Boolean(reportIdToSave) && Boolean(sourceNamespace.trim())

  const handleReportChange = (reportId: string): void => {
    setSelectedReportId(reportId)
    setManualReportId('')

    const report = reports.find((item) => item.id === reportId)
    if (report?.sourceNamespace) {
      setSourceNamespace(report.sourceNamespace)
    }
  }

  const handleSave = async (): Promise<void> => {
    if (!reportIdToSave) {
      return
    }

    await onSave({
      reportId: reportIdToSave,
      reportName: selectedReport?.name ?? reportIdToSave,
      sourceNamespace: sourceNamespace.trim(),
      useDashboardFilters,
      fallbackPeriod: fallbackPeriod.trim() || undefined,
      fallbackOrgUnit: fallbackOrgUnit.trim() || undefined,
    })
  }

  return (
    <div className="rbdp-panel">
      <div className="rbdp-panel-header">
        <h3>Configure Report Builder item</h3>
      </div>

      {reports.length === 0 && (
        <DataStoreDiagnostics
          diagnostics={diagnostics}
          openInReportBuilderUrl={openInReportBuilderUrl}
          onRefreshReports={onRefreshReports}
        />
      )}

      <div className="rbdp-form-grid">
        <ReportSelector
          reports={reports}
          selectedReportId={selectedReportId}
          disabled={saving}
          onChange={handleReportChange}
        />

        <Field label="Manual report ID">
          <Input
            placeholder="Use this if the reports list is empty but REPORT_<id> exists"
            value={manualReportId}
            disabled={saving || Boolean(selectedReportId)}
            onChange={({ value }: { value?: string }) =>
              setManualReportId(value ?? '')
            }
          />
        </Field>

        <Field label="Report Builder Data Store namespace">
          <Input
            placeholder="report-builder"
            value={sourceNamespace}
            disabled={saving}
            onChange={({ value }: { value?: string }) =>
              setSourceNamespace(value ?? '')
            }
          />
        </Field>

        <Checkbox
          label="Use dashboard filters when available"
          checked={useDashboardFilters}
          disabled={saving}
          onChange={({ checked }: { checked: boolean }) =>
            setUseDashboardFilters(checked)
          }
        />

        <Field label="Fallback period">
          <Input
            placeholder="Example: 202605"
            value={fallbackPeriod}
            disabled={saving}
            onChange={({ value }: { value?: string }) =>
              setFallbackPeriod(value ?? '')
            }
          />
        </Field>

        <Field label="Fallback organisation unit">
          <Input
            placeholder="DHIS2 organisation unit UID"
            value={fallbackOrgUnit}
            disabled={saving}
            onChange={({ value }: { value?: string }) =>
              setFallbackOrgUnit(value ?? '')
            }
          />
        </Field>
      </div>

      <ButtonStrip end>
        <Button disabled={saving} onClick={onCancel}>
          Cancel
        </Button>
        <Button
          primary
          loading={saving}
          disabled={!canSave}
          onClick={handleSave}
        >
          Save configuration
        </Button>
      </ButtonStrip>
    </div>
  )
}
