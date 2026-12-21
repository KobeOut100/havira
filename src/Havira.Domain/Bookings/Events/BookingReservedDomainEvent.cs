using Havira.Domain.Abstractions;

namespace Havira.Domain.Bookings.Events;

public sealed record BookingReservedDomainEvent(Guid BookingId) : IDomainEvent;
