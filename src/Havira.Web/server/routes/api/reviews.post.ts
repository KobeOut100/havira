import type { AddReviewRequest } from '#shared/types'

export default defineEventHandler(async (event) => {
  const { accessToken } = await requireAccessToken(event)
  const body = await readBody<AddReviewRequest>(event)

  if (!body?.bookingId || !body?.rating || !body?.comment) {
    throw createError({ statusCode: 400, statusMessage: '请填写评分和评语' })
  }

  await apiRequest<unknown>(event, '/reviews', {
    method: 'POST',
    token: accessToken,
    body: {
      bookingId: body.bookingId,
      rating: body.rating,
      comment: body.comment
    }
  })

  return { ok: true }
})
