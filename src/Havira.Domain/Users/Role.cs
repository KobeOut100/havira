namespace Havira.Domain.Users;

public sealed class Role
{
    // A fresh instance per call: a shared static entity cannot be tracked by several
    // DbContexts at once, and EF fix-up would leak users between them.
    public static Role Registered => new(1, "Registered");

    public Role(int id, string name)
    {
        Id = id;
        Name = name;
    }

    public int Id { get; init; }

    public string Name { get; init; }

    public ICollection<User> Users { get; init; } = new List<User>();

    public ICollection<Permission> Permissions { get; init; } = new List<Permission>();
}
