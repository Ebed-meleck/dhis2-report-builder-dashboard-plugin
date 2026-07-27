import { useEffect, useMemo, useState } from 'react'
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
import { EmptyState } from './EmptyState'
import { ErrorState } from './ErrorState'
import { LoadingState } from './LoadingState'
import { ReportSelectionPanel } from './ReportSelectionPanel'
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
    loading: loadingReports,
    error: reportsError,
  } = useReports(engine, useMockData)
  const [selectingReportId, setSelectingReportId] = useState<string | null>(
    null,
  )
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
      itemTitle: '',
      appUrl: openInReportBuilderUrl,
      onRemove: async () => {
        await removeConfig()
      },
    })
  }, [
    openInReportBuilderUrl,
    removeConfig,
    setDashboardItemDetails,
  ])

  const loadError = configError ?? reportsError ?? reportContentError
  const selectedReportId = config?.reportId
  const isSavingReport = saving || Boolean(selectingReportId)

  const handleSelectReport = async (reportId: string): Promise<void> => {
    const report = reports.find((item) => item.id === reportId)

    if (!report) {
      return
    }

    setSelectingReportId(reportId)

    try {
      await saveConfig({
        reportId,
        reportName: report.name,
        sourceNamespace: report.sourceNamespace ?? sourceNamespace,
      })
    } finally {
      setSelectingReportId(null)
    }
  }

  const selector = canConfigure ? (
    <ReportSelectionPanel
      reports={reports}
      selectedReportId={selectingReportId ?? selectedReportId}
      saving={isSavingReport}
      onSelectReport={(reportId) => {
        void handleSelectReport(reportId)
      }}
    />
  ) : null

  if (isUnauthorizedError(loadError)) {
    return <UnauthorizedState />
  }

  if (loadingConfig || loadingReports) {
    return <LoadingState />
  }

  if (!selectedReportId) {
    return <div className="rbdp-root">{selector ?? <EmptyState />}</div>
  }

  if (loadingReportContent) {
    return (
      <div className="rbdp-root">
        {selector}
        <LoadingState message="Loading selected report..." />
      </div>
    )
  }

  if (isNotFoundError(reportContentError) || !reportContent) {
    return (
      <div className="rbdp-root">
        {selector}
        <ErrorState
          title="Report unavailable"
          message="The selected report no longer exists or cannot be loaded. Select another report."
        />
      </div>
    )
  }

  if (loadError) {
    return (
      <div className="rbdp-root">
        {selector}
        <ErrorState error={loadError} />
      </div>
    )
  }

  return (
    <div className="rbdp-root">
      {selector}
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
