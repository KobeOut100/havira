interface ApiErrorLike {
  data?: {
    data?: { name?: string, code?: string, title?: string, detail?: string }
    statusMessage?: string
    message?: string
  }
  statusMessage?: string
  message?: string
}

const KNOWN_ERRORS: Record<string, string> = {
  'Users.EmailAlreadyInUse': '这个邮箱已经注册过了',
  'Users.InvalidCredentials': '邮箱或密码不正确',
  'Users.PasswordTooShort': '密码长度太短',
  'Apartments.NotFound': '公寓不存在',
  'Bookings.NotFound': '预订不存在',
  'Bookings.Overlap': '该公寓在这段时间已被预订',
  'Bookings.AlreadyStarted': '预订已经开始，无法操作',
  'Bookings.CannotBeReserved': '该公寓暂不可预订',
  'Reviews.NotFound': '预订不存在，无法评价',
  'Reviews.AlreadyExists': '这条预订已经评价过了',
  'Reviews.RatingOutOfRange': '评分需要在 1 到 5 之间',
  'Review.NotEligible': '预订完成后才能评价'
}

/**
 * Turns an API/Result error payload into a message we can show to the visitor.
 */
export function readApiError(error: unknown, fallback = '操作失败，请稍后再试'): string {
  const source = error as ApiErrorLike
  const code = source?.data?.data?.name ?? source?.data?.data?.code ?? ''

  if (code && KNOWN_ERRORS[code]) {
    return KNOWN_ERRORS[code]
  }

  return source?.data?.data?.name
    ?? source?.data?.data?.title
    ?? source?.data?.statusMessage
    ?? (source?.statusMessage && source.statusMessage !== 'Havira API request failed' ? source.statusMessage : fallback)
}
