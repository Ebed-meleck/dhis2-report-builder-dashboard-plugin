# Report Builder Dashboard Plugin History

## 0.1.7

- Fixed `Uncaught TypeError: NY is not a constructor` crash at plugin startup.
  Root cause: `@dhis2/pwa`'s `OfflineInterface` imports `EventEmitter` from the
  Node.js built-in `events` module. Vite externalizes that module for browser
  compatibility, leaving `EventEmitter` as `undefined` at runtime. The fix adds
  a Vite alias and `optimizeDeps.include` entry in `d2.config.js` pointing
  `events` to the browser-compatible npm polyfill of the same name, so
  `EventEmitter` is bundled correctly.
- Added `typeface-roboto` and `events` as explicit dependencies (previously
  implicit transitive dependencies that Vite could not resolve for the
  DHIS2 App Shell).
- Fixed report styles (`<style>` tags and `<link rel="stylesheet">` links) not
  being applied after value injection.
  Root cause: `injectAggregateValuesIntoHtml` called `sanitizeReportHtml` first,
  which moved head styles into the serialized body string; then `parseReportHtml`
  re-parsed that string with `DOMParser`, which moved the style nodes back into
  `<head>`; finally `serializeReportDocument` returned only `body.innerHTML`,
  silently discarding the head styles before the second sanitize pass.
  Fix: parse the original HTML once with `parseReportHtml`, inject values, then
  call `sanitizeReportHtml(doc.documentElement.outerHTML)` so the sanitizer
  always receives the complete document — including `<head>` — and correctly
  moves styles into the body before serialization.

## 0.1.6

- Added executable report runtime support.
- Loads allowed external report scripts in order.
- Executes inline report scripts after the report DOM is rendered.
- Sends a `report-builder-widget-payload` message with DHIS2 base URL,
  dashboard filters and fallback filters for Report Builder custom code.
- Replays late `DOMContentLoaded` and `load` listeners registered by report
  scripts after the Dashboard plugin has already loaded.
- Keeps report display clean by logging analytics runtime issues to the console
  instead of showing blocking report warnings.
- Removed plugin-level default text/background styling from the report HTML
  container so the report's own CSS can control the visual rendering.

## 0.1.5

- Fixed aggregate analytics URL generation to use repeated `dimension`
  parameters:
  `/api/analytics/dataValueSet.json?dimension=dx:...&dimension=pe:...&dimension=ou:...`.
- Prevented invalid aggregate IDs from being reused as organisation unit IDs.
- Preserved safe `<style>` and stylesheet links from the report `<head>`.

## 0.1.4

- Allowed reports to render even when Dashboard period or organisation unit
  filters are missing.
- Converted analytics failures into non-blocking warnings.
- Made dashboard filters disabled by default for newly configured items.

## 0.1.3

- Added a runtime `DataProvider` for Dashboard plugin execution.
- Switched Data Store access to the unversioned `/api/dataStore/...` endpoint.
- Switched analytics access to the unversioned `/api/analytics/...` endpoint.
- Fixed DHIS2 base URL detection under context paths such as `/staging`.

## 0.1.2

- Added Data Store diagnostics for the Report Builder namespace and `reports`
  key.
- Added manual report ID fallback when the `reports` list is unavailable.

## 0.1.1

- Made DHIS2 API error handling null-safe to prevent crashes when `details` is
  absent.

## 0.1.0

- Initial Dashboard plugin implementation for aggregate Report Builder reports.
