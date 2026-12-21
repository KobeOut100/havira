import type { Apartment } from '#shared/types'

export default defineEventHandler(async (event) => {
  const { accessToken } = await requireAccessToken(event)
  const query = getQuery(event)

  const startDate = query.startDate as string | undefined
  const endDate = query.endDate as string | undefined

  if (!startDate || !endDate) {
    throw createError({ statusCode: 400, statusMessage: '请选择入住和离店日期' })
  }

  return apiRequest<Apartment[]>(event, '/apartments', {
    token: accessToken,
    query: { startDate, endDate }
  })
})
