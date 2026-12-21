import type { H3Event, SessionConfig, SessionManager } from 'h3'
import type { SessionUser } from '#shared/types'

export interface HaviraSession {
  accessToken: string
  /** Epoch milliseconds of the access token's `exp` claim. */
  expiresAt: number
  user: SessionUser
}

const MAX_AGE = 60 * 60 * 24 * 7

function sessionConfig(event: H3Event): SessionConfig {
  const config = useRuntimeConfig(event)

  return {
    name: 'havira-session',
    password: config.sessionPassword as string,
    maxAge: MAX_AGE,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: !import.meta.dev,
      path: '/',
      maxAge: MAX_AGE
    }
  }
}

export async function getHaviraSession(event: H3Event): Promise<SessionManager<HaviraSession>> {
  return useSession<HaviraSession>(event, sessionConfig(event))
}

/**
 * Reads the `exp` claim of a JWT and returns it in epoch milliseconds.
 * Keycloak issues short lived access tokens (five minutes by default), which is
 * much shorter than the session cookie, so the expiry has to be tracked.
 */
export function getTokenExpiry(accessToken: string): number {
  try {
    const payload = accessToken.split('.')[1]

    if (!payload) {
      return 0
    }

    // `atob` is available on Node 18+ (and in every supported browser) and keeps this helper
    // free of a hard runtime dependency on Buffer typings.
    const decoded = atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
    const claims = JSON.parse(decoded) as { exp?: number }

    return typeof claims.exp === 'number' ? claims.exp * 1000 : 0
  } catch {
    return 0
  }
}

export function isSessionExpired(session: HaviraSession | null | undefined): boolean {
  if (!session?.expiresAt) {
    return false
  }

  // A small margin avoids sending a token that expires while the request is in flight.
  return Date.now() > session.expiresAt - 5000
}

export async function clearHaviraSession(event: H3Event): Promise<void> {
  const session = await getHaviraSession(event)
  await session.clear()
}

/**
 * Returns the bearer token of the logged-in user or fails with 401,
 * so every proxied API route is protected by the same rule.
 */
export async function requireAccessToken(event: H3Event): Promise<{ accessToken: string, user: SessionUser }> {
  const session = await getHaviraSession(event)

  if (!session.data?.accessToken || !session.data.user) {
    throw createError({ statusCode: 401, statusMessage: '请先登录' })
  }

  if (isSessionExpired(session.data)) {
    await session.clear()

    throw createError({ statusCode: 401, statusMessage: '登录已过期，请重新登录' })
  }

  return { accessToken: session.data.accessToken, user: session.data.user }
}
