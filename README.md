# Report Builder Dashboard Plugin

A [DHIS2 Dashboard plugin](https://developers.dhis2.org/docs/app-platform/plugins/) that renders aggregate reports created with the [HISP WCA Report Builder](https://apps.dhis2.org) app directly inside DHIS2 Dashboard items.

Reports are stored as self-contained HTML documents in the DHIS2 Data Store. The plugin loads them, injects live analytics values from Dashboard filters, and executes embedded scripts — including CDN-based libraries such as Chart.js, Leaflet, and Tailwind CSS.

---

## Features

- Renders aggregate Report Builder reports inside a Dashboard item
- Injects analytics values from Dashboard period and organisation unit filters
- Executes embedded and CDN-hosted scripts (Chart.js, Leaflet, Tailwind CSS, Axios, …)
- Replays `DOMContentLoaded` and `load` events for late-registering report scripts
- Preserves report `<style>` blocks and external stylesheet links
- Non-blocking rendering: displays the report layout even when filters are missing
- Sanitizes report HTML before rendering
- Automatic report discovery from the Data Store with a manual ID fallback

---

## Requirements

| Requirement | Minimum version |
| --- | --- |
| DHIS2 | 2.40.5 |
| DHIS2 Dashboard app | 101.0.0 |
| Node.js | 18 or 20+ |
| pnpm | 8+ |

---

## How It Works

The plugin reads report definitions from the DHIS2 Data Store:

```text
Namespace : report-builder
Keys      : reports                    → list of all report IDs
            REPORT_<reportId>          → HTML content of a single report
            legends                    → list of legend IDs
            LEGEND_<legendId>          → legend definition
```

Dashboard item configuration (selected report, filter settings) is stored separately:

```text
Namespace : report-builder-dashboard-plugin
Key       : DASHBOARD_ITEM_<dashboardItemId>
```

When the Dashboard emits period or organisation unit filters, the plugin fetches analytics values via `/api/analytics` and injects them into the report HTML before rendering.

---

## Getting Started

### 1. Install dependencies

```sh
pnpm install
```

### 2. Start in development mode

```sh
pnpm start
```

The local `app` entry point renders the plugin with mock data so you can develop without a live DHIS2 instance.

### 3. Build for production

```sh
pnpm build
```

The output is a deployable `.zip` archive at `build/bundle/report-builder-dashboard-plugin-<version>.zip`.

Upload it in **DHIS2 → App Management** to install the plugin.

---

## Project Structure

```text
src/
├── App.tsx              # Local development shell
├── Plugin.tsx           # Dashboard plugin entry point
├── components/          # UI components (config panel, report viewer, …)
├── lib/                 # Core logic
│   ├── reportParser.ts       # HTML parsing and sanitisation
│   ├── reportScriptRuntime.ts# Script loading and execution
│   └── analyticsInjector.ts  # Value injection into report HTML
└── types/               # TypeScript types
docs/
└── history.md           # Release notes
```

---

## Configuration

The `d2.config.js` at the project root controls the DHIS2 App Platform build:

```js
{
  type: 'app',
  pluginType: 'DASHBOARD',
  dataStoreNamespace: 'report-builder-dashboard-plugin',
  entryPoints: {
    app: './src/App.tsx',
    plugin: './src/Plugin.tsx',
  },
}
```

A Vite alias for the Node.js `events` module is included to polyfill `EventEmitter` used by `@dhis2/pwa` in browser builds.

---

## Quality Checks

```sh
pnpm typecheck   # TypeScript type checking
pnpm lint        # ESLint
pnpm format      # Prettier
pnpm check       # All of the above + build
```

---

## V1 Limitations

- Aggregate reports only — tracker (TEI / event / program) rendering is not implemented.
- Legend support covers color, label, and image output only.
- Organisation unit parent resolution works best when Dashboard filters include a full `path`.

---

## Roadmap

- Tracker TEI / program / event report support
- Advanced legends and pie chart rendering
- PDF / Excel export
- Automated unit tests for parser and injection utilities

---

## Release Notes

See [docs/history.md](docs/history.md).

---

## License

[BSD 3-Clause](LICENSE)
