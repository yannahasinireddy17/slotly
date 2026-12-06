# Slotly

Slotly is an Expo/React Native customer and delivery application with a Spring Boot API.

## Frontend setup

1. Copy `.env.example` to `.env`.
2. Set `EXPO_PUBLIC_API_URL` to the reachable Slotly API URL.
3. Install dependencies and start Expo:

   ```powershell
   npm install
   npm start
   ```

Native applications use Expo SecureStore for the access token. Web applications use browser `localStorage`; this is convenient for restart persistence but does not provide native secure-storage protection. Use HTTPS and protect against XSS on web deployments.

Do not put JWT secrets or database credentials in Expo environment variables.

## Backend setup

1. Copy `backend/.env.example` to `backend/.env`.
2. Replace all placeholder values with local-only credentials.
3. Export the variables or run Docker Compose and Spring Boot from `backend/`:

   ```powershell
   cd backend
   docker compose --env-file .env up -d
   mvn spring-boot:run
   ```

For `mvn spring-boot:run`, export variables into the PowerShell process first:

```powershell
$env:DATABASE_PASSWORD = "replace-with-a-local-database-password"
$env:JWT_SECRET = "replace-with-a-random-secret-at-least-32-utf8-bytes"
```

Never commit `.env` files. Placeholder values are available in `.env.example` and `backend/.env.example`.
