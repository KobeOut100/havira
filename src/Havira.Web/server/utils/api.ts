import type { H3Event } from 'h3'
import type { ApiError } from '#shared/types'

interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  body?: unknown
  query?: Record<string, unknown>
  token?: string | null
}

/**
 * Calls the Havira API from the Nitro server layer so the browser never talks to it
 * directly (the API has no CORS policy and expects a bearer token on every route).
 */
export async function apiRequest<T>(event: H3Event, path: string, options: ApiRequestOptions = {}): Promise<T> {
  const config = useRuntimeConfig(event)

  try {
    const response = await $fetch(path, {
      baseURL: `${config.apiBase}/api/v1`,
      method: options.method ?? 'GET',
      body: options.body as Record<string, unknown> | undefined,
      query: options.query,
      headers: options.token ? { authorization: `Bearer ${options.token}` } : undefined
    })

    return response as T
  } catch (error) {
    const fetchError = error as { status?: number, statusCode?: number, data?: ApiError }
    const status = fetchError.status ?? fetchError.statusCode ?? 502
    const data = fetchError.data ?? {}

    throw createError({
      statusCode: status,
      statusMessage: data.name ?? data.title ?? 'Havira API request failed',
      data
    })
  }
}
