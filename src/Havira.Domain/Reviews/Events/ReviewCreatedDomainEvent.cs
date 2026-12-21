using Havira.Domain.Abstractions;

namespace Havira.Domain.Reviews.Events;

public sealed record ReviewCreatedDomainEvent(Guid ReviewId) : IDomainEvent;
