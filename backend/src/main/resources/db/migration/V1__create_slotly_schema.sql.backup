CREATE TABLE app_users (
    id UUID PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(254) NOT NULL UNIQUE,
    password_hash VARCHAR(100) NOT NULL,
    phone VARCHAR(40),
    role VARCHAR(24) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE courier_partners (
    id UUID PRIMARY KEY,
    name VARCHAR(120) NOT NULL UNIQUE,
    active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE delivery_agents (
    user_id UUID PRIMARY KEY REFERENCES app_users(id),
    vehicle_description VARCHAR(160),
    active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE delivery_addresses (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES app_users(id),
    label VARCHAR(60) NOT NULL,
    address_line VARCHAR(240) NOT NULL,
    city VARCHAR(100) NOT NULL,
    postal_code VARCHAR(24) NOT NULL,
    is_default BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE UNIQUE INDEX uq_delivery_addresses_one_default_per_user
    ON delivery_addresses (user_id)
    WHERE is_default = TRUE;

CREATE TABLE parcels (
    id UUID PRIMARY KEY,
    owner_id UUID NOT NULL REFERENCES app_users(id),
    courier_partner_id UUID NOT NULL REFERENCES courier_partners(id),
    tracking_id VARCHAR(80) NOT NULL,
    description VARCHAR(240),
    status VARCHAR(32) NOT NULL,
    tracking_source VARCHAR(24) NOT NULL,
    pickup_location VARCHAR(240),
    current_location VARCHAR(240),
    expected_delivery TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (owner_id, tracking_id)
);

CREATE TABLE tracking_events (
    id UUID PRIMARY KEY,
    parcel_id UUID NOT NULL REFERENCES parcels(id),
    status VARCHAR(32) NOT NULL,
    detail VARCHAR(240) NOT NULL,
    location VARCHAR(240),
    occurred_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX idx_tracking_events_parcel_time
    ON tracking_events (parcel_id, occurred_at DESC);

CREATE TABLE delivery_slots (
    id UUID PRIMARY KEY,
    delivery_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    capacity INTEGER NOT NULL CHECK (capacity > 0),
    booked_count INTEGER NOT NULL DEFAULT 0 CHECK (booked_count >= 0),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    UNIQUE (delivery_date, start_time, end_time),
    CHECK (end_time > start_time),
    CHECK (booked_count <= capacity)
);

CREATE TABLE slot_bookings (
    id UUID PRIMARY KEY,
    parcel_id UUID NOT NULL REFERENCES parcels(id),
    customer_id UUID NOT NULL REFERENCES app_users(id),
    slot_id UUID NOT NULL REFERENCES delivery_slots(id),
    status VARCHAR(24) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX uq_slot_bookings_one_active_per_parcel
    ON slot_bookings (parcel_id)
    WHERE status = 'ACTIVE';

CREATE INDEX idx_slot_bookings_customer
    ON slot_bookings (customer_id, created_at DESC);

CREATE TABLE notifications (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES app_users(id),
    kind VARCHAR(32) NOT NULL,
    title VARCHAR(160) NOT NULL,
    message VARCHAR(500) NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_notifications_user_created
    ON notifications (user_id, created_at DESC);

CREATE TABLE delivery_assignments (
    id UUID PRIMARY KEY,
    parcel_id UUID NOT NULL REFERENCES parcels(id),
    agent_user_id UUID NOT NULL REFERENCES delivery_agents(user_id),
    booking_id UUID REFERENCES slot_bookings(id),
    status VARCHAR(24) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_delivery_assignments_agent
    ON delivery_assignments (agent_user_id, status);

CREATE UNIQUE INDEX uq_delivery_assignments_one_open_per_parcel
    ON delivery_assignments (parcel_id)
    WHERE status IN ('ASSIGNED', 'ACCEPTED');
