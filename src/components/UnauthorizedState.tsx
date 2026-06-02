import { NoticeBox } from '@dhis2/ui'

export const UnauthorizedState = () => (
  <NoticeBox error title="Permission required">
    You do not have permission to read Report Builder reports from the DHIS2
    Data Store. Please contact your DHIS2 administrator.
  </NoticeBox>
)
