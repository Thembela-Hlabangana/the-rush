# The Rush

A login and account app built with ASP.NET Core 8 minimal APIs and a vanilla JavaScript front end.

## Features

- Sign in with a username and password, or with Google (optional)
- Create an account, change your username or password, and recover a forgotten username or password
- Home page with an always-visible sidebar menu, a settings page with a profile picture, and dark mode
- Help page with a contact form

Passwords are hashed with PBKDF2-HMACSHA256, using a random salt per user and 210,000 iterations.

## Run it

With the .NET 8 SDK:

```bash
dotnet run
```

Or with Docker:

```bash
docker build -t the-rush .
docker run -d -p 5080:5080 --name the-rush the-rush
```

Then open http://localhost:5080. The demo account is `demo` / `Password123!`.

To turn on Google sign-in, put your OAuth client ID in `appsettings.json` under `GoogleAuth:ClientId`.

## Notes

This is a demo. Users are kept in memory and are wiped when the app restarts, so a real deployment needs a database.
