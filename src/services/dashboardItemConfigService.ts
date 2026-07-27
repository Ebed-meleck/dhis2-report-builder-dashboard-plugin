import type {
  DashboardItemConfig,
  DashboardItemConfigInput,
} from '../types/dashboardPlugin'
import type { D2DataEngine, DataStoreValue } from '../types/datastore'
import {
  deleteDataStoreValue,
  getDataStoreValue,
  isNotFoundError,
  upsertDataStoreValue,
} from './dataStoreService'
import {
  PLUGIN_NAMESPACE,
  REPORT_BUILDER_NAMESPACE,
  makeDashboardItemConfigKey,
} from '../utils/reportTypes'

const toDataStoreValue = (
  config: DashboardItemConfig,
): DashboardItemConfig & Record<string, DataStoreValue> =>
  config as DashboardItemConfig & Record<string, DataStoreValue>

export const getDashboardItemConfig = async (
  engine: D2DataEngine,
  dashboardItemId: string,
): Promise<DashboardItemConfig | null> => {
  try {
    return await getDataStoreValue<DashboardItemConfig>(
      engine,
      PLUGIN_NAMESPACE,
      makeDashboardItemConfigKey(dashboardItemId),
    )
  } catch (error) {
    if (isNotFoundError(error)) {
      return null
    }

    throw error
  }
}

export const saveDashboardItemConfig = async (
  engine: D2DataEngine,
  dashboardItemId: string,
  input: DashboardItemConfigInput,
  previousConfig?: DashboardItemConfig | null,
): Promise<DashboardItemConfig> => {
  const now = new Date().toISOString()
  const config: DashboardItemConfig = {
    dashboardItemId,
    reportId: input.reportId,
    reportName: input.reportName,
    sourceNamespace: input.sourceNamespace ?? REPORT_BUILDER_NAMESPACE,
    useDashboardFilters: input.useDashboardFilters ?? true,
    fallbackPeriod: input.fallbackPeriod,
    fallbackOrgUnit: input.fallbackOrgUnit,
    supportedMode: 'AGGREGATE',
    createdAt: previousConfig?.createdAt ?? now,
    updatedAt: now,
  }

  await upsertDataStoreValue(
    engine,
    PLUGIN_NAMESPACE,
    makeDashboardItemConfigKey(dashboardItemId),
    toDataStoreValue(config),
  )

  return config
}

export const removeDashboardItemConfig = async (
  engine: D2DataEngine,
  dashboardItemId: string,
): Promise<void> => {
  await deleteDataStoreValue(
    engine,
    PLUGIN_NAMESPACE,
    makeDashboardItemConfigKey(dashboardItemId),
  )
}
