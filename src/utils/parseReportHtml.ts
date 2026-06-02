export const parseReportHtml = (html: string): Document => {
  const parser = new DOMParser()
  return parser.parseFromString(html || '', 'text/html')
}

export const serializeReportDocument = (document: Document): string =>
  document.body.innerHTML
