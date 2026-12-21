using Havira.Application.Abstractions.Messaging;

namespace Havira.Application.Bookings.CompleteBooking;

public sealed record CompleteBookingCommand(Guid BookingId) : ICommand;
