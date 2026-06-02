import { NoticeBox } from '@dhis2/ui'
import { getErrorMessage } from '../services/dataStoreService'

interface ErrorStateProps {
  title?: string
  error?: unknown
  message?: string
}

export const ErrorState = ({
  title = 'Report Builder plugin error',
  error,
  message,
}: ErrorStateProps) => (
  <NoticeBox error title={title}>
    {message ?? getErrorMessage(error)}
  </NoticeBox>
)
