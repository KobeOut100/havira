import type { ReserveBookingRequest } from '#shared/types'

export default defineEventHandler(async (event) => {
  const { accessToken, user } = await requireAccessToken(event)
  const body = await readBody<ReserveBookingRequest>(event)

  if (!body?.apartmentId || !body?.startDate || !body?.endDate) {
    throw createError({ statusCode: 400, statusMessage: '请填写完整的预订信息' })
  }

  const bookingId = await apiRequest<string>(event, '/bookings', {
    method: 'POST',
    token: accessToken,
    body: {
      apartmentId: body.apartmentId,
      userId: user.id,
      startDate: body.startDate,
      endDate: body.endDate
    }
  })

  return { bookingId }
})
