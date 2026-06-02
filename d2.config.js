/** @type {import('@dhis2/cli-app-scripts').D2Config} */
const config = {
  type: 'app',
  name: 'report-builder-dashboard-plugin',
  title: 'Report Builder Dashboard Plugin',
  description:
    'Render reports created with the Report Builder app inside DHIS2 Dashboard items',
  pluginType: 'DASHBOARD',
  dataStoreNamespace: 'report-builder-dashboard-plugin',
  entryPoints: {
    app: './src/App.tsx',
    plugin: './src/Plugin.tsx',
  },
  // @dhis2/pwa imports the Node.js `events` module for EventEmitter.
  // Vite externalises it in browser builds, leaving EventEmitter undefined and
  // causing "NY is not a constructor" at runtime. Aliasing it to the npm
  // `events` polyfill makes EventEmitter available in the browser bundle.
  viteConfigExtensions: {
    resolve: {
      alias: {
        events: 'events',
      },
    },
    optimizeDeps: {
      include: ['events'],
    },
  },
}

module.exports = config
