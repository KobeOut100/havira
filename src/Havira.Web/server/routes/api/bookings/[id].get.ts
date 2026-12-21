import type { Booking } from '#shared/types'

export default defineEventHandler(async (event) => {
  const { accessToken } = await requireAccessToken(event)
  const id = getRouterParam(event, 'id')

  if (!id) {
    throw createError({ statusCode: 400, statusMessage: '缺少预订编号' })
  }

  return apiRequest<Booking>(event, `/bookings/${id}`, { token: accessToken })
})
