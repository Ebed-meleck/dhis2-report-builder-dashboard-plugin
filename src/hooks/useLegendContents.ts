import { useEffect, useState } from 'react'
import type { D2DataEngine } from '../types/datastore'
import type { LegendContent } from '../types/legend'
import { getLegendContent } from '../services/reportBuilderService'
import { mockLegendContents } from '../mocks/reports'

interface UseLegendContentsState {
  legendContents: LegendContent[]
  loading: boolean
  error: unknown
}

export const useLegendContents = (
  engine: D2DataEngine,
  legendIds: string[],
  sourceNamespace: string | undefined,
  useMockData = false,
): UseLegendContentsState => {
  const [legendContents, setLegendContents] = useState<LegendContent[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<unknown>(null)

  useEffect(() => {
    let active = true

    const loadLegendContents = async (): Promise<void> => {
      if (legendIds.length === 0) {
        setLegendContents([])
        setLoading(false)
        setError(null)
        return
      }

      setLoading(true)
      setError(null)

      try {
        const contents = useMockData
          ? mockLegendContents.filter((content) =>
              legendIds.includes(content.id),
            )
          : (
              await Promise.all(
                legendIds.map((legendId) =>
                  getLegendContent(engine, legendId, sourceNamespace),
                ),
              )
            ).filter((content): content is LegendContent => Boolean(content))

        if (active) {
          setLegendContents(contents)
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

    void loadLegendContents()

    return () => {
      active = false
    }
  }, [engine, legendIds, sourceNamespace, useMockData])

  return {
    legendContents,
    loading,
    error,
  }
}
