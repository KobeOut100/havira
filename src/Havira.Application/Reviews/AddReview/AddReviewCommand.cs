using Havira.Application.Abstractions.Messaging;

namespace Havira.Application.Reviews.AddReview;

public sealed record AddReviewCommand(Guid BookingId, int Rating, string Comment) : ICommand;
