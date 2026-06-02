import type { AnalyticsDataValue } from '../types/analytics'
import type { DashboardItemConfig } from '../types/dashboardPlugin'
import type { LegendContent } from '../types/legend'
import type { ReportContent, ReportSummary } from '../types/reportBuilder'

export const mockReports: ReportSummary[] = [
  {
    id: 'monthly-snis',
    name: 'Monthly SNIS aggregate report',
    type: 'AGGREGATE',
    sourceNamespace: 'report-builder',
    createdAt: '2026-05-28T00:00:00.000Z',
    updatedAt: '2026-05-28T00:00:00.000Z',
  },
  {
    id: 'tracker-sample',
    name: 'Tracker sample report',
    type: 'TRACKER',
    sourceNamespace: 'report-builder',
    createdAt: '2026-05-28T00:00:00.000Z',
    updatedAt: '2026-05-28T00:00:00.000Z',
  },
]

export const mockReportContents: Record<string, ReportContent> = {
  'monthly-snis': {
    id: 'monthly-snis',
    name: 'Monthly SNIS aggregate report',
    html: `
      <section class="rb-report">
        <style>
          .rb-report {
            font-family: Roboto, Arial, sans-serif;
            color: #1f2933;
          }
          .rb-report h2 {
            margin: 0 0 12px;
            font-size: 20px;
          }
          .rb-report table {
            width: 100%;
            border-collapse: collapse;
          }
          .rb-report th,
          .rb-report td {
            border: 1px solid #d5dde5;
            padding: 8px;
            text-align: left;
          }
          .rb-report th {
            background: #f3f5f7;
          }
        </style>
        <h2>SNIS monthly report</h2>
        <p>
          Period:
          <strong id="SELECTED_DATE" data-type="OTHER_ELEMENT" data-is="SELECTED_DATE"></strong>
        </p>
        <p>
          Organisation unit:
          <strong id="CURRENT" data-type="OTHER_ELEMENT" data-is="ORGANISATION_UNIT_NAME"></strong>
        </p>
        <table>
          <thead>
            <tr>
              <th>Indicator</th>
              <th>Value</th>
              <th>Legend</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Confirmed cases</td>
              <td id="de-confirmed|CURRENT" data-type="AGGREGATE" data-has-legend="NO" data-has-organisationunitgroup="NO"></td>
              <td id="de-quality|CURRENT|quality-legend|color" data-type="AGGREGATE" data-has-legend="YES" data-has-organisationunitgroup="NO"></td>
            </tr>
          </tbody>
        </table>
      </section>
    `,
    createdAt: '2026-05-28T00:00:00.000Z',
    updatedAt: '2026-05-28T00:00:00.000Z',
  },
  'tracker-sample': {
    id: 'tracker-sample',
    name: 'Tracker sample report',
    html: '<div id="program-a|attribute-a" data-type="TRACKER" data-is="ATTRIBUTE"></div>',
    createdAt: '2026-05-28T00:00:00.000Z',
    updatedAt: '2026-05-28T00:00:00.000Z',
  },
}

export const mockAnalyticsValues: AnalyticsDataValue[] = [
  {
    dataElement: 'de-confirmed',
    orgUnit: 'ImspTQPwCqd',
    period: '202605',
    value: '128',
  },
  {
    dataElement: 'de-quality',
    orgUnit: 'ImspTQPwCqd',
    period: '202605',
    value: '87',
  },
]

export const mockLegendContents: LegendContent[] = [
  {
    id: 'quality-legend',
    name: 'Quality legend',
    periods: {
      '2026-01-01': {
        name: '2026-01-01',
        start: '2026-01-01',
        defaultType: 'LABEL',
        missingData: 'Missing',
        notApplicable: 'N/A',
        items: [
          {
            start: 0,
            end: 50,
            name: 'Low',
            color: '#d92d20',
          },
          {
            start: 50,
            end: 80,
            name: 'Medium',
            color: '#b54708',
          },
          {
            start: 80,
            end: 100,
            name: 'Good',
            color: '#027a48',
          },
        ],
      },
    },
  },
]

export const mockDashboardItemConfig: DashboardItemConfig = {
  dashboardItemId: 'local-preview',
  reportId: 'monthly-snis',
  reportName: 'Monthly SNIS aggregate report',
  sourceNamespace: 'report-builder',
  useDashboardFilters: true,
  fallbackPeriod: '202605',
  fallbackOrgUnit: 'ImspTQPwCqd',
  supportedMode: 'AGGREGATE',
  createdAt: '2026-05-28T00:00:00.000Z',
  updatedAt: '2026-05-28T00:00:00.000Z',
}
