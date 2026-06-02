# Report Builder Analysis

This note records the implementation facts used by the dashboard plugin V1.

## Source Repository

Reference repository: `https://github.com/HISPWCA/Report-builder`

Files inspected:

- `.env`
- `d2.config.js`
- `src/App.js`
- `src/Components/DesignsPage.js`
- `src/Components/ReportsPage.js`
- `src/Components/LegendPage.js`
- `src/api.routes.js`
- `src/utils/fonctions.js`

## Data Store Contract

Report Builder uses the shared DHIS2 Data Store namespace:

```txt
report-builder
```

Main keys:

```txt
reports
REPORT_<reportId>
legends
LEGEND_<legendId>
smsConfigs
```

The `.env` file in the reference app defines:

```txt
REACT_APP_REPORTS_KEY='reports'
REACT_APP_SMS_CONFIG_KEY='smsConfigs'
REACT_APP_LEGENDS_KEY='legends'
REACT_APP_DATA_STORE_NAME='report-builder'
```

## Report List Format

The `reports` key stores an array of summaries:

```ts
interface ReportSummary {
  id: string
  name: string
  createdAt?: string
  updatedAt?: string
}
```

Report Builder creates these summaries in `DesignsPage.js` when a report is saved.

## Report Content Format

Each report content is stored under `REPORT_<reportId>`:

```ts
interface ReportContent {
  id: string
  name: string
  html: string
  searchProperties?: unknown
  selectedProgram?: unknown
  createdAt?: string
  updatedAt?: string
}
```

The `html` property contains the Summernote-generated report body and the custom DHIS2 placeholder attributes.

## Aggregate Placeholder Format

Aggregate placeholders are HTML elements with:

```html
data-type="AGGREGATE"
```

Their `id` is a pipe-delimited value:

```txt
dx|CURRENT
dx|PARENT_1
dx|PARENT_1|legendId|legendType
dx|PARENT_1|legendId|legendType|orgUnitGroupId
```

Additional attributes:

```html
data-has-legend="YES|NO" data-has-organisationunitgroup="YES|NO"
```

`CURRENT` means the selected dashboard organisation unit. `PARENT_n` means an ancestor of the selected organisation unit.

## Existing Rendering Logic

The reference app renders aggregates by:

1. Finding `[data-type="AGGREGATE"]`.
2. Extracting `dx` from the first segment of the element `id`.
3. Resolving organisation unit references from `CURRENT` or `PARENT_n`.
4. Calling `/api/analytics/dataValueSet.json`.
5. Matching returned values by data element, optional category option combo and organisation unit.
6. Mutating DOM nodes directly with `innerHTML`.

The plugin rewrites this as pure TypeScript utilities and avoids global DOM mutation.

## Tracker Scope

Tracker placeholders use:

```html
data-type="TRACKER"
```

They depend on selected TEI, program, program stage, attributes, enrollments and events. This context is not naturally available in a global dashboard item, so tracker rendering is intentionally out of scope for V1.

## Logic Reused

The plugin reuses these contracts:

- Data Store namespace and key names.
- Report summary/content shape.
- Aggregate placeholder HTML attributes.
- Legend key naming.
- Analytics endpoint choice: `/api/analytics/dataValueSet.json`.

## Logic Rewritten

The plugin rewrites:

- Data Store access through `@dhis2/app-runtime`.
- Aggregate parsing as pure functions.
- Dashboard filter resolution.
- Analytics request construction.
- HTML sanitation.
- Value injection into a parsed document.
- React loading/error/empty states.

## Logic Not Copied

The plugin does not copy:

- Summernote editor integration.
- jQuery calls.
- `axios` global API code.
- Page navigation and Report Builder app shell.
- Tracker TEI search UI.
- SMS configuration UI.
- Direct `document.querySelector` mutation for rendering.
