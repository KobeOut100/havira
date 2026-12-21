using Havira.Domain.Abstractions;

namespace Havira.Domain.Users.Events;

public sealed record UserCreatedDomainEvent(Guid UserId) : IDomainEvent;
