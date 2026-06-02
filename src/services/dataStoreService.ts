import type {
  D2ApiErrorLike,
  D2DataEngine,
  DataStoreValue,
} from '../types/datastore'

const encodePathSegment = (segment: string): string =>
  encodeURIComponent(segment)

const unversionedApiResource = (resource: string): string => `../${resource}`

const dataStoreResource = (namespace: string, key: string): string =>
  unversionedApiResource(
    `dataStore/${encodePathSegment(namespace)}/${encodePathSegment(key)}`,
  )

const dataStoreNamespaceResource = (namespace: string): string =>
  unversionedApiResource(`dataStore/${encodePathSegment(namespace)}`)

export const getErrorStatusCode = (error: unknown): number | undefined => {
  if (!error || typeof error !== 'object') {
    return undefined
  }

  const candidate = error as D2ApiErrorLike
  return candidate.details?.httpStatusCode ?? candidate.response?.status
}

export const getErrorMessage = (error: unknown): string => {
  if (!error || typeof error !== 'object') {
    return 'Unexpected DHIS2 API error'
  }

  const candidate = error as D2ApiErrorLike
  return (
    candidate.response?.data?.message ??
    candidate.details?.message ??
    candidate.message ??
    'Unexpected DHIS2 API error'
  )
}

export const isNotFoundError = (error: unknown): boolean =>
  getErrorStatusCode(error) === 404

export const isUnauthorizedError = (error: unknown): boolean => {
  const statusCode = getErrorStatusCode(error)
  return statusCode === 401 || statusCode === 403
}

export const getDataStoreValue = async <TValue>(
  engine: D2DataEngine,
  namespace: string,
  key: string,
): Promise<TValue> => {
  const response = await engine.query<{ value: TValue }>({
    value: {
      resource: dataStoreResource(namespace, key),
    },
  })

  return response.value
}

export const listDataStoreNamespaces = async (
  engine: D2DataEngine,
): Promise<string[]> => {
  const response = await engine.query<{ namespaces: string[] }>({
    namespaces: {
      resource: unversionedApiResource('dataStore'),
    },
  })

  return Array.isArray(response.namespaces) ? response.namespaces : []
}

export const listDataStoreKeys = async (
  engine: D2DataEngine,
  namespace: string,
): Promise<string[]> => {
  const response = await engine.query<{ keys: string[] }>({
    keys: {
      resource: dataStoreNamespaceResource(namespace),
    },
  })

  return Array.isArray(response.keys) ? response.keys : []
}

export const createDataStoreValue = async <TValue extends DataStoreValue>(
  engine: D2DataEngine,
  namespace: string,
  key: string,
  value: TValue,
): Promise<void> => {
  await engine.mutate({
    resource: dataStoreResource(namespace, key),
    type: 'create',
    data: value,
  })
}

export const updateDataStoreValue = async <TValue extends DataStoreValue>(
  engine: D2DataEngine,
  namespace: string,
  key: string,
  value: TValue,
): Promise<void> => {
  await engine.mutate({
    resource: dataStoreResource(namespace, key),
    type: 'update',
    data: value,
  })
}

export const upsertDataStoreValue = async <TValue extends DataStoreValue>(
  engine: D2DataEngine,
  namespace: string,
  key: string,
  value: TValue,
): Promise<void> => {
  try {
    await getDataStoreValue(engine, namespace, key)
    await updateDataStoreValue(engine, namespace, key, value)
  } catch (error) {
    if (isNotFoundError(error)) {
      await createDataStoreValue(engine, namespace, key, value)
      return
    }

    throw error
  }
}

export const deleteDataStoreValue = async (
  engine: D2DataEngine,
  namespace: string,
  key: string,
): Promise<void> => {
  try {
    await engine.mutate({
      resource: dataStoreResource(namespace, key),
      type: 'delete',
    })
  } catch (error) {
    if (!isNotFoundError(error)) {
      throw error
    }
  }
}
