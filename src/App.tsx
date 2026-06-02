import { mockDashboardPluginProps } from './mocks/dashboardProps'
import { RuntimeDataProvider } from './components/RuntimeDataProvider'
import { ReportBuilderDashboardItem } from './components/ReportBuilderDashboardItem'
import './styles.css'

const App = () => (
  <RuntimeDataProvider>
    <div className="rbdp-preview-shell">
      <ReportBuilderDashboardItem {...mockDashboardPluginProps} useMockData />
    </div>
  </RuntimeDataProvider>
)

export default App
