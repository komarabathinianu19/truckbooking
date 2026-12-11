
package com.truckhive.backend;

import java.util.*;
import java.security.SecureRandom;
import java.security.MessageDigest;
import java.nio.charset.StandardCharsets;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CustomerAuthService {

    private final JdbcTemplate db;
    private final CustomerJwtService jwtService;
    private final OtpService otpService;

    private final SecureRandom random =
        new SecureRandom();

    private final BCryptPasswordEncoder otpEncoder =
        new BCryptPasswordEncoder(10);

    private final long otpExpirySeconds;
    private final long otpResendSeconds;
    private final int otpMaxAttempts;
    private final long refreshExpirySeconds;
    private final boolean mockOtpEnabled;

    public CustomerAuthService(

        JdbcTemplate db,

        CustomerJwtService jwtService,

        OtpService otpService,

        @Value("${customer.auth.otp-expiry-seconds}")
        long otpExpirySeconds,

        @Value("${customer.auth.otp-resend-seconds}")
        long otpResendSeconds,

        @Value("${customer.auth.otp-max-attempts}")
        int otpMaxAttempts,

        @Value("${customer.auth.refresh-token-expiry-seconds}")
        long refreshExpirySeconds,

        @Value("${customer.auth.mock-otp-enabled}")
        boolean mockOtpEnabled

    ) {

        this.db = db;
        this.jwtService = jwtService;
        this.otpService = otpService;

        this.otpExpirySeconds = otpExpirySeconds;
        this.otpResendSeconds = otpResendSeconds;
        this.otpMaxAttempts = otpMaxAttempts;
        this.refreshExpirySeconds = refreshExpirySeconds;
        this.mockOtpEnabled = mockOtpEnabled;
    }

    private record OtpSession(

        String id,
        String mobile,
        String otpHash,
        String provider,
        String status,
        int attempts,
        long expiresAt

    ) {}

    private record Customer(

        String id,
        String mobile,
        boolean mobileVerified,
        String accountStatus,
        String verificationStatus

    ) {}

    // Normalize Indian mobile numbers.

    private String normalizeMobile(String mobile) {

        if (mobile == null) {
            throw new ApiError(
                "INVALID_MOBILE",
                "Mobile number is required."
            );
        }

        String number = mobile.trim()
            .replaceAll("[\\s-]", "");

        if (number.matches("[6-9][0-9]{9}")) {
            number = "+91" + number;
        } else if (number.matches("91[6-9][0-9]{9}")) {
            number = "+" + number;
        }

        if (!number.matches("\\+91[6-9][0-9]{9}")) {

            throw new ApiError(
                "INVALID_MOBILE",
                "Enter a valid Indian mobile number."
            );
        }

        return number;
    }

    // Development-only mock OTP safeguard.

    private void requireMockMode() {

        if (!mockOtpEnabled) {

            throw new ApiError(
                "SERVICE_FAILURE",
                "Mobile OTP provider is not configured."
            );
        }
    }

    // Generate an OTP request for registration or login.

    @Transactional
    public synchronized Map<String, Object> sendOtp(
        String mobile, String clientIp
    ) {

        String number = normalizeMobile(mobile);

        String provider = mockOtpEnabled ? "MOCK" : "TWILIO";

        long now = System.currentTimeMillis();

        Integer recent = db.queryForObject(

            """
            SELECT COUNT(*)
            FROM customer_otp_sessions
            WHERE mobile_number = ?
            AND created_at > NOW() - INTERVAL 1 HOUR
            """,

            Integer.class,
            number
        );

        if (recent != null && recent >= 10) {

            throw new ApiError(
                "RATE_LIMITED",
                "Too many OTP requests. Try again later."
            );
        }

        var cooldowns = db.queryForList(

            """
            SELECT resend_after
            FROM customer_otp_sessions
            WHERE mobile_number = ?
            ORDER BY created_at DESC
            LIMIT 1
            """,

            Long.class,
            number
        );

        if (!cooldowns.isEmpty() &&
            cooldowns.getFirst() > now) {

            throw new ApiError(
                "RESEND_COOLDOWN",
                "Wait before requesting another OTP."
            );
        }

        db.update(

            """
            UPDATE customer_otp_sessions
            SET status = 'CANCELLED'
            WHERE mobile_number = ?
            AND status = 'PENDING'
            """,

            number
        );

        // Synthetic OTP only.
        // No real SMS is sent.

        if (!mockOtpEnabled) {
            otpService.send(number, clientIp);
        }

        String otpHash = mockOtpEnabled
            ? otpEncoder.encode("123456")
            : otpEncoder.encode(UUID.randomUUID().toString());

        String challengeId =
            UUID.randomUUID().toString();

        long expiresAt =
            now + otpExpirySeconds * 1000;

        long resendAfter =
            now + otpResendSeconds * 1000;

        db.update(

            """
            INSERT INTO customer_otp_sessions
            (
                id,
                mobile_number,
                otp_hash,
                otp_provider,
                purpose,
                status,
                attempts,
                expires_at,
                resend_after
            )
            VALUES (?, ?, ?, ?, 'LOGIN_REGISTER',
                    'PENDING', 0, ?, ?)
            """,

            challengeId,
            number,
            otpHash,
            provider,
            expiresAt,
            resendAfter
        );

        return Map.of(

            "challengeId", challengeId,

            "maskedMobile",
            "+91XXXXXX" +
                number.substring(number.length() - 4),

            "expiresIn", otpExpirySeconds,

            "resendAfter", otpResendSeconds,

            "expiresAt", expiresAt,

            "resendAfterAt", resendAfter,

            "demoMode", mockOtpEnabled,

            "smsSent", !mockOtpEnabled
        );
    }

    // Verify mobile OTP and create or retrieve customer.

    @Transactional(noRollbackFor = ApiError.class)
    public synchronized Map<String, Object> verifyOtp(

        String challengeId,
        String otp

    ) {

        if (challengeId == null ||
            challengeId.isBlank()) {

            throw new ApiError(
                "CHALLENGE_NOT_FOUND",
                "OTP challenge is required."
            );
        }

        if (otp == null ||
            !otp.matches("[0-9]{6}")) {

            throw new ApiError(
                "INVALID_OTP",
                "Enter the six-digit OTP."
            );
        }

        var sessions = db.query(

            """
            SELECT id,
                   mobile_number,
                   otp_hash,
                   otp_provider,
                   status,
                   attempts,
                   expires_at
            FROM customer_otp_sessions
            WHERE id = ?
            FOR UPDATE
            """,

            (rs, index) -> new OtpSession(

                rs.getString("id"),
                rs.getString("mobile_number"),
                rs.getString("otp_hash"),
                rs.getString("otp_provider"),
                rs.getString("status"),
                rs.getInt("attempts"),
                rs.getLong("expires_at")

            ),

            challengeId
        );

        if (sessions.isEmpty()) {

            throw new ApiError(
                "CHALLENGE_NOT_FOUND",
                "OTP session was not found."
            );
        }

        OtpSession session = sessions.getFirst();

        String expectedProvider =
            mockOtpEnabled ? "MOCK" : "TWILIO";

        if (!expectedProvider.equals(session.provider())) {
            throw new ApiError(
                "CHALLENGE_INVALID",
                "OTP provider has changed. Request a new OTP."
            );
        }

        if (!"PENDING".equals(session.status())) {

            throw new ApiError(
                "CHALLENGE_INVALID",
                "OTP session is no longer active."
            );
        }

        if (session.expiresAt() <=
            System.currentTimeMillis()) {

            db.update(

                """
                UPDATE customer_otp_sessions
                SET status = 'EXPIRED'
                WHERE id = ?
                """,

                challengeId
            );

            throw new ApiError(
                "OTP_EXPIRED",
                "OTP has expired."
            );
        }

        if (session.attempts() >= otpMaxAttempts) {

            throw new ApiError(
                "MAX_ATTEMPTS",
                "Maximum OTP attempts reached."
            );
        }

        int attempts = session.attempts() + 1;

        db.update(

            """
            UPDATE customer_otp_sessions
            SET attempts = ?
            WHERE id = ?
            """,

            attempts,
            challengeId
        );

        boolean verified;

        if ("TWILIO".equals(session.provider())) {
            try {
                var result = otpService.verify(
                    session.mobile(),
                    otp
                );

                verified = Boolean.TRUE.equals(
                    result.get("verified")
                );
            } catch (ApiError error) {
                if ("INVALID_OTP".equals(error.code)) {
                    verified = false;
                } else {
                    if ("OTP_EXPIRED".equals(error.code)) {
                        db.update(
                            "UPDATE customer_otp_sessions SET status = ? WHERE id = ?",
                            "EXPIRED", challengeId
                        );
                    } else if ("MAX_ATTEMPTS".equals(error.code)) {
                        db.update(
                            "UPDATE customer_otp_sessions SET status = ? WHERE id = ?",
                            "LOCKED", challengeId
                        );
                    }

                    throw error;
                }
            }
        } else {
            verified = mockOtpEnabled &&
                otpEncoder.matches(otp, session.otpHash());
        }

        if (!verified) {

            if (attempts >= otpMaxAttempts) {

                db.update(

                    """
                    UPDATE customer_otp_sessions
                    SET status = 'LOCKED'
                    WHERE id = ?
                    """,

                    challengeId
                );
            }

            throw new ApiError(
                "INVALID_OTP",
                "Incorrect OTP."
            );
        }

        // Create a new customer only when the mobile
        // number is not already registered.

        String newId =
            "CUS_" + UUID.randomUUID();

        db.update(

            """
            INSERT INTO customer_accounts
            (
                id,
                mobile_number,
                mobile_verified,
                account_status,
                verification_status
            )
            VALUES (?, ?, TRUE, 'ACTIVE', 'NOT_VERIFIED')
            ON DUPLICATE KEY UPDATE
                mobile_number = customer_accounts.mobile_number
            """,

            newId,
            session.mobile()
        );

        Customer customer =
            findByMobile(session.mobile());

        requireActiveCustomer(customer);

        db.update(

            """
            UPDATE customer_accounts
            SET mobile_verified = TRUE
            WHERE id = ?
            """,

            customer.id()
        );

        db.update(

            """
            UPDATE customer_otp_sessions
            SET status = 'VERIFIED',
                verified_at = CURRENT_TIMESTAMP(3)
            WHERE id = ?
            """,

            challengeId
        );

        return issueTokens(
            findById(customer.id())
        );
    }

    // Retrieve customer account by mobile number.

    private Customer findByMobile(String mobile) {

        var customers = db.query(

            """
            SELECT *
            FROM customer_accounts
            WHERE mobile_number = ?
            """,

            (rs, index) -> new Customer(

                rs.getString("id"),
                rs.getString("mobile_number"),
                rs.getBoolean("mobile_verified"),
                rs.getString("account_status"),
                rs.getString("verification_status")

            ),

            mobile
        );

        if (customers.isEmpty()) {

            throw new ApiError(
                "CUSTOMER_NOT_FOUND",
                "Customer account was not found."
            );
        }

        return customers.getFirst();
    }

    // Retrieve customer account by authenticated ID.

    private Customer findById(String customerId) {

        var customers = db.query(

            """
            SELECT *
            FROM customer_accounts
            WHERE id = ?
            """,

            (rs, index) -> new Customer(

                rs.getString("id"),
                rs.getString("mobile_number"),
                rs.getBoolean("mobile_verified"),
                rs.getString("account_status"),
                rs.getString("verification_status")

            ),

            customerId
        );

        if (customers.isEmpty()) {

            throw new ApiError(
                "CUSTOMER_NOT_FOUND",
                "Customer account was not found."
            );
        }

        return customers.getFirst();
    }

    private void requireActiveCustomer(
        Customer customer
    ) {

        if (!"ACTIVE".equals(
            customer.accountStatus()
        )) {

            throw new ApiError(
                "ACCESS_DENIED",
                "Customer account is inactive."
            );
        }
    }

    // Used by Spring Security for authenticated requests.

    public boolean isActiveCustomer(String customerId) {

        Integer count = db.queryForObject(

            """
            SELECT COUNT(*)
            FROM customer_accounts
            WHERE id = ?
            AND account_status = 'ACTIVE'
            AND mobile_verified = TRUE
            """,

            Integer.class,
            customerId
        );

        return count != null && count == 1;
    }

    // Generate a cryptographically random refresh token.

    private String newRefreshToken() {

        byte[] bytes = new byte[48];

        random.nextBytes(bytes);

        return Base64.getUrlEncoder()
            .withoutPadding()
            .encodeToString(bytes);
    }

    // Store only the refresh token hash.

    private String hashToken(String token) {

        try {

            MessageDigest digest =
                MessageDigest.getInstance("SHA-256");

            return HexFormat.of().formatHex(

                digest.digest(
                    token.getBytes(
                        StandardCharsets.UTF_8
                    )
                )
            );

        } catch (Exception e) {

            throw new IllegalStateException(
                "Token hashing failed."
            );
        }
    }

    // Issue access and refresh tokens.

    private Map<String, Object> issueTokens(
        Customer customer
    ) {

        requireActiveCustomer(customer);

        String accessToken =
            jwtService.generateAccessToken(
                customer.id()
            );

        String refreshToken = newRefreshToken();

        long expiresAt =
            System.currentTimeMillis()
                + refreshExpirySeconds * 1000;

        db.update(

            """
            INSERT INTO customer_refresh_tokens
            (
                id,
                customer_id,
                token_hash,
                expires_at,
                revoked
            )
            VALUES (?, ?, ?, ?, FALSE)
            """,

            UUID.randomUUID().toString(),

            customer.id(),

            hashToken(refreshToken),

            expiresAt
        );

        return Map.of(

            "accessToken", accessToken,

            "refreshToken", refreshToken,

            "tokenType", "Bearer",

            "expiresIn",
            jwtService.getAccessTokenExpirySeconds(),

            "customer",
            customerView(customer)
        );
    }

    // Rotate refresh token and renew access token.

    @Transactional
    public synchronized Map<String, Object> refresh(
        String refreshToken
    ) {

        if (refreshToken == null ||
            refreshToken.isBlank() ||
            refreshToken.length() > 256) {

            throw new ApiError(
                "UNAUTHORIZED",
                "Invalid refresh token."
            );
        }

        String hash = hashToken(refreshToken);

        var ids = db.queryForList(

            """
            SELECT customer_id
            FROM customer_refresh_tokens
            WHERE token_hash = ?
            AND revoked = FALSE
            AND expires_at > ?
            FOR UPDATE
            """,

            String.class,

            hash,

            System.currentTimeMillis()
        );

        if (ids.isEmpty()) {

            throw new ApiError(
                "UNAUTHORIZED",
                "Refresh token is invalid or expired."
            );
        }

        Customer customer =
            findById(ids.getFirst());

        requireActiveCustomer(customer);

        if (!customer.mobileVerified()) {

            throw new ApiError(
                "UNAUTHORIZED",
                "Mobile verification is required."
            );
        }

        db.update(

            """
            UPDATE customer_refresh_tokens
            SET revoked = TRUE
            WHERE token_hash = ?
            """,

            hash
        );

        return issueTokens(customer);
    }

    // Logout and revoke refresh token.

    @Transactional
    public Map<String, Object> logout(

        String customerId,

        String refreshToken

    ) {

        if (refreshToken != null &&
            !refreshToken.isBlank() &&
            refreshToken.length() <= 256) {

            db.update(

                """
                UPDATE customer_refresh_tokens
                SET revoked = TRUE
                WHERE customer_id = ?
                AND token_hash = ?
                """,

                customerId,

                hashToken(refreshToken)
            );
        }

        return Map.of("loggedOut", true);
    }

    // Return common customer profile information.

    public Map<String, Object> getCustomer(
        String customerId
    ) {

        Customer customer =
            findById(customerId);

        requireActiveCustomer(customer);

        return customerView(customer);
    }

    private Map<String, Object> customerView(
        Customer customer
    ) {

        return Map.of(

            "id", customer.id(),

            "mobileNumber", customer.mobile(),

            "mobileVerified",
            customer.mobileVerified(),

            "accountStatus",
            customer.accountStatus(),

            "profileVerificationStatus",
            customer.verificationStatus(),

            "role", "CUSTOMER",

            "demoMode", mockOtpEnabled
        );
    }
}
