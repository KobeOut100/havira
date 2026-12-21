using Havira.Application.Abstractions.Messaging;

namespace Havira.Application.Bookings.CancelBooking;

public sealed record CancelBookingCommand(Guid BookingId) : ICommand;
