const PUBLIC_PATHS = new Set(['/login', '/register'])

export default defineNuxtRouteMiddleware(async (to) => {
  const { user, sessionExpired, refreshSession } = useAuth()

  if (!user.value) {
    await refreshSession()
  }

  const isPublic = PUBLIC_PATHS.has(to.path)

  if (!user.value && !isPublic) {
    const query: Record<string, string> = {}

    if (to.fullPath !== '/') {
      query.redirect = to.fullPath
    }

    if (sessionExpired.value) {
      query.expired = '1'
    }

    return navigateTo({ path: '/login', query })
  }

  if (user.value && isPublic) {
    return navigateTo('/')
  }
})
