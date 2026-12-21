import type { SessionUser } from '#shared/types'

export default defineEventHandler(async (event) => {
  const session = await getHaviraSession(event)

  if (!session.data?.user) {
    return { user: null as SessionUser | null, expired: false }
  }

  if (isSessionExpired(session.data)) {
    await session.clear()

    return { user: null as SessionUser | null, expired: true }
  }

  return { user: session.data.user, expired: false }
})
