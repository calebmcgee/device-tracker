CREATE EXTENSION IF NOT EXISTS citext;

CREATE TABLE users (
    id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'guest' CHECK (role IN ('admin', 'guest'))
);

CREATE TABLE students (
    id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    student_number TEXT UNIQUE,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    grade INTEGER NOT NULL CHECK (grade IN (9, 10, 11, 12)),
    is_active BOOLEAN NOT NULL DEFAULT true
);

CREATE TABLE carts (
    id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    cart_number INTEGER NOT NULL UNIQUE,
    room_number TEXT,
    max_capacity INTEGER NOT NULL DEFAULT 30
);

CREATE TABLE devices (
    id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    asset_tag TEXT NOT NULL UNIQUE,
    serial CITEXT NOT NULL UNIQUE,
    item_type TEXT,
    brand TEXT,
    model TEXT,
    description TEXT,
    purchase_date DATE,
    is_enrolled BOOLEAN NOT NULL DEFAULT false,
    status TEXT NOT NULL DEFAULT 'working' CHECK (status IN ('working', 'broken', 'missing', 'retired')),
    cart_id INTEGER REFERENCES carts(id),
    slot_number INTEGER
);

CREATE TABLE loans (
    id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    device_id INTEGER NOT NULL REFERENCES devices(id),
    student_id INTEGER NOT NULL REFERENCES students(id),
    loaned_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    returned_at TIMESTAMPTZ
);

CREATE UNIQUE INDEX one_open_loan_per_device ON loans (device_id) WHERE returned_at IS NULL;

CREATE TABLE status_history (
    id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    device_id INTEGER NOT NULL REFERENCES devices(id),
    changed_by INTEGER NOT NULL REFERENCES users(id),
    old_status TEXT,
    new_status TEXT NOT NULL,
    changed_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE repairs (
    id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    device_id INTEGER NOT NULL REFERENCES devices(id),
    reported_by INTEGER NOT NULL REFERENCES users(id),
    damage_note TEXT NOT NULL,
    category TEXT CHECK (category IN ('screen', 'keyboard', 'battery', 'charging', 'case', 'software', 'other')),
    priority TEXT CHECK (priority IN ('low', 'medium', 'high')),
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'done')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMPTZ
);

CREATE TABLE session (
    sid VARCHAR PRIMARY KEY,
    sess JSON NOT NULL,
    expire TIMESTAMP(6) NOT NULL
);

CREATE INDEX session_expire_idx ON session (expire);
