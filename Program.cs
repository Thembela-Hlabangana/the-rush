using System.Collections.Concurrent;
using System.Security.Cryptography;
using Google.Apis.Auth;

var builder = WebApplication.CreateBuilder(args);

builder.WebHost.UseUrls("http://0.0.0.0:5080");

var app = builder.Build();

app.UseDefaultFiles();
app.UseStaticFiles();

var googleClientId = app.Configuration["GoogleAuth:ClientId"];

app.MapGet("/api/config", () => Results.Ok(new { googleClientId }));

// ---------------------------------------------------------------------
// DEMO user store only — in-memory, wiped on restart. Replace with a real
// database before this goes anywhere near production. Passwords are never
// stored in plaintext: see PasswordHasher below (PBKDF2-HMACSHA256, random
// per-user salt, 210k iterations per OWASP's 2023 guidance).
// ---------------------------------------------------------------------
var demoUsers = new ConcurrentDictionary<string, string>(StringComparer.OrdinalIgnoreCase)
{
    ["demo"] = PasswordHasher.Hash("Password123!"),
    ["user"] = PasswordHasher.Hash("123")
};
var userProfiles = new ConcurrentDictionary<string, UserProfile>(StringComparer.OrdinalIgnoreCase);

app.MapPost("/api/login", (LoginRequest request) =>
{
    if (string.IsNullOrWhiteSpace(request.Username) || string.IsNullOrWhiteSpace(request.Password))
    {
        return Results.BadRequest(new { message = "Username and password are required." });
    }

    if (demoUsers.TryGetValue(request.Username, out var storedHash) &&
        PasswordHasher.Verify(request.Password, storedHash))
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

app.MapPost("/api/create-account", (CreateAccountRequest request) =>
{
    if (string.IsNullOrWhiteSpace(request.Username) ||
        string.IsNullOrWhiteSpace(request.Name) ||
        string.IsNullOrWhiteSpace(request.Surname) ||
        string.IsNullOrWhiteSpace(request.DateOfBirth) ||
        string.IsNullOrWhiteSpace(request.Password))
    {
        return Results.BadRequest(new { message = "All fields are required." });
    }

    if (!DateOnly.TryParse(request.DateOfBirth, out var dateOfBirth) || dateOfBirth > DateOnly.FromDateTime(DateTime.UtcNow))
    {
        return Results.BadRequest(new { message = "Enter a valid date of birth." });
    }

    if (request.Password.Length < 8)
    {
        return Results.BadRequest(new { message = "Password must be at least 8 characters." });
    }

    if (!demoUsers.TryAdd(request.Username, PasswordHasher.Hash(request.Password)))
    {
        return Results.Json(new { message = "That username is already taken." }, statusCode: 409);
    }

    userProfiles[request.Username] = new UserProfile(request.Name, request.Surname, dateOfBirth);

    return Results.Ok(new { message = "Account created. You can now log in." });
});

app.MapPost("/api/change-credentials", (ChangeCredentialsRequest request) =>
{
    if (string.IsNullOrWhiteSpace(request.CurrentUsername) || string.IsNullOrWhiteSpace(request.CurrentPassword))
    {
        return Results.BadRequest(new { message = "Current username and password are required." });
    }

    if (!demoUsers.TryGetValue(request.CurrentUsername, out var currentHash) ||
        !PasswordHasher.Verify(request.CurrentPassword, currentHash))
    {
        return Results.Json(new { message = "Current username or password is incorrect." }, statusCode: 401);
    }

    var newUsername = string.IsNullOrWhiteSpace(request.NewUsername) ? request.CurrentUsername : request.NewUsername.Trim();
    var newPassword = string.IsNullOrWhiteSpace(request.NewPassword) ? null : request.NewPassword;

    if (newPassword != null && newPassword.Length < 8)
    {
        return Results.BadRequest(new { message = "New password must be at least 8 characters." });
    }

    var usernameChanging = !string.Equals(newUsername, request.CurrentUsername, StringComparison.OrdinalIgnoreCase);
    var newHash = newPassword != null ? PasswordHasher.Hash(newPassword) : currentHash;

    if (usernameChanging)
    {
        if (!demoUsers.TryAdd(newUsername, newHash))
        {
            return Results.Json(new { message = "That username is already taken." }, statusCode: 409);
        }

        demoUsers.TryRemove(request.CurrentUsername, out _);

        if (userProfiles.TryRemove(request.CurrentUsername, out var profile))
        {
            userProfiles[newUsername] = profile;
        }
    }
    else
    {
        demoUsers[request.CurrentUsername] = newHash;
    }

    return Results.Ok(new { message = "Login details updated.", username = newUsername });
});

app.MapPost("/api/help-request", (HelpRequest request) =>
{
    if (string.IsNullOrWhiteSpace(request.Name) || string.IsNullOrWhiteSpace(request.UserType))
    {
        return Results.BadRequest(new { message = "Name and user type are required." });
    }

    var isBusiness = string.Equals(request.UserType, "Business", StringComparison.OrdinalIgnoreCase);
    if (isBusiness && string.IsNullOrWhiteSpace(request.BusinessName))
    {
        return Results.BadRequest(new { message = "Business name is required for business accounts." });
    }

    var wordCount = string.IsNullOrWhiteSpace(request.Reason)
        ? 0
        : request.Reason.Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries).Length;

    if (wordCount < 30)
    {
        return Results.BadRequest(new { message = "Reason for contact must be at least 30 words." });
    }

    // TODO: route this to a real support inbox/ticketing system once one exists.
    return Results.Ok(new
    {
        message = $"Thanks, {request.Name}! We've received your message and will get back to you soon."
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
record CreateAccountRequest(string Username, string Name, string Surname, string DateOfBirth, string Password);
record ChangeCredentialsRequest(string CurrentUsername, string CurrentPassword, string? NewUsername, string? NewPassword);
record HelpRequest(string Name, string UserType, string? BusinessName, string Reason);
record ForgotUsernameRequest(string Email);
record UserProfile(string Name, string Surname, DateOnly DateOfBirth);

// PBKDF2-HMACSHA256 password hashing with a random per-user salt. Output is
// "{iterations}.{salt-base64}.{hash-base64}" so verification is self-describing
// and the iteration count can be raised later without breaking existing hashes.
static class PasswordHasher
{
    const int SaltSizeBytes = 16;
    const int KeySizeBytes = 32;
    const int Iterations = 210_000;
    static readonly HashAlgorithmName Algorithm = HashAlgorithmName.SHA256;

    public static string Hash(string password)
    {
        var salt = RandomNumberGenerator.GetBytes(SaltSizeBytes);
        var key = Rfc2898DeriveBytes.Pbkdf2(password, salt, Iterations, Algorithm, KeySizeBytes);
        return $"{Iterations}.{Convert.ToBase64String(salt)}.{Convert.ToBase64String(key)}";
    }

    public static bool Verify(string password, string hashed)
    {
        var parts = hashed.Split('.', 3);
        if (parts.Length != 3 || !int.TryParse(parts[0], out var iterations))
        {
            return false;
        }

        var salt = Convert.FromBase64String(parts[1]);
        var expectedKey = Convert.FromBase64String(parts[2]);
        var actualKey = Rfc2898DeriveBytes.Pbkdf2(password, salt, iterations, Algorithm, expectedKey.Length);

        return CryptographicOperations.FixedTimeEquals(actualKey, expectedKey);
    }
}
