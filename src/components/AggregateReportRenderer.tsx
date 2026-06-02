import { useEffect, useMemo } from 'react'
import { NoticeBox } from '@dhis2/ui'
import type {
  DashboardItemConfig,
  DashboardItemFilters,
} from '../types/dashboardPlugin'
import type { D2DataEngine } from '../types/datastore'
import type { ReportContent } from '../types/reportBuilder'
import { useAggregateReportData } from '../hooks/useAggregateReportData'
import { useDashboardFilters } from '../hooks/useDashboardFilters'
import { useLegendContents } from '../hooks/useLegendContents'
import {
  extractAggregateDimensions,
  getUniqueLegendIds,
} from '../utils/extractAggregateDimensions'
import { injectAggregateValuesIntoHtml } from '../utils/injectAggregateValuesIntoHtml'
import {
  buildReportRuntimePayload,
  makeReportRuntimePayloadKey,
} from '../utils/reportRuntimePayload'
import { ExecutableReportHtml } from './ExecutableReportHtml'
import { ErrorState } from './ErrorState'
import { LoadingState } from './LoadingState'

interface AggregateReportRendererProps {
  engine: D2DataEngine
  reportContent: ReportContent
  config: DashboardItemConfig
  dashboardItemFilters?: DashboardItemFilters
  useMockData?: boolean
}

export const AggregateReportRenderer = ({
  engine,
  reportContent,
  config,
  dashboardItemFilters,
  useMockData = false,
}: AggregateReportRendererProps) => {
  const dimensions = useMemo(
    () => extractAggregateDimensions(reportContent.html),
    [reportContent.html],
  )
  const resolvedFilters = useDashboardFilters(
    dimensions,
    dashboardItemFilters,
    config,
  )
  const legendIds = useMemo(() => getUniqueLegendIds(dimensions), [dimensions])
  const {
    legendContents,
    loading: loadingLegends,
    error: legendError,
  } = useLegendContents(engine, legendIds, config.sourceNamespace, useMockData)
  const {
    values,
    loading: loadingAnalytics,
    error: analyticsError,
  } = useAggregateReportData(engine, dimensions, resolvedFilters, useMockData)
  const runtimePayload = useMemo(
    () =>
      buildReportRuntimePayload({
        config,
        dashboardItemFilters,
        dimensions,
      }),
    [config, dashboardItemFilters, dimensions],
  )
  const runtimePayloadKey = useMemo(
    () => makeReportRuntimePayloadKey(runtimePayload),
    [runtimePayload],
  )
  const renderedHtml = useMemo(
    () =>
      injectAggregateValuesIntoHtml({
        html: reportContent.html,
        dimensions,
        values,
        legendContents,
        config,
        resolvedFilters,
      }),
    [
      config,
      dimensions,
      legendContents,
      reportContent.html,
      resolvedFilters,
      values,
    ],
  )

  useEffect(() => {
    if (analyticsError) {
      console.warn(
        '[Report Builder Dashboard Plugin] Analytics values not loaded:',
        analyticsError,
      )
    }
  }, [analyticsError])

  if (dimensions.length === 0) {
    return (
      <NoticeBox warning title="No aggregate elements found">
        This report does not contain any aggregate placeholders that can be
        rendered by the dashboard plugin.
      </NoticeBox>
    )
  }

  if (legendError) {
    return <ErrorState title="Legend loading failed" error={legendError} />
  }

  return (
    <div className="rbdp-renderer">
      {(loadingAnalytics || loadingLegends) && (
        <LoadingState message="Loading report data..." />
      )}

      <ExecutableReportHtml
        html={renderedHtml}
        payload={runtimePayload}
        payloadKey={runtimePayloadKey}
        ready={!loadingAnalytics && !loadingLegends}
        sourceHtml={reportContent.html}
      />
    </div>
  )
}
