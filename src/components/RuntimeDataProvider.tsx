import type { ReactNode } from 'react'
import { DataProvider } from '@dhis2/app-runtime'
import { DHIS2_API_VERSION, getDhis2BaseUrl } from '../utils/dhis2Runtime'

interface RuntimeDataProviderProps {
  children: ReactNode
}

export const RuntimeDataProvider = ({ children }: RuntimeDataProviderProps) => (
  <DataProvider baseUrl={getDhis2BaseUrl()} apiVersion={DHIS2_API_VERSION}>
    {children}
  </DataProvider>
)
