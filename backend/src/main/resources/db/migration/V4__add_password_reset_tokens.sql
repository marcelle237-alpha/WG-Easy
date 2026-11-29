CREATE TABLE password_reset_tokens (
    id BIGSERIAL PRIMARY KEY,
    resident_id BIGINT NOT NULL REFERENCES residents(id) ON DELETE CASCADE,
    token_hash VARCHAR(64) NOT NULL UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMPTZ NOT NULL,
    used_at TIMESTAMPTZ
);

CREATE INDEX idx_password_reset_tokens_resident_id
    ON password_reset_tokens(resident_id);

CREATE INDEX idx_password_reset_tokens_resident_created_at
    ON password_reset_tokens(resident_id, created_at);
