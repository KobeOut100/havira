export interface SessionUser {
  id: string
  email: string
  firstName: string
  lastName: string
}

export interface Address {
  country: string
  state: string
  zipCode: string
  city: string
  street: string
}

export interface Apartment {
  id: string
  name: string
  description: string
  price: number
  currency: string
  address: Address
}

export const BookingStatus = {
  Reserved: 1,
  Confirmed: 2,
  Rejected: 3,
  Cancelled: 4,
  Completed: 5
} as const

export type BookingStatusValue = (typeof BookingStatus)[keyof typeof BookingStatus]

export interface Booking {
  id: string
  userId: string
  apartmentId: string
  status: BookingStatusValue
  priceAmount: number
  priceCurrency: string
  cleaningFeeAmount: number
  cleaningFeeCurrency: string
  amenitiesUpChargeAmount: number
  amenitiesUpChargeCurrency: string
  totalPriceAmount: number
  totalPriceCurrency: string
  durationStart: string
  durationEnd: string
  createdOnUtc: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest extends LoginRequest {
  firstName: string
  lastName: string
}

export interface ReserveBookingRequest {
  apartmentId: string
  startDate: string
  endDate: string
}

export interface AddReviewRequest {
  bookingId: string
  rating: number
  comment: string
}

export interface ApiError {
  code?: string
  name?: string
  title?: string
  detail?: string
}
