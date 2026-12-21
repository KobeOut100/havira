using Havira.Domain.Abstractions;
using MediatR;

namespace Havira.Application.Abstractions.Messaging;

public interface IQuery<TResponse> : IRequest<Result<TResponse>>
{
}
