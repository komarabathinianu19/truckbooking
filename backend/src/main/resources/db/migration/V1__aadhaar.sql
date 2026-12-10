CREATE TABLE aadhaar_consents (
 user_id VARCHAR(128) PRIMARY KEY, consent_version VARCHAR(32) NOT NULL,
 consent_timestamp TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
);
CREATE TABLE aadhaar_verification_sessions (
 id VARCHAR(36) PRIMARY KEY, user_id VARCHAR(128) NOT NULL,
 provider_transaction_id VARCHAR(255) NOT NULL, masked_aadhaar_number VARCHAR(32) NOT NULL,
 masked_mobile_number VARCHAR(32) NOT NULL, verification_status VARCHAR(32) NOT NULL,
 expires_at BIGINT NOT NULL, resend_after BIGINT NOT NULL, attempts INT NOT NULL DEFAULT 0,
 created_at TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP(3),
 INDEX ix_session_user(user_id,created_at)
);
CREATE TABLE aadhaar_verified_profiles (
 session_id VARCHAR(36) PRIMARY KEY, user_id VARCHAR(128) NOT NULL,
 profile_json JSON NOT NULL, verification_status VARCHAR(32) NOT NULL,
 is_mock_data BOOLEAN NOT NULL DEFAULT TRUE, is_real_aadhaar_verified BOOLEAN NOT NULL DEFAULT FALSE,
 updated_at TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
 FOREIGN KEY(session_id) REFERENCES aadhaar_verification_sessions(id),
 INDEX ix_profile_user(user_id,updated_at)
);
CREATE TABLE aadhaar_verification_audit (
 id BIGINT AUTO_INCREMENT PRIMARY KEY, user_id VARCHAR(128) NOT NULL,
 session_id VARCHAR(36), event_type VARCHAR(40) NOT NULL,
 created_at TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP(3), INDEX ix_audit_user(user_id,created_at)
);
