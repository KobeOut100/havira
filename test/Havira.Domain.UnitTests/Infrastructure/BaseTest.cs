using Havira.Domain.Abstractions;

namespace Havira.Domain.UnitTests.Infrastructure;

public abstract class BaseTest
{
    public static T AssertDomainEventWasPublished<T>(Entity entity)
        where T : IDomainEvent
    {
        return entity.GetDomainEvents().OfType<T>().SingleOrDefault()
               ?? throw new Exception($"{typeof(T).Name} was not published");
    }
}
