export interface RecentBooking {
  id: string
  apartmentName: string
  startDate: string
  endDate: string
  createdAt: string
}

const STORAGE_KEY = 'havira:recent-bookings'
const MAX_ITEMS = 8

/**
 * The API exposes bookings only by id, so visitors keep a small client-side history
 * to be able to come back to the bookings they created.
 */
export function useRecentBookings() {
  const bookings = useState<RecentBooking[]>('havira:recent-bookings', () => [])

  function load(): void {
    if (!import.meta.client) {
      return
    }

    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      bookings.value = raw ? (JSON.parse(raw) as RecentBooking[]) : []
    } catch {
      bookings.value = []
    }
  }

  function persist(): void {
    if (!import.meta.client) {
      return
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings.value))
  }

  function remember(booking: RecentBooking): void {
    bookings.value = [booking, ...bookings.value.filter(item => item.id !== booking.id)].slice(0, MAX_ITEMS)
    persist()
  }

  function clearAll(): void {
    bookings.value = []
    persist()
  }

  return { bookings, load, remember, clearAll }
}
