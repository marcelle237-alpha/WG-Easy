-- Existing invitations stay usable for one week after this migration.
ALTER TABLE wg_houses
    ADD COLUMN invite_code_expires_at TIMESTAMPTZ NOT NULL
        DEFAULT (CURRENT_TIMESTAMP + INTERVAL '7 days');
