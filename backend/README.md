# Slotly API

The backend is a Spring Boot REST API with PostgreSQL persistence. The mobile app currently uses local demo services unless configured for API integration; backend-backed sign-in, parcels, slots, and bookings are available through the endpoints below.

## Run locally

Requirements: Java 25, Maven, and Docker Compose.

In PowerShell, from this directory:

```powershell
$env:DATABASE_PASSWORD = "choose-a-local-database-password"
$bytes = New-Object byte[] 32
[Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
$env:JWT_SECRET = [Convert]::ToBase64String($bytes)
docker compose up -d
mvn spring-boot:run
```

The service starts on port `8080`, applies Flyway migrations, validates the JPA schema, and creates delivery slots for the configured date range. Do not use the example local database password in a deployed environment. Set a unique secret and database credentials through the deployment platform's secret manager.

Run backend tests with `mvn test`.

## API overview

- `POST /api/auth/register`, `POST /api/auth/login` — customer account registration and JWT login.
- `GET /api/profile`, `PATCH /api/profile` — authenticated customer profile.
- `GET/POST /api/parcels`, `GET /api/parcels/{id}` — customer-owned parcels and tracking timeline.
- `GET /api/slots?from=YYYY-MM-DD&to=YYYY-MM-DD` — delivery slot inventory and capacity.
- `GET/POST /api/bookings`, `PUT /api/bookings/{id}`, `DELETE /api/bookings/{id}` — book, reschedule, or cancel.
- `GET/POST /api/addresses`, `PUT/DELETE /api/addresses/{id}` — saved customer addresses.
- `GET /api/notifications`, `PATCH /api/notifications/{id}/read` — in-app notification inbox.
- `/api/agent/**` — assigned delivery-agent actions, protected by the `DELIVERY_AGENT` role.
- `/api/admin/**` — agent provisioning and assignment creation, protected by the `ADMIN` role.

Send `Authorization: Bearer <accessToken>` on protected endpoints. Customer data access is scoped to the authenticated user. Booking operations lock parcel and slot rows in a transaction; PostgreSQL constraints enforce one active booking per parcel, one default address per customer, and one open agent assignment per parcel.

## Provisioning and integrations

New registrations receive the `CUSTOMER` role. To bootstrap the first administrator in a local database, register that account and promote it directly in PostgreSQL:

```sql
UPDATE app_users SET role = 'ADMIN' WHERE email = 'admin@example.com';
```

Sign in again after promotion to receive an administrator token. Use `POST /api/admin/agents` to provision an existing customer as an agent, then `POST /api/admin/assignments` to assign a parcel.

Parcel entries are recorded as `MANUAL`; no courier API lookup or live tracking is claimed. Email/OTP password recovery, Firebase push delivery, Google Maps, and courier-provider integrations require provider credentials and are not configured. Notifications are persisted in the in-app inbox; no push delivery is attempted. Logout for JWT sessions is performed by clearing the token on the client; server-side token revocation is not configured.
