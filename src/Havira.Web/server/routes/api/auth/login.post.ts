import type { LoginRequest, SessionUser } from '#shared/types'

interface AccessTokenPayload {
  accessToken: string
}

export default defineEventHandler(async (event) => {
  const body = await readBody<LoginRequest>(event)

  if (!body?.email || !body?.password) {
    throw createError({ statusCode: 400, statusMessage: '请输入邮箱和密码' })
  }

  const { accessToken } = await apiRequest<AccessTokenPayload>(event, '/users/login', {
    method: 'POST',
    body: { email: body.email, password: body.password }
  })

  const user = await apiRequest<SessionUser>(event, '/users/me', { token: accessToken })

  const session = await getHaviraSession(event)
  await session.update({ accessToken, expiresAt: getTokenExpiry(accessToken), user })

  return { user }
})
