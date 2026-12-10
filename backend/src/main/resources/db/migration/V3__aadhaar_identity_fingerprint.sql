
-- TruckHive multi-customer Aadhaar verification.
-- Store a secure identity fingerprint for each new session.
-- Existing historical verification records remain unchanged.

ALTER TABLE aadhaar_verification_sessions

    ADD COLUMN identity_reference_hash CHAR(64) NULL

    AFTER masked_aadhaar_number;


-- Index for identity lookup.

CREATE INDEX ix_session_identity_reference

    ON aadhaar_verification_sessions (
        identity_reference_hash
    );


-- Index for customer-specific identity sessions.

CREATE INDEX ix_session_customer_identity

    ON aadhaar_verification_sessions (
        user_id,
        identity_reference_hash,
        verification_status
    );

