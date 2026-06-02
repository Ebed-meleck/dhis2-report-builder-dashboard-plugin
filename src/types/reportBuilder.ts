export type ReportType = 'AGGREGATE' | 'TRACKER' | 'UNKNOWN'

export interface ReportSummary {
  id: string
  name: string
  type?: ReportType
  sourceNamespace?: string
  createdAt?: string
  updatedAt?: string
}

export interface ReportContent {
  id: string
  name: string
  html: string
  searchProperties?: unknown
  selectedProgram?: unknown
  createdAt?: string
  updatedAt?: string
}

export type ReportBuilderDataStoreStatus =
  | 'ready'
  | 'namespace-missing'
  | 'reports-key-missing'
  | 'empty-reports'
  | 'invalid-reports-format'
  | 'unauthorized'
  | 'error'

export interface ReportBuilderDataStoreDiagnostic {
  status: ReportBuilderDataStoreStatus
  namespace: string
  reportsKey: string
  message: string
  keys?: string[]
  errorMessage?: string
}

export interface ReportBuilderReportsResult {
  reports: ReportSummary[]
  sourceNamespace: string
  diagnostics: ReportBuilderDataStoreDiagnostic[]
}

export interface AggregateDimension {
  htmlId: string
  dx: string
  orgUnitRef: string
  hasLegend: boolean
  hasOrganisationUnitGroup: boolean
  elementId?: string
  legendId?: string
  legendType?: string
  orgUnitGroupId?: string
}

export interface ParsedReportHtml {
  html: string
  reportType: ReportType
  aggregateDimensions: AggregateDimension[]
}
