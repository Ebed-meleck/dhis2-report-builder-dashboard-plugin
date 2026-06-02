export type DataStoreValue =
  | string
  | number
  | boolean
  | null
  | DataStoreValue[]
  | {
      [key: string]: DataStoreValue
    }

export interface DataQueryDefinition {
  resource: string
  params?: Record<string, string | number | boolean | string[] | undefined>
}

export interface DataMutationDefinition {
  resource: string
  type: 'create' | 'update' | 'delete'
  data?: unknown
}

export interface D2DataEngine {
  query<TResponse>(
    query: Record<string, DataQueryDefinition>,
  ): Promise<TResponse>
  mutate<TResponse>(mutation: DataMutationDefinition): Promise<TResponse>
}

export interface D2ApiErrorDetails {
  httpStatusCode?: number
  httpStatus?: string
  message?: string
}

export interface D2ApiErrorLike {
  message?: string
  details?: D2ApiErrorDetails
  response?: {
    status?: number
    data?: {
      message?: string
    }
  }
}
