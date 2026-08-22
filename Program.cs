using Google.Apis.Auth;

var builder = WebApplication.CreateBuilder(args);

builder.WebHost.UseUrls("http://0.0.0.0:5080");

var app = builder.Build();

app.UseDefaultFiles();
app.UseStaticFiles();

var googleClientId = app.Configuration["GoogleAuth:ClientId"];

app.MapGet("/api/config", () => Results.Ok(new { googleClientId }));

// ---------------------------------------------------------------------
// DEMO user store only. Replace with a real database + hashed passwords
// (e.g. ASP.NET Core Identity, or BCrypt.Net) before this goes anywhere
// near production. Plaintext passwords like this must never ship.
// ---------------------------------------------------------------------
var demoUsers = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
{
    ["demo"] = "Password123!"
};

app.MapPost("/api/login", (LoginRequest request) =>
{
    if (string.IsNullOrWhiteSpace(request.Username) || string.IsNullOrWhiteSpace(request.Password))
    {
        return Results.BadRequest(new { message = "Username and password are required." });
    }

    if (demoUsers.TryGetValue(request.Username, out var storedPassword) &&
        storedPassword == request.Password)
    {
        return Results.Ok(new { message = "Login successful." });
    }

    return Results.Json(new { message = "Invalid username or password." }, statusCode: 401);
});

app.MapPost("/api/login/google", async (GoogleLoginRequest request) =>
{
    if (string.IsNullOrWhiteSpace(googleClientId) || googleClientId.StartsWith("YOUR_"))
    {
        return Results.Json(new { message = "Google sign-in isn't configured yet. Set GoogleAuth:ClientId in appsettings.json." }, statusCode: 500);
    }

    if (string.IsNullOrWhiteSpace(request.Credential))
    {
        return Results.BadRequest(new { message = "Missing Google credential." });
    }

    try
    {
        var payload = await GoogleJsonWebSignature.ValidateAsync(request.Credential, new GoogleJsonWebSignature.ValidationSettings
        {
            Audience = new[] { googleClientId }
        });

        // DEMO: any verified Google account is accepted. Replace with a real
        // user store lookup/provisioning (e.g. find-or-create by payload.Email)
        // before this goes anywhere near production.
        return Results.Ok(new
        {
            message = $"Login successful. Welcome, {payload.Name}.",
            email = payload.Email,
            name = payload.Name
        });
    }
    catch (InvalidJwtException)
    {
        return Results.Json(new { message = "Invalid Google credential." }, statusCode: 401);
    }
});

app.MapPost("/api/forgot-password", (ForgotPasswordRequest request) =>
{
    // TODO: look up the account and send a real reset email once you have
    // a user store and a mail sender wired up.
    return Results.Ok(new
    {
        message = "If that username exists, password reset instructions have been sent."
    });
});

app.MapPost("/api/forgot-username", (ForgotUsernameRequest request) =>
{
    // TODO: look up the account by email and send the real username once
    // you have a user store and a mail sender wired up.
    return Results.Ok(new
    {
        message = "If that email exists in our system, the username has been sent to it."
    });
});

app.Run();

record LoginRequest(string Username, string Password);
record GoogleLoginRequest(string Credential);
record ForgotPasswordRequest(string Username);
record ForgotUsernameRequest(string Email);
