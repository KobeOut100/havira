export default defineEventHandler(async (event) => {
  await clearHaviraSession(event)

  return { ok: true }
})
