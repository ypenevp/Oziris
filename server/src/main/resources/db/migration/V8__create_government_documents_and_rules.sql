CREATE TABLE government_documents (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    source_url VARCHAR(2048) NOT NULL,
    category VARCHAR(32) NOT NULL CHECK (category IN ('SOCIAL_ASSISTANCE','ADMINISTRATIVE')),
    title VARCHAR(500) NOT NULL,
    content_type VARCHAR(150) NOT NULL,
    original_content BYTEA NOT NULL,
    extracted_text TEXT NOT NULL,
    content_hash VARCHAR(64) NOT NULL,
    version INTEGER NOT NULL CHECK (version > 0),
    status VARCHAR(20) NOT NULL CHECK (status IN ('NEW','PROCESSED','FAILED')),
    active BOOLEAN NOT NULL DEFAULT FALSE,
    fetched_at TIMESTAMPTZ NOT NULL,
    last_checked_at TIMESTAMPTZ NOT NULL,
    error TEXT,
    UNIQUE (source_url, version)
);
CREATE UNIQUE INDEX uq_government_document_active ON government_documents(source_url) WHERE active;

CREATE TABLE citizen_rules (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    document_id BIGINT NOT NULL REFERENCES government_documents(id),
    type VARCHAR(16) NOT NULL CHECK (type IN ('RIGHT','OBLIGATION')),
    title VARCHAR(300) NOT NULL,
    definition JSONB NOT NULL,
    status VARCHAR(16) NOT NULL CHECK (status IN ('PENDING','APPROVED','REJECTED')),
    created_at TIMESTAMPTZ NOT NULL,
    validated_by BIGINT REFERENCES users(id) ON DELETE SET NULL,
    validated_at TIMESTAMPTZ,
    auto_validated BOOLEAN NOT NULL DEFAULT FALSE,
    rejection_reason TEXT
);
CREATE INDEX idx_citizen_rules_document ON citizen_rules(document_id);
CREATE INDEX idx_citizen_rules_status ON citizen_rules(status);
