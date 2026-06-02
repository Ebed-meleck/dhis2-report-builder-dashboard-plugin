import { parseReportHtml } from './parseReportHtml'

interface ReportScriptDescriptor {
  code?: string
  crossOrigin?: string
  src?: string
  type?: string
}

const loadedExternalScripts = new Map<string, Promise<void>>()

const executableScriptTypes = new Set([
  '',
  'application/ecmascript',
  'application/javascript',
  'module',
  'text/ecmascript',
  'text/javascript',
])

const isExecutableScriptType = (type: string | null): boolean =>
  executableScriptTypes.has(type?.trim().toLowerCase() ?? '')

const isAllowedScriptUrl = (src: string): boolean => {
  if (typeof window === 'undefined') {
    return false
  }

  try {
    const url = new URL(src, window.location.href)
    return url.origin === window.location.origin || url.protocol === 'https:'
  } catch {
    return false
  }
}

const getReportScripts = (html: string): ReportScriptDescriptor[] => {
  const doc = parseReportHtml(html)

  return Array.from(doc.querySelectorAll<HTMLScriptElement>('script')).reduce<
    ReportScriptDescriptor[]
  >((scripts, script) => {
    if (!isExecutableScriptType(script.getAttribute('type'))) {
      return scripts
    }

    const src = script.getAttribute('src')?.trim()

    if (src) {
      if (isAllowedScriptUrl(src)) {
        scripts.push({
          src: new URL(src, window.location.href).href,
          crossOrigin: script.getAttribute('crossorigin') ?? undefined,
          type: script.getAttribute('type') ?? undefined,
        })
      }

      return scripts
    }

    const code = script.textContent?.trim()

    if (code) {
      scripts.push({
        code,
        type: script.getAttribute('type') ?? undefined,
      })
    }

    return scripts
  }, [])
}

const callEventListener = (
  listener: EventListenerOrEventListenerObject,
  event: Event,
  target: Document | Window,
): void => {
  if (typeof listener === 'function') {
    listener.call(target, event)
    return
  }

  listener.handleEvent(event)
}

const executeWithReadyEventReplay = async (
  execute: () => Promise<void>,
): Promise<void> => {
  if (typeof window === 'undefined') {
    return
  }

  const readyListeners: EventListenerOrEventListenerObject[] = []
  const loadListeners: EventListenerOrEventListenerObject[] = []
  const originalDocumentAddEventListener = document.addEventListener
  const originalWindowAddEventListener = window.addEventListener

  document.addEventListener = function patchedDocumentAddEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void {
    if (type === 'DOMContentLoaded' && document.readyState !== 'loading') {
      readyListeners.push(listener)
      return
    }

    originalDocumentAddEventListener.call(document, type, listener, options)
  } as typeof document.addEventListener

  window.addEventListener = function patchedWindowAddEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void {
    if (type === 'load' && document.readyState === 'complete') {
      loadListeners.push(listener)
      return
    }

    originalWindowAddEventListener.call(window, type, listener, options)
  } as typeof window.addEventListener

  try {
    await execute()
  } finally {
    document.addEventListener = originalDocumentAddEventListener
    window.addEventListener = originalWindowAddEventListener
  }

  readyListeners.forEach((listener) => {
    callEventListener(listener, new Event('DOMContentLoaded'), document)
  })
  loadListeners.forEach((listener) => {
    callEventListener(listener, new Event('load'), window)
  })
}

const loadExternalScript = (
  descriptor: ReportScriptDescriptor,
): Promise<void> => {
  if (!descriptor.src) {
    return Promise.resolve()
  }

  const cachedLoad = loadedExternalScripts.get(descriptor.src)

  if (cachedLoad) {
    return cachedLoad
  }

  const loadPromise = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script')

    if (descriptor.type) {
      script.type = descriptor.type
    }

    if (descriptor.crossOrigin) {
      script.crossOrigin = descriptor.crossOrigin
    }

    script.async = false
    script.src = descriptor.src ?? ''
    script.onload = () => resolve()
    script.onerror = () =>
      reject(new Error(`Unable to load report script: ${descriptor.src}`))

    document.head.appendChild(script)
  })

  loadedExternalScripts.set(descriptor.src, loadPromise)
  return loadPromise
}

const executeInlineScript = (descriptor: ReportScriptDescriptor): void => {
  if (!descriptor.code) {
    return
  }

  const script = document.createElement('script')

  if (descriptor.type) {
    script.type = descriptor.type
  }

  script.textContent = descriptor.code
  document.body.appendChild(script)
  script.remove()
}

export const executeReportScripts = async (html: string): Promise<void> => {
  const scripts = getReportScripts(html)

  await executeWithReadyEventReplay(async () => {
    for (const script of scripts) {
      if (script.src) {
        await loadExternalScript(script)
      } else {
        executeInlineScript(script)
      }
    }
  })
}

export const dispatchReportBuilderPayload = (payload: unknown): void => {
  if (typeof window === 'undefined') {
    return
  }

  window.postMessage(
    {
      type: 'report-builder-widget-payload',
      payload,
    },
    window.location.origin,
  )
}
