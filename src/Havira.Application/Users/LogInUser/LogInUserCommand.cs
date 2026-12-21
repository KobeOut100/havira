using Havira.Application.Abstractions.Messaging;

namespace Havira.Application.Users.LogInUser;

public sealed record LogInUserCommand(string Email, string Password)
    : ICommand<AccessTokenResponse>;
