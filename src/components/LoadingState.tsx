import { CircularLoader } from '@dhis2/ui'

interface LoadingStateProps {
  message?: string
}

export const LoadingState = ({
  message = 'Loading report...',
}: LoadingStateProps) => (
  <div className="rbdp-state rbdp-state-inline">
    <CircularLoader small />
    <span>{message}</span>
  </div>
)
