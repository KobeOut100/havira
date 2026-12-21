using Havira.Domain.Abstractions;

namespace Havira.Domain.Bookings.Events;

public sealed record BookingCancelledDomainEvent(Guid BookingId) : IDomainEvent;
