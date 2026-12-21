using Havira.Domain.Abstractions;

namespace Havira.Domain.Bookings.Events;

public sealed record BookingConfirmedDomainEvent(Guid BookingId) : IDomainEvent;
