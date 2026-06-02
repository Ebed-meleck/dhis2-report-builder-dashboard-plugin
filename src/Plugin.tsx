import type { DashboardPluginProps } from './types/dashboardPlugin'
import { RuntimeDataProvider } from './components/RuntimeDataProvider'
import { ReportBuilderDashboardItem } from './components/ReportBuilderDashboardItem'
import './styles.css'

const DashboardPlugin = (props: DashboardPluginProps) => (
  <RuntimeDataProvider>
    <ReportBuilderDashboardItem {...props} />
  </RuntimeDataProvider>
)

export default DashboardPlugin
