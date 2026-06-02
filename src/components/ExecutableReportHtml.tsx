import { useEffect, useRef } from 'react'
import {
  dispatchReportBuilderPayload,
  executeReportScripts,
} from '../utils/reportScriptRuntime'

interface ExecutableReportHtmlProps {
  html: string
  payload: unknown
  payloadKey: string
  ready: boolean
  sourceHtml: string
}

export const ExecutableReportHtml = ({
  html,
  payload,
  payloadKey,
  ready,
  sourceHtml,
}: ExecutableReportHtmlProps) => {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!ready || !containerRef.current) {
      return
    }

    let cancelled = false

    const runReportRuntime = async (): Promise<void> => {
      await executeReportScripts(sourceHtml)

      if (cancelled) {
        return
      }

      dispatchReportBuilderPayload(payload)
    }

    void runReportRuntime().catch((error) => {
      console.warn('[Report Builder Dashboard Plugin] Report runtime:', error)
    })

    return () => {
      cancelled = true
    }
  }, [payload, payloadKey, ready, sourceHtml])

  return (
    <div
      ref={containerRef}
      className="rbdp-report-html"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
