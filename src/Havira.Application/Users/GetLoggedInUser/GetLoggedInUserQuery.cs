using Havira.Application.Abstractions.Messaging;

namespace Havira.Application.Users.GetLoggedInUser;

public sealed record GetLoggedInUserQuery : IQuery<UserResponse>;
