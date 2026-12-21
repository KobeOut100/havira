import type { LoginRequest, RegisterRequest, SessionUser } from '#shared/types'

export function useAuth() {
  const user = useState<SessionUser | null>('auth:user', () => null)
  // Set when the backend rejected the stored token, so the login page can explain the redirect.
  const sessionExpired = useState<boolean>('auth:expired', () => false)
  // Forwards the request headers during SSR, so the session cookie reaches the BFF routes.
  const requestFetch = useRequestFetch()

  async function refreshSession(): Promise<SessionUser | null> {
    try {
      const response = await requestFetch('/api/auth/session') as { user: SessionUser | null, expired: boolean }
      user.value = response.user
      sessionExpired.value = response.expired
    } catch {
      user.value = null
    }

    return user.value
  }

  async function login(payload: LoginRequest): Promise<SessionUser> {
    const response = await requestFetch('/api/auth/login', {
      method: 'POST',
      body: payload
    }) as { user: SessionUser }

    user.value = response.user
    sessionExpired.value = false

    return response.user
  }

  async function register(payload: RegisterRequest): Promise<SessionUser> {
    const response = await requestFetch('/api/auth/register', {
      method: 'POST',
      body: payload
    }) as { user: SessionUser }

    user.value = response.user

    return response.user
  }

  async function logout(): Promise<void> {
    try {
      await requestFetch('/api/auth/logout', { method: 'POST' })
    } finally {
      user.value = null
      await navigateTo('/login')
    }
  }

  const fullName = computed(() => (user.value ? `${user.value.firstName} ${user.value.lastName}` : ''))
  const initials = computed(() => {
    if (!user.value) {
      return ''
    }

    return `${user.value.firstName.charAt(0)}${user.value.lastName.charAt(0)}`.toUpperCase()
  })

  return { user, sessionExpired, fullName, initials, refreshSession, login, register, logout }
}
