import { parseReportHtml, serializeReportDocument } from './parseReportHtml'

const dangerousSelector = [
  'script',
  'iframe',
  'object',
  'embed',
  'frame',
  'frameset',
  'meta',
  'base',
  'form',
].join(',')

const urlAttributes = new Set([
  'href',
  'src',
  'xlink:href',
  'action',
  'formaction',
  'poster',
  'srcdoc',
])

const isUnsafeUrl = (value: string): boolean => {
  const normalized = value.trim().replace(/\s+/g, '').toLowerCase()

  if (!normalized) {
    return false
  }

  if (normalized.startsWith('javascript:')) {
    return true
  }

  if (normalized.startsWith('vbscript:')) {
    return true
  }

  if (normalized.startsWith('data:')) {
    return !normalized.startsWith('data:image/')
  }

  return false
}

const isUnsafeStyle = (value: string): boolean => {
  const normalized = value.trim().replace(/\s+/g, '').toLowerCase()
  return (
    normalized.includes('expression(') ||
    normalized.includes('javascript:') ||
    normalized.includes('vbscript:')
  )
}

const getSafeHeadStyleNodes = (document: Document): Element[] =>
  Array.from(
    document.head.querySelectorAll<HTMLStyleElement | HTMLLinkElement>(
      'style,link[rel="stylesheet"]',
    ),
  ).filter((element) => {
    if (element.tagName.toLowerCase() === 'style') {
      return !isUnsafeStyle(element.textContent ?? '')
    }

    const href = element.getAttribute('href')
    return Boolean(href) && !isUnsafeUrl(href ?? '')
  })

export const sanitizeReportHtml = (html: string): string => {
  const doc = parseReportHtml(html)
  const safeHeadStyleNodes = getSafeHeadStyleNodes(doc)

  doc.querySelectorAll(dangerousSelector).forEach((node) => node.remove())

  safeHeadStyleNodes.reverse().forEach((node) => {
    doc.body.prepend(node.cloneNode(true))
  })

  doc.querySelectorAll<HTMLElement>('*').forEach((element) => {
    Array.from(element.attributes).forEach((attribute) => {
      const attributeName = attribute.name.toLowerCase()
      const attributeValue = attribute.value

      if (attributeName.startsWith('on')) {
        element.removeAttribute(attribute.name)
        return
      }

      if (attributeName === 'style' && isUnsafeStyle(attributeValue)) {
        element.removeAttribute(attribute.name)
        return
      }

      if (
        urlAttributes.has(attributeName) &&
        (attributeName === 'srcdoc' || isUnsafeUrl(attributeValue))
      ) {
        element.removeAttribute(attribute.name)
      }
    })
  })

  return serializeReportDocument(doc)
}
