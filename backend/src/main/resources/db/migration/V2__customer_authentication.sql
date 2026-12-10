
-- TruckHive multi-customer authentication.
-- Existing V1 Aadhaar tables remain unchanged.

-- 1. Customer accounts

CREATE TABLE customer_accounts (

    id VARCHAR(128) NOT NULL,

    mobile_number VARCHAR(20) NOT NULL,

    mobile_verified BOOLEAN NOT NULL DEFAULT FALSE,

    account_status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',

    verification_status VARCHAR(32) NOT NULL
        DEFAULT 'NOT_VERIFIED',

    created_at TIMESTAMP(3) NOT NULL
        DEFAULT CURRENT_TIMESTAMP(3),

    updated_at TIMESTAMP(3) NOT NULL
        DEFAULT CURRENT_TIMESTAMP(3)
        ON UPDATE CURRENT_TIMESTAMP(3),

    PRIMARY KEY (id),

    CONSTRAINT uq_customer_mobile
        UNIQUE (mobile_number)

);


-- 2. Mobile registration and login OTP sessions

CREATE TABLE customer_otp_sessions (

    id VARCHAR(36) NOT NULL,

    mobile_number VARCHAR(20) NOT NULL,

    otp_hash VARCHAR(255) NOT NULL,

    purpose VARCHAR(32) NOT NULL,

    status VARCHAR(32) NOT NULL DEFAULT 'PENDING',

    attempts INT NOT NULL DEFAULT 0,

    expires_at BIGINT NOT NULL,

    resend_after BIGINT NOT NULL,

    verified_at TIMESTAMP(3) NULL,

    created_at TIMESTAMP(3) NOT NULL
        DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (id),

    INDEX ix_customer_otp_mobile (
        mobile_number,
        created_at
    ),

    INDEX ix_customer_otp_expiry (
        expires_at
    )

);


-- 3. Customer refresh token sessions

CREATE TABLE customer_refresh_tokens (

    id VARCHAR(36) NOT NULL,

    customer_id VARCHAR(128) NOT NULL,

    token_hash CHAR(64) NOT NULL,

    expires_at BIGINT NOT NULL,

    revoked BOOLEAN NOT NULL DEFAULT FALSE,

    created_at TIMESTAMP(3) NOT NULL
        DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (id),

    CONSTRAINT uq_customer_refresh_token
        UNIQUE (token_hash),

    CONSTRAINT fk_refresh_customer
        FOREIGN KEY (customer_id)
        REFERENCES customer_accounts(id),

    INDEX ix_refresh_customer (
        customer_id,
        revoked
    )

);


-- 4. Unique Aadhaar identity linking

CREATE TABLE customer_aadhaar_links (

    id VARCHAR(36) NOT NULL,

    customer_id VARCHAR(128) NOT NULL,

    identity_reference_hash CHAR(64) NOT NULL,

    masked_aadhaar VARCHAR(32) NOT NULL,

    verification_session_id VARCHAR(36) NOT NULL,

    verification_status VARCHAR(32) NOT NULL
        DEFAULT 'DEMO_VERIFIED',

    identity_source VARCHAR(32) NOT NULL
        DEFAULT 'MOCK_AADHAAR',

    is_mock_data BOOLEAN NOT NULL DEFAULT TRUE,

    is_real_aadhaar_verified BOOLEAN NOT NULL
        DEFAULT FALSE,

    verified_at TIMESTAMP(3) NOT NULL
        DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (id),

    CONSTRAINT uq_aadhaar_customer
        UNIQUE (customer_id),

    CONSTRAINT uq_aadhaar_identity
        UNIQUE (identity_reference_hash),

    CONSTRAINT uq_aadhaar_verification_session
        UNIQUE (verification_session_id),

    CONSTRAINT fk_aadhaar_customer
        FOREIGN KEY (customer_id)
        REFERENCES customer_accounts(id),

    CONSTRAINT fk_aadhaar_link_session
        FOREIGN KEY (verification_session_id)
        REFERENCES aadhaar_verification_sessions(id)

);
