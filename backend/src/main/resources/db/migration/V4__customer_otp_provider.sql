-- Distinguish real Twilio OTP challenges from synthetic OTP challenges.

ALTER TABLE customer_otp_sessions
    ADD COLUMN otp_provider VARCHAR(16) NOT NULL
    DEFAULT 'MOCK' AFTER otp_hash;

-- Invalidate unfinished legacy OTP challenges during the upgrade.

UPDATE customer_otp_sessions
SET status = 'CANCELLED'
WHERE status = 'PENDING';
