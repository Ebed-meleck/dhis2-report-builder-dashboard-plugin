import { useEffect, useMemo, useState } from 'react'
import { Button, ButtonStrip } from '@dhis2/ui'
import { useDataEngine } from '@dhis2/app-runtime'
import type { DashboardPluginProps } from '../types/dashboardPlugin'
import type { D2DataEngine } from '../types/datastore'
import {
  isNotFoundError,
  isUnauthorizedError,
} from '../services/dataStoreService'
import { useDashboardItemConfig } from '../hooks/useDashboardItemConfig'
import { useReportContent } from '../hooks/useReportContent'
import { useReports } from '../hooks/useReports'
import { ConfigurationPanel } from './ConfigurationPanel'
import { EmptyState } from './EmptyState'
import { ErrorState } from './ErrorState'
import { LoadingState } from './LoadingState'
import { ReportRenderer } from './ReportRenderer'
import { UnauthorizedState } from './UnauthorizedState'
import { getReportBuilderAppUrl } from '../utils/dhis2Runtime'

interface ReportBuilderDashboardItemProps extends DashboardPluginProps {
  useMockData?: boolean
}

const isEditableDashboardMode = (mode: string | undefined): boolean =>
  mode === 'edit' || mode === undefined

export const ReportBuilderDashboardItem = ({
  dashboardItemId = 'local-preview',
  dashboardItemFilters,
  dashboardMode,
  setDashboardItemDetails,
  useMockData = false,
}: ReportBuilderDashboardItemProps) => {
  const engine = useDataEngine() as D2DataEngine
  const [configurationOpen, setConfigurationOpen] = useState(false)
  const canConfigure = isEditableDashboardMode(dashboardMode)
  const {
    config,
    loading: loadingConfig,
    saving,
    error: configError,
    saveConfig,
    removeConfig,
  } = useDashboardItemConfig(engine, dashboardItemId, useMockData)
  const {
    reports,
    sourceNamespace,
    diagnostics: reportDiagnostics,
    loading: loadingReports,
    error: reportsError,
    reload: reloadReports,
  } = useReports(engine, useMockData)
  const {
    reportContent,
    loading: loadingReportContent,
    error: reportContentError,
  } = useReportContent(
    engine,
    config?.reportId,
    config?.sourceNamespace ?? sourceNamespace,
    useMockData,
  )

  const openInReportBuilderUrl = useMemo(getReportBuilderAppUrl, [])

  useEffect(() => {
    if (!setDashboardItemDetails) {
      return
    }

    setDashboardItemDetails({
      itemTitle: config?.reportName ?? 'Report Builder',
      appUrl: openInReportBuilderUrl,
      onRemove: async () => {
        await removeConfig()
      },
    })
  }, [
    config?.reportName,
    openInReportBuilderUrl,
    removeConfig,
    setDashboardItemDetails,
  ])

  const loadError = configError ?? reportsError ?? reportContentError

  if (isUnauthorizedError(loadError)) {
    return <UnauthorizedState />
  }

  if (loadingConfig || loadingReports) {
    return <LoadingState />
  }

  if (configurationOpen || (!config && canConfigure)) {
    return (
      <ConfigurationPanel
        reports={reports}
        sourceNamespace={sourceNamespace}
        diagnostics={reportDiagnostics}
        openInReportBuilderUrl={openInReportBuilderUrl}
        config={config}
        saving={saving}
        onRefreshReports={reloadReports}
        onCancel={() => setConfigurationOpen(false)}
        onSave={async (input) => {
          await saveConfig(input)
          setConfigurationOpen(false)
        }}
      />
    )
  }

  if (!config) {
    return (
      <EmptyState
        canConfigure={canConfigure}
        onConfigure={() => setConfigurationOpen(true)}
      />
    )
  }

  if (loadingReportContent) {
    return <LoadingState message="Loading selected report..." />
  }

  if (isNotFoundError(reportContentError) || !reportContent) {
    return (
      <ErrorState
        title="Report unavailable"
        message="The selected report no longer exists or cannot be loaded. Please configure this dashboard item again."
      />
    )
  }

  if (loadError) {
    return <ErrorState error={loadError} />
  }

  return (
    <div className="rbdp-root">
      {canConfigure && (
        <div className="rbdp-toolbar">
          <ButtonStrip end>
            {openInReportBuilderUrl && (
              <Button
                small
                onClick={() => {
                  window.open(openInReportBuilderUrl, '_blank', 'noopener')
                }}
              >
                Open in Report Builder
              </Button>
            )}
            <Button small onClick={() => setConfigurationOpen(true)}>
              Configure
            </Button>
          </ButtonStrip>
        </div>
      )}

      <ReportRenderer
        engine={engine}
        reportContent={reportContent}
        config={config}
        dashboardItemFilters={dashboardItemFilters}
        useMockData={useMockData}
      />
    </div>
  )
}
