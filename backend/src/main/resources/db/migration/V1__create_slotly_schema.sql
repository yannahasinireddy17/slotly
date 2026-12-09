CREATE TABLE app_users (
    id BINARY(16) PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(254) NOT NULL UNIQUE,
    password_hash VARCHAR(100) NOT NULL,
    phone VARCHAR(40),
    role VARCHAR(24) NOT NULL,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
);

CREATE TABLE courier_partners (
    id BINARY(16) PRIMARY KEY,
    name VARCHAR(120) NOT NULL UNIQUE,
    active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE delivery_agents (
    user_id BINARY(16) PRIMARY KEY,
    vehicle_description VARCHAR(160),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT fk_delivery_agents_user
        FOREIGN KEY (user_id) REFERENCES app_users(id)
);

CREATE TABLE delivery_addresses (
    id BINARY(16) PRIMARY KEY,
    user_id BINARY(16) NOT NULL,
    label VARCHAR(60) NOT NULL,
    address_line VARCHAR(240) NOT NULL,
    city VARCHAR(100) NOT NULL,
    postal_code VARCHAR(24) NOT NULL,
    is_default BOOLEAN NOT NULL DEFAULT FALSE,
    default_user_id BINARY(16)
        GENERATED ALWAYS AS (
            CASE WHEN is_default = TRUE THEN user_id ELSE NULL END
        ) STORED,
    CONSTRAINT fk_delivery_addresses_user
        FOREIGN KEY (user_id) REFERENCES app_users(id),
    UNIQUE KEY uq_delivery_addresses_one_default_per_user (default_user_id)
);

CREATE TABLE parcels (
    id BINARY(16) PRIMARY KEY,
    owner_id BINARY(16) NOT NULL,
    courier_partner_id BINARY(16) NOT NULL,
    tracking_id VARCHAR(80) NOT NULL,
    description VARCHAR(240),
    status VARCHAR(32) NOT NULL,
    tracking_source VARCHAR(24) NOT NULL,
    pickup_location VARCHAR(240),
    current_location VARCHAR(240),
    expected_delivery TIMESTAMP(6),
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    UNIQUE KEY uq_parcels_owner_tracking (owner_id, tracking_id),
    CONSTRAINT fk_parcels_owner
        FOREIGN KEY (owner_id) REFERENCES app_users(id),
    CONSTRAINT fk_parcels_courier
        FOREIGN KEY (courier_partner_id) REFERENCES courier_partners(id)
);

CREATE TABLE tracking_events (
    id BINARY(16) PRIMARY KEY,
    parcel_id BINARY(16) NOT NULL,
    status VARCHAR(32) NOT NULL,
    detail VARCHAR(240) NOT NULL,
    location VARCHAR(240),
    occurred_at TIMESTAMP(6) NOT NULL,
    CONSTRAINT fk_tracking_events_parcel
        FOREIGN KEY (parcel_id) REFERENCES parcels(id)
);

CREATE INDEX idx_tracking_events_parcel_time
    ON tracking_events (parcel_id, occurred_at DESC);

CREATE TABLE delivery_slots (
    id BINARY(16) PRIMARY KEY,
    delivery_date DATE NOT NULL,
    start_time TIME(6) NOT NULL,
    end_time TIME(6) NOT NULL,
    capacity INTEGER NOT NULL CHECK (capacity > 0),
    booked_count INTEGER NOT NULL DEFAULT 0 CHECK (booked_count >= 0),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    UNIQUE KEY uq_delivery_slots_date_time
        (delivery_date, start_time, end_time),
    CHECK (end_time > start_time),
    CHECK (booked_count <= capacity)
);

CREATE TABLE slot_bookings (
    id BINARY(16) PRIMARY KEY,
    parcel_id BINARY(16) NOT NULL,
    customer_id BINARY(16) NOT NULL,
    slot_id BINARY(16) NOT NULL,
    status VARCHAR(24) NOT NULL,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    active_parcel_id BINARY(16)
        GENERATED ALWAYS AS (
            CASE WHEN status = 'ACTIVE' THEN parcel_id ELSE NULL END
        ) STORED,
    CONSTRAINT fk_slot_bookings_parcel
        FOREIGN KEY (parcel_id) REFERENCES parcels(id),
    CONSTRAINT fk_slot_bookings_customer
        FOREIGN KEY (customer_id) REFERENCES app_users(id),
    CONSTRAINT fk_slot_bookings_slot
        FOREIGN KEY (slot_id) REFERENCES delivery_slots(id),
    UNIQUE KEY uq_slot_bookings_one_active_per_parcel (active_parcel_id)
);

CREATE INDEX idx_slot_bookings_customer
    ON slot_bookings (customer_id, created_at DESC);

CREATE TABLE notifications (
    id BINARY(16) PRIMARY KEY,
    user_id BINARY(16) NOT NULL,
    kind VARCHAR(32) NOT NULL,
    title VARCHAR(160) NOT NULL,
    message VARCHAR(500) NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_notifications_user
        FOREIGN KEY (user_id) REFERENCES app_users(id)
);

CREATE INDEX idx_notifications_user_created
    ON notifications (user_id, created_at DESC);

CREATE TABLE delivery_assignments (
    id BINARY(16) PRIMARY KEY,
    parcel_id BINARY(16) NOT NULL,
    agent_user_id BINARY(16) NOT NULL,
    booking_id BINARY(16),
    status VARCHAR(24) NOT NULL,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    open_parcel_id BINARY(16)
        GENERATED ALWAYS AS (
            CASE
                WHEN status IN ('ASSIGNED', 'ACCEPTED') THEN parcel_id
                ELSE NULL
            END
        ) STORED,
    CONSTRAINT fk_delivery_assignments_parcel
        FOREIGN KEY (parcel_id) REFERENCES parcels(id),
    CONSTRAINT fk_delivery_assignments_agent
        FOREIGN KEY (agent_user_id) REFERENCES delivery_agents(user_id),
    CONSTRAINT fk_delivery_assignments_booking
        FOREIGN KEY (booking_id) REFERENCES slot_bookings(id),
    UNIQUE KEY uq_delivery_assignments_one_open_per_parcel (open_parcel_id)
);

CREATE INDEX idx_delivery_assignments_agent
    ON delivery_assignments (agent_user_id, status);