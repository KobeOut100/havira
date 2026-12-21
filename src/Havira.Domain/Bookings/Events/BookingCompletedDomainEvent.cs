using Havira.Domain.Abstractions;

namespace Havira.Domain.Bookings.Events;

public sealed record BookingCompletedDomainEvent(Guid BookingId) : IDomainEvent;
