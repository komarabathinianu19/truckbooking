
package com.truckhive.backend;

import java.util.*;

import com.fasterxml.jackson.databind.*;
import com.fasterxml.jackson.core.JsonProcessingException;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class VerificationService {

    private final JdbcTemplate db;

    private final AadhaarProvider provider;

    private final ObjectMapper mapper;

    private final AadhaarIdentityService identityService;

    private static final long OTP_EXPIRY_MS = 300000;

    private static final long RESEND_COOLDOWN_MS = 30000;

    private static final int MAX_OTP_ATTEMPTS = 5;

    private static final int MAX_SEND_REQUESTS = 3;

    // Supported synthetic Aadhaar fixtures only.

    private static final Set<String> DEMO_IDENTITIES =
        Set.of(
            "234567890125",
            "345678901239",
            "456789012342",
            "567890123459",
            "678901234561",
            "789012345675",
            "890123456785",
            "901234567893",
            "298765432102",
            "387654321096"
        );

    VerificationService(

        JdbcTemplate db,

        AadhaarProvider provider,

        ObjectMapper mapper,

        AadhaarIdentityService identityService

    ) {

        this.db = db;

        this.provider = provider;

        this.mapper = mapper;

        this.identityService = identityService;
    }

    // Customer-specific Aadhaar verification session.

    record Session(

        String id,

        String txn,

        String masked,

        String mobile,

        String identityHash,

        String state,

        long expiry,

        long resend,

        int attempts

    ) {}

    // Retrieve a session belonging to the authenticated
    // customer only.

    private Session session(

        String user,

        String id

    ) {

        if (id == null || id.isBlank()) {

            throw new ApiError(
                "CHALLENGE_NOT_FOUND",
                "Verification session is required."
            );
        }

        var sessions = db.query(

            """
            SELECT *
            FROM aadhaar_verification_sessions
            WHERE user_id = ?
            AND id = ?
            """,

            (rs, index) -> new Session(

                rs.getString("id"),

                rs.getString(
                    "provider_transaction_id"
                ),

                rs.getString(
                    "masked_aadhaar_number"
                ),

                rs.getString(
                    "masked_mobile_number"
                ),

                rs.getString(
                    "identity_reference_hash"
                ),

                rs.getString(
                    "verification_status"
                ),

                rs.getLong("expires_at"),

                rs.getLong("resend_after"),

                rs.getInt("attempts")

            ),

            user,

            id
        );

        if (sessions.isEmpty()) {

            throw new ApiError(
                "CHALLENGE_NOT_FOUND",
                "No active verification session."
            );
        }

        return sessions.getFirst();
    }

    // Serialize verification changes for each customer
    // using a database row lock.

    private void lockCustomer(String user) {

        var customers = db.queryForList(

            """
            SELECT id
            FROM customer_accounts
            WHERE id = ?
            AND account_status = 'ACTIVE'
            AND mobile_verified = TRUE
            FOR UPDATE
            """,

            String.class,

            user
        );

        if (customers.isEmpty()) {

            throw new ApiError(
                "ACCESS_DENIED",
                "An active customer account is required."
            );
        }
    }

    // Ensure the session was created using
    // the new multi-customer verification flow.

    private void requireFingerprint(Session session) {

        if (

            session.identityHash() == null ||

            !session.identityHash().matches(
                "[a-f0-9]{64}"
            )

        ) {

            throw new ApiError(
                "CHALLENGE_INVALID",
                "Please start a new verification session."
            );
        }
    }

    // Store audit events without recording OTPs
    // or complete Aadhaar numbers.

    private void audit(

        String user,

        String id,

        String event

    ) {

        db.update(

            """
            INSERT INTO aadhaar_verification_audit
            (
                user_id,
                session_id,
                event_type
            )
            VALUES (?, ?, ?)
            """,

            user,

            id,

            event
        );
    }

    // Check whether consent has been accepted.

    private void requireConsent(String user) {

        Integer count = db.queryForObject(

            """
            SELECT COUNT(*)
            FROM aadhaar_consents
            WHERE user_id = ?
            """,

            Integer.class,

            user
        );

        if (count == null || count == 0) {

            throw new ApiError(
                "CONSENT_REQUIRED",
                "Consent is required."
            );
        }
    }

    // Check whether the customer already has
    // a confirmed identity.

    private void requireNotVerified(String user) {

        if (identityService.isAlreadyVerified(user)) {

            throw new ApiError(
                "ALREADY_VERIFIED",
                "Your identity is already verified."
            );
        }
    }

    // Validate the OTP verification session.

    private void requireActive(Session session) {

        requireFingerprint(session);

        if (!"OTP_SENT".equals(session.state())) {

            throw new ApiError(
                "CHALLENGE_INVALID",
                "OTP session is not active."
            );
        }

        if (
            session.expiry() <=
            System.currentTimeMillis()
        ) {

            throw new ApiError(
                "OTP_EXPIRED",
                "OTP has expired."
            );
        }

        if (
            session.attempts() >= MAX_OTP_ATTEMPTS
        ) {

            throw new ApiError(
                "MAX_ATTEMPTS",
                "Maximum OTP attempts reached."
            );
        }
    }

    // Return challenge information to Web or Mobile.

    private Map<String, Object> challenge(
        Session session
    ) {

        long now = System.currentTimeMillis();

        return Map.of(

            "challengeId", session.id(),

            "maskedMobile", session.mobile(),

            "expiresIn",

            Math.max(
                0,
                (session.expiry() - now + 999) / 1000
            ),

            "resendAfter",

            Math.max(
                0,
                (session.resend() - now + 999) / 1000
            ),

            "expiresAt", session.expiry(),

            "resendAfterAt", session.resend(),

            "status",

            "OTP_SENT".equals(session.state())

                ? "ACTIVE"

                : session.state()
        );
    }

    // 1. Save customer consent.

    @Transactional
    public Map<String, Object> consent(

        String user,

        boolean accepted

    ) {

        lockCustomer(user);

        requireNotVerified(user);

        if (!accepted) {

            throw new ApiError(
                "CONSENT_REQUIRED",
                "Consent is required."
            );
        }

        db.update(

            """
            INSERT INTO aadhaar_consents
            (
                user_id,
                consent_version
            )
            VALUES (?, 'v1')

            ON DUPLICATE KEY UPDATE
                consent_timestamp = CURRENT_TIMESTAMP(3)
            """,

            user
        );

        audit(
            user,
            null,
            "CONSENT_ACCEPTED"
        );

        return Map.of(
            "consentAccepted", true
        );
    }

    // 2. Validate synthetic Aadhaar numbers.

    String validate(String number) {

        if (

            number == null ||

            !number.matches("[2-9][0-9]{11}")

        ) {

            throw new ApiError(
                "INVALID_AADHAAR",
                "Enter a valid 12-digit synthetic Aadhaar number."
            );
        }

        if (!DEMO_IDENTITIES.contains(number)) {

            throw new ApiError(
                "UNKNOWN_IDENTITY",
                "Unknown synthetic test identity."
            );
        }

        return number;
    }

    // Customer-specific identity validation.

    public Map<String, Object> validateForCustomer(

        String user,

        String number

    ) {

        requireNotVerified(user);

        String normalized = validate(number);

        String identityHash =
            identityService.hashIdentity(normalized);

        identityService.ensureIdentityAvailable(
            user,
            identityHash
        );

        return Map.of(

            "formatValid", true,

            "syntheticFixture", true
        );
    }

    // 3. Generate Aadhaar OTP.

    @Transactional(noRollbackFor = ApiError.class)
    public Map<String, Object> send(

        String user,

        String number

    ) {

        lockCustomer(user);

        requireNotVerified(user);

        requireConsent(user);

        String normalized = validate(number);

        // Generate trusted server-side identity hash.

        String identityHash =
            identityService.hashIdentity(normalized);

        // Prevent identities already linked
        // to another customer account.

        identityService.ensureIdentityAvailable(

            user,

            identityHash
        );

        // Limit OTP requests.

        Integer recent = db.queryForObject(

            """
            SELECT COUNT(*)
            FROM aadhaar_verification_audit
            WHERE user_id = ?
            AND event_type IN (
                'SEND_REQUEST',
                'RESEND_REQUEST'
            )
            AND created_at >
                NOW() - INTERVAL 1 MINUTE
            """,

            Integer.class,

            user
        );

        if (
            recent != null &&
            recent >= MAX_SEND_REQUESTS
        ) {

            throw new ApiError(
                "RATE_LIMITED",
                "Wait before requesting another OTP."
            );
        }

        // Respect cooldown for the customer's
        // latest OTP request.

        var cooldowns = db.queryForList(

            """
            SELECT resend_after
            FROM aadhaar_verification_sessions
            WHERE user_id = ?
            AND verification_status = 'OTP_SENT'
            ORDER BY created_at DESC
            LIMIT 1
            """,

            Long.class,

            user
        );

        if (

            !cooldowns.isEmpty() &&

            cooldowns.getFirst() >
                System.currentTimeMillis()

        ) {

            throw new ApiError(
                "RESEND_COOLDOWN",
                "Wait before requesting another OTP."
            );
        }

        audit(
            user,
            null,
            "SEND_REQUEST"
        );

        // Call existing Mock Aadhaar API.

        JsonNode data = provider.call(

            "send-otp",

            Map.of(

                "aadhaarNumber", normalized,

                "consent", true
            )
        );

        String transactionId =
            IdentityMapper.required(
                data,
                "transactionId"
            );

        String maskedMobile = data

            .path("maskedMobileNumber")

            .asText(
                data.path("maskedMobile")
                    .asText("")
            );

        if (
            !maskedMobile.matches(
                "[Xx*\\u2022 -]+[0-9]{2,4}"
            )
        ) {

            maskedMobile = "XXXXXX";
        }

        String sessionId =
            UUID.randomUUID().toString();

        long now = System.currentTimeMillis();

        // Cancel older unfinished sessions belonging
        // to this customer only.

        db.update(

            """
            UPDATE aadhaar_verified_profiles p

            JOIN aadhaar_verification_sessions s
                ON s.id = p.session_id

            SET p.verification_status = 'CANCELLED'

            WHERE s.user_id = ?
            AND p.user_id = ?
            AND s.verification_status = 'OTP_VERIFIED'
            AND p.verification_status = 'OTP_VERIFIED'
            """,

            user,

            user
        );

        db.update(

            """
            UPDATE aadhaar_verification_sessions

            SET verification_status = 'CANCELLED'

            WHERE user_id = ?

            AND verification_status IN (
                'OTP_SENT',
                'OTP_VERIFIED'
            )
            """,

            user
        );

        // Store only the masked Aadhaar and
        // secure server-generated fingerprint.

        db.update(

            """
            INSERT INTO aadhaar_verification_sessions
            (
                id,
                user_id,
                provider_transaction_id,
                masked_aadhaar_number,
                identity_reference_hash,
                masked_mobile_number,
                verification_status,
                expires_at,
                resend_after
            )
            VALUES (
                ?, ?, ?, ?, ?, ?,
                'OTP_SENT', ?, ?
            )
            """,

            sessionId,

            user,

            transactionId,

            identityService.maskAadhaar(normalized),

            identityHash,

            maskedMobile,

            now + OTP_EXPIRY_MS,

            now + RESEND_COOLDOWN_MS
        );

        audit(
            user,
            sessionId,
            "OTP_SENT"
        );

        return challenge(
            session(user, sessionId)
        );
    }

    // 4. Resend Aadhaar OTP.

    @Transactional(noRollbackFor = ApiError.class)
    public Map<String, Object> resend(

        String user,

        String id

    ) {

        lockCustomer(user);

        requireNotVerified(user);

        Session current = session(user, id);

        requireFingerprint(current);

        if (!"OTP_SENT".equals(current.state())) {

            throw new ApiError(
                "CHALLENGE_INVALID",
                "No active OTP session."
            );
        }

        if (
            current.resend() >
            System.currentTimeMillis()
        ) {

            throw new ApiError(
                "RESEND_COOLDOWN",
                "Wait before resending."
            );
        }

        if (
            current.attempts() >=
            MAX_OTP_ATTEMPTS
        ) {

            throw new ApiError(
                "MAX_ATTEMPTS",
                "Start a new verification."
            );
        }

        identityService.ensureIdentityAvailable(

            user,

            current.identityHash()
        );

        Integer recent = db.queryForObject(

            """
            SELECT COUNT(*)
            FROM aadhaar_verification_audit
            WHERE user_id = ?
            AND event_type IN (
                'SEND_REQUEST',
                'RESEND_REQUEST'
            )
            AND created_at >
                NOW() - INTERVAL 1 MINUTE
            """,

            Integer.class,

            user
        );

        if (
            recent != null &&
            recent >= MAX_SEND_REQUESTS
        ) {

            throw new ApiError(
                "RATE_LIMITED",
                "Too many OTP requests."
            );
        }

        audit(
            user,
            id,
            "RESEND_REQUEST"
        );

        JsonNode data = provider.call(

            "resend-otp",

            Map.of(
                "transactionId",
                current.txn()
            )
        );

        String transactionId = data

            .path("transactionId")

            .asText(current.txn());

        long now = System.currentTimeMillis();

        db.update(

            """
            UPDATE aadhaar_verification_sessions

            SET provider_transaction_id = ?,

                expires_at = ?,

                resend_after = ?

            WHERE id = ?

            AND user_id = ?
            """,

            transactionId,

            now + OTP_EXPIRY_MS,

            now + RESEND_COOLDOWN_MS,

            id,

            user
        );

        audit(
            user,
            id,
            "OTP_RESENT"
        );

        return challenge(
            session(user, id)
        );
    }

    // 5. Verify Aadhaar OTP and fetch identity.

    @Transactional(noRollbackFor = ApiError.class)
    public Map<String, Object> verify(

        String user,

        String id,

        String otp

    ) {

        lockCustomer(user);

        requireNotVerified(user);

        Session current = session(user, id);

        requireActive(current);

        identityService.ensureIdentityAvailable(

            user,

            current.identityHash()
        );

        if (

            otp == null ||

            !otp.matches("[0-9]{6}")

        ) {

            throw new ApiError(
                "INVALID_OTP",
                "Enter the six-digit OTP."
            );
        }

        // Preserve failed OTP attempt counts.

        db.update(

            """
            UPDATE aadhaar_verification_sessions

            SET attempts = attempts + 1

            WHERE id = ?

            AND user_id = ?
            """,

            id,

            user
        );

        try {

            JsonNode verification = provider.call(

                "verify-otp",

                Map.of(

                    "transactionId", current.txn(),

                    "otp", otp
                )
            );

            String token = IdentityMapper.required(

                verification,

                "verificationToken"
            );

            // The provider verification token
            // is not persisted in MySQL.

            JsonNode identityData = provider.call(

                "fetch-details",

                Map.of(
                    "verificationToken",
                    token
                )
            );

            Map<String, Object> profile =
                IdentityMapper.map(

                    identityData,

                    current.masked()
                );

            // Accept only explicitly synthetic identities.

            if (

                !Boolean.TRUE.equals(
                    profile.get("isMockData")
                ) ||

                !Boolean.FALSE.equals(
                    profile.get("isRealAadhaarVerified")
                )

            ) {

                throw new ApiError(
                    "INVALID_IDENTITY",
                    "Expected a synthetic demo identity."
                );
            }

            String json =
                mapper.writeValueAsString(profile);

            db.update(

                """
                INSERT INTO aadhaar_verified_profiles
                (
                    session_id,
                    user_id,
                    profile_json,
                    verification_status,
                    is_mock_data,
                    is_real_aadhaar_verified
                )
                VALUES (
                    ?, ?, ?,
                    'OTP_VERIFIED',
                    TRUE,
                    FALSE
                )
                """,

                id,

                user,

                json
            );

            db.update(

                """
                UPDATE aadhaar_verification_sessions

                SET verification_status = 'OTP_VERIFIED'

                WHERE id = ?

                AND user_id = ?
                """,

                id,

                user
            );

            audit(
                user,
                id,
                "OTP_VERIFIED"
            );

            return Map.of(

                "challengeId", id,

                "status", "OTP_VERIFIED"
            );

        } catch (ApiError error) {

            audit(
                user,
                id,
                "VERIFICATION_FAILED"
            );

            throw error;

        } catch (JsonProcessingException error) {

            throw new IllegalStateException(
                "Profile serialization failed."
            );
        }
    }

    // 6. Retrieve OTP-verified identity details.

    public Map<String, Object> details(

        String user,

        String id

    ) {

        Session current = session(user, id);

        requireFingerprint(current);

        if (

            !Set.of(
                "OTP_VERIFIED",
                "DEMO_VERIFIED"
            ).contains(current.state())

        ) {

            throw new ApiError(
                "CHALLENGE_INVALID",
                "OTP verification is required."
            );
        }

        var profiles = db.queryForList(

            """
            SELECT profile_json

            FROM aadhaar_verified_profiles

            WHERE user_id = ?

            AND session_id = ?

            AND verification_status IN (
                'OTP_VERIFIED',
                'DEMO_VERIFIED'
            )

            AND is_mock_data = TRUE

            AND is_real_aadhaar_verified = FALSE
            """,

            String.class,

            user,

            id
        );

        if (profiles.isEmpty()) {

            throw new ApiError(
                "CHALLENGE_NOT_FOUND",
                "Verified identity was not found."
            );
        }

        try {

            return Map.of(

                "challengeId", id,

                "identity",

                mapper.readTree(
                    profiles.getFirst()
                )
            );

        } catch (JsonProcessingException error) {

            throw new IllegalStateException(
                "Stored profile is invalid."
            );
        }
    }

    // 7. Confirm and permanently link identity.
    //
    // Identity linking, profile confirmation
    // and customer status update are performed
    // inside the same database transaction.

    @Transactional
    public Map<String, Object> confirm(

        String user,

        String id

    ) {

        lockCustomer(user);

        requireConsent(user);

        Session current = session(user, id);

        requireFingerprint(current);

        Map<String, Object> data =
            new LinkedHashMap<>(
                details(user, id)
            );

        // Safe repeated confirmation of
        // an already completed session.

        if ("DEMO_VERIFIED".equals(current.state())) {

            Integer linked = db.queryForObject(

                """
                SELECT COUNT(*)

                FROM customer_aadhaar_links

                WHERE customer_id = ?

                AND verification_session_id = ?

                AND identity_reference_hash = ?

                AND verification_status = 'DEMO_VERIFIED'
                """,

                Integer.class,

                user,

                id,

                current.identityHash()
            );

            if (linked == null || linked != 1) {

                throw new ApiError(
                    "CHALLENGE_INVALID",
                    "Verified identity link was not found."
                );
            }

            data.put(
                "verificationStatus",
                "DEMO_VERIFIED"
            );

            data.put(
                "isRealAadhaarVerified",
                false
            );

            return data;
        }

        requireNotVerified(user);

        if (!"OTP_VERIFIED".equals(current.state())) {

            throw new ApiError(
                "CHALLENGE_INVALID",
                "OTP verification is required."
            );
        }

        identityService.ensureIdentityAvailable(

            user,

            current.identityHash()
        );

        // The identity hash originates from
        // the server-created verification session,
        // never from frontend input.

        identityService.linkVerifiedIdentity(

            user,

            id,

            current.identityHash(),

            current.masked()
        );

        // Mark verified identity profile completed.

        int updatedProfile = db.update(

            """
            UPDATE aadhaar_verified_profiles

            SET verification_status = 'DEMO_VERIFIED'

            WHERE user_id = ?

            AND session_id = ?

            AND verification_status = 'OTP_VERIFIED'
            """,

            user,

            id
        );

        // Mark verification session completed.

        int updatedSession = db.update(

            """
            UPDATE aadhaar_verification_sessions

            SET verification_status = 'DEMO_VERIFIED'

            WHERE user_id = ?

            AND id = ?

            AND verification_status = 'OTP_VERIFIED'
            """,

            user,

            id
        );

        if (
            updatedProfile != 1 ||
            updatedSession != 1
        ) {

            throw new IllegalStateException(
                "Verification confirmation failed."
            );
        }

        audit(
            user,
            id,
            "DEMO_VERIFIED"
        );

        data.put(

            "verificationStatus",

            "DEMO_VERIFIED"
        );

        data.put(

            "isRealAadhaarVerified",

            false
        );

        return data;
    }

    // 8. Retrieve current customer verification status.

    public Map<String, Object> status(

        String user

    ) {

        var ids = db.queryForList(

            """
            SELECT id

            FROM aadhaar_verification_sessions

            WHERE user_id = ?

            AND identity_reference_hash IS NOT NULL

            ORDER BY created_at DESC, id DESC

            LIMIT 1
            """,

            String.class,

            user
        );

        if (ids.isEmpty()) {

            throw new ApiError(
                "CHALLENGE_NOT_FOUND",
                "No active verification."
            );
        }

        Session current =
            session(user, ids.getFirst());

        return challenge(current);
    }

    // 9. Retrieve the common verified profile.
    // Both Web and Mobile receive the same identity.

    public Map<String, Object> profile(

        String user

    ) {

        var ids = db.queryForList(

            """
            SELECT verification_session_id

            FROM customer_aadhaar_links

            WHERE customer_id = ?

            AND verification_status = 'DEMO_VERIFIED'

            AND is_mock_data = TRUE

            AND is_real_aadhaar_verified = FALSE
            """,

            String.class,

            user
        );

        if (ids.isEmpty()) {

            throw new ApiError(
                "CHALLENGE_NOT_FOUND",
                "No confirmed profile."
            );
        }

        Map<String, Object> data =
            new LinkedHashMap<>(

                details(
                    user,
                    ids.getFirst()
                )
            );

        data.put(

            "verificationStatus",

            "DEMO_VERIFIED"
        );

        data.put(

            "isRealAadhaarVerified",

            false
        );

        return data;
    }

    // 10. Cancel unfinished verification.

    @Transactional
    public Map<String, Object> cancel(

        String user,

        String id

    ) {

        lockCustomer(user);

        Session current = session(user, id);

        requireFingerprint(current);

        if ("DEMO_VERIFIED".equals(current.state())) {

            throw new ApiError(
                "ALREADY_VERIFIED",
                "A confirmed identity cannot be cancelled."
            );
        }

        if (

            Set.of(
                "OTP_SENT",
                "OTP_VERIFIED"
            ).contains(current.state())

        ) {

            db.update(

                """
                UPDATE aadhaar_verified_profiles

                SET verification_status = 'CANCELLED'

                WHERE user_id = ?

                AND session_id = ?

                AND verification_status = 'OTP_VERIFIED'
                """,

                user,

                id
            );

            db.update(

                """
                UPDATE aadhaar_verification_sessions

                SET verification_status = 'CANCELLED'

                WHERE user_id = ?

                AND id = ?

                AND verification_status IN (
                    'OTP_SENT',
                    'OTP_VERIFIED'
                )
                """,

                user,

                id
            );

            audit(

                user,

                id,

                "CANCELLED"
            );
        }

        return Map.of(

            "cancelled", true
        );
    }
}
