import { useCallback, useEffect, useState } from 'react'
import type {
  DashboardItemConfig,
  DashboardItemConfigInput,
} from '../types/dashboardPlugin'
import type { D2DataEngine } from '../types/datastore'
import {
  getDashboardItemConfig,
  removeDashboardItemConfig,
  saveDashboardItemConfig,
} from '../services/dashboardItemConfigService'
import { mockDashboardItemConfig } from '../mocks/reports'

interface UseDashboardItemConfigState {
  config: DashboardItemConfig | null
  loading: boolean
  saving: boolean
  error: unknown
  saveConfig: (input: DashboardItemConfigInput) => Promise<DashboardItemConfig>
  removeConfig: () => Promise<void>
}

export const useDashboardItemConfig = (
  engine: D2DataEngine,
  dashboardItemId: string,
  useMockData = false,
): UseDashboardItemConfigState => {
  const [config, setConfig] = useState<DashboardItemConfig | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<unknown>(null)

  useEffect(() => {
    let active = true

    const loadConfig = async (): Promise<void> => {
      setLoading(true)
      setError(null)

      try {
        const loadedConfig = useMockData
          ? mockDashboardItemConfig
          : await getDashboardItemConfig(engine, dashboardItemId)

        if (active) {
          setConfig(loadedConfig)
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

    void loadConfig()

    return () => {
      active = false
    }
  }, [dashboardItemId, engine, useMockData])

  const saveConfig = useCallback(
    async (input: DashboardItemConfigInput): Promise<DashboardItemConfig> => {
      setSaving(true)
      setError(null)

      try {
        const savedConfig = useMockData
          ? {
              dashboardItemId,
              reportId: input.reportId,
              reportName: input.reportName,
              sourceNamespace: input.sourceNamespace,
              useDashboardFilters: input.useDashboardFilters ?? true,
              fallbackPeriod: input.fallbackPeriod,
              fallbackOrgUnit: input.fallbackOrgUnit,
              supportedMode: 'AGGREGATE' as const,
              createdAt: config?.createdAt ?? new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            }
          : await saveDashboardItemConfig(
              engine,
              dashboardItemId,
              input,
              config,
            )

        setConfig(savedConfig)
        return savedConfig
      } catch (saveError) {
        setError(saveError)
        throw saveError
      } finally {
        setSaving(false)
      }
    },
    [config, dashboardItemId, engine, useMockData],
  )

  const removeConfig = useCallback(async (): Promise<void> => {
    if (useMockData) {
      setConfig(null)
      return
    }

    await removeDashboardItemConfig(engine, dashboardItemId)
    setConfig(null)
  }, [dashboardItemId, engine, useMockData])

  return {
    config,
    loading,
    saving,
    error,
    saveConfig,
    removeConfig,
  }
}
