declare module '@dhis2/ui' {
  import type { ComponentType, ReactNode } from 'react'

  interface Dhis2UiProps {
    children?: ReactNode
    [key: string]: unknown
  }

  export const Button: ComponentType<Dhis2UiProps>
  export const ButtonStrip: ComponentType<Dhis2UiProps>
  export const CenteredContent: ComponentType<Dhis2UiProps>
  export const Checkbox: ComponentType<Dhis2UiProps>
  export const CircularLoader: ComponentType<Dhis2UiProps>
  export const CssReset: ComponentType<Dhis2UiProps>
  export const Field: ComponentType<Dhis2UiProps>
  export const Input: ComponentType<Dhis2UiProps>
  export const Layer: ComponentType<Dhis2UiProps>
  export const NoticeBox: ComponentType<Dhis2UiProps>
  export const SingleSelect: ComponentType<Dhis2UiProps>
  export const SingleSelectOption: ComponentType<Dhis2UiProps>
  export const layers: Record<string, number>
}
