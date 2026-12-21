import type { RegisterRequest, SessionUser } from '#shared/types'

export default defineEventHandler(async (event) => {
  const body = await readBody<RegisterRequest>(event)

  if (!body?.email || !body?.password || !body?.firstName || !body?.lastName) {
    throw createError({ statusCode: 400, statusMessage: '请填写完整的注册信息' })
  }

  await apiRequest<string>(event, '/users/register', {
    method: 'POST',
    body: {
      email: body.email,
      firstName: body.firstName,
      lastName: body.lastName,
      password: body.password
    }
  })

  // Sign the new user in straight away so registration is a single step for the visitor.
  const { accessToken } = await apiRequest<{ accessToken: string }>(event, '/users/login', {
    method: 'POST',
    body: { email: body.email, password: body.password }
  })

  const user = await apiRequest<SessionUser>(event, '/users/me', { token: accessToken })

  const session = await getHaviraSession(event)
  await session.update({ accessToken, user })

  return { user }
})
