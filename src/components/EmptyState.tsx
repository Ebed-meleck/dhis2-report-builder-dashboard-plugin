import { Button } from '@dhis2/ui'

interface EmptyStateProps {
  canConfigure: boolean
  onConfigure: () => void
}

export const EmptyState = ({ canConfigure, onConfigure }: EmptyStateProps) => (
  <div className="rbdp-empty">
    <div>
      <h3>No Report Builder report selected.</h3>
      <p>Configure this dashboard item to select a report.</p>
    </div>
    {canConfigure && (
      <Button primary onClick={onConfigure}>
        Configure report
      </Button>
    )}
  </div>
)
