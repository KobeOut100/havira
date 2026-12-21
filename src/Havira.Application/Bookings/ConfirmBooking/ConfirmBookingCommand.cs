using Havira.Application.Abstractions.Messaging;

namespace Havira.Application.Bookings.ConfirmBooking;

public sealed record ConfirmBookingCommand(Guid BookingId) : ICommand;
