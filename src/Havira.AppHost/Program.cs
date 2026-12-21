IDistributedApplicationBuilder builder = DistributedApplication.CreateBuilder(args);

// The resource names below are intentional: Aspire derives the injected connection string
// environment variables from them (ConnectionStrings__database / ConnectionStrings__cache),
// and Havira.Infrastructure resolves those as "Database" and "Cache" (keys are case-insensitive).
// The password is pinned instead of generated: Aspire generates a random password on every
// launch, which would no longer match the credentials baked into an already initialised data
// volume, so the server starts but rejects every login on the next run.
IResourceBuilder<ParameterResource> postgresPassword = builder.AddParameter(
    "postgres-password",
    "postgres",
    secret: true);

IResourceBuilder<PostgresDatabaseResource> database = builder
    .AddPostgres("postgres", password: postgresPassword, port: 6543)
    .WithPgAdmin()
    .WithDataVolume("havira-postgres-data")
    .AddDatabase("database");

IResourceBuilder<RedisResource> cache = builder
    .AddRedis("cache")
    .WithDataVolume("havira-redis-data");

// Serilog's Seq sink target (see Serilog:WriteTo[1]:Args:serverUrl in appsettings.Development.json).
IResourceBuilder<SeqResource> seq = builder.AddSeq("seq");

// Keycloak identity provider, via the official Aspire.Hosting.Keycloak integration, bootstrapped
// from the realm export committed in .files/. The admin credentials are pinned to the same
// admin/admin pair used by docker-compose: the integration otherwise creates secret parameters
// without a default and then waits for input before it ever starts the container.
string realmExportPath = Path.GetFullPath(
    Path.Combine(builder.AppHostDirectory, "..", "..", ".files", "havira-realm-export.json"));

IResourceBuilder<ParameterResource> keycloakAdmin = builder.AddParameter(
    "keycloak-admin",
    "admin",
    secret: true);

IResourceBuilder<ParameterResource> keycloakAdminPassword = builder.AddParameter(
    "keycloak-admin-password",
    "admin",
    secret: true);

IResourceBuilder<KeycloakResource> keycloak = builder
    .AddKeycloak("keycloak", adminUsername: keycloakAdmin, adminPassword: keycloakAdminPassword)
    .WithRealmImport(realmExportPath)
    .WithDataVolume("havira-keycloak-data");

EndpointReference keycloakEndpoint = keycloak.GetEndpoint("http");

// The API still owns its appsettings.json; Aspire only overrides the values that are
// environment specific (identity provider URLs and the Seq sink).
IResourceBuilder<ProjectResource> api = builder.AddProject<Projects.Havira_Api>("api")
    .WithReference(database)
    .WithReference(cache)
    .WaitFor(database)
    .WaitFor(cache)
    .WaitFor(keycloak)
    .WithEnvironment("Authentication__ValidIssuer", ReferenceExpression.Create($"{keycloakEndpoint}/realms/havira"))
    .WithEnvironment("Authentication__MetadataUrl", ReferenceExpression.Create($"{keycloakEndpoint}/realms/havira/.well-known/openid-configuration"))
    .WithEnvironment("Keycloak__BaseUrl", ReferenceExpression.Create($"{keycloakEndpoint}"))
    .WithEnvironment("Keycloak__AdminUrl", ReferenceExpression.Create($"{keycloakEndpoint}/admin/realms/havira/"))
    .WithEnvironment("Keycloak__TokenUrl", ReferenceExpression.Create($"{keycloakEndpoint}/realms/havira/protocol/openid-connect/token"))
    .WithEnvironment("Serilog__WriteTo__1__Args__serverUrl", ReferenceExpression.Create($"{seq.GetEndpoint("http")}"))
    .WithHttpHealthCheck("/health")
    .WithExternalHttpEndpoints();

// Nuxt 4 front end. It talks to the API through its own Nitro server routes (a BFF): the browser
// never calls the API directly, so no CORS configuration is needed and the access token stays in
// an httpOnly cookie. Nuxt reads the API origin from NUXT_API_BASE.
// pnpm install runs as a separate "web-installer" resource before the dev server starts, so a
// fresh clone only needs `aspire start`.
builder
    .AddJavaScriptApp("web", Path.GetFullPath(Path.Combine(builder.AppHostDirectory, "..", "Havira.Web")))
    .WithPnpm()
    .WithHttpEndpoint(env: "PORT")
    .WithHttpEndpoint(3000)
    .WithEnvironment("NUXT_API_BASE", api.GetEndpoint("http"))
    .WaitFor(api);

builder.Build().Run();
