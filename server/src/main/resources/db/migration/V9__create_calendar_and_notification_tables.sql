CREATE TABLE completed_calendar_events (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    event_key VARCHAR(64) NOT NULL,
    completed_at TIMESTAMPTZ NOT NULL,
    UNIQUE (user_id, event_key)
);

CREATE TABLE notification_settings (
    user_id BIGINT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    enabled BOOLEAN NOT NULL DEFAULT FALSE,
    days_before INTEGER NOT NULL DEFAULT 7 CHECK (days_before BETWEEN 1 AND 90)
);

CREATE TABLE sent_reminders (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    event_key VARCHAR(64) NOT NULL,
    sent_at TIMESTAMPTZ NOT NULL,
    UNIQUE (user_id, event_key)
);
