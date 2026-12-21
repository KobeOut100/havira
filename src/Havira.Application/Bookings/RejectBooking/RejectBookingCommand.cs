using Havira.Application.Abstractions.Messaging;

namespace Havira.Application.Bookings.RejectBooking;

public sealed record RejectBookingCommand(Guid BookingId) : ICommand;
