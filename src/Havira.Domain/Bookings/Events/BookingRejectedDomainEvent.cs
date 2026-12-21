using Havira.Domain.Abstractions;

namespace Havira.Domain.Bookings.Events;

public sealed record BookingRejectedDomainEvent(Guid BookingId) : IDomainEvent;
