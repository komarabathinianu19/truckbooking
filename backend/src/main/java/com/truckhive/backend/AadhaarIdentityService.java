
package com.truckhive.backend;

import java.util.Base64;
import java.util.HexFormat;
import java.util.UUID;
import java.nio.charset.StandardCharsets;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.annotation.Propagation;

@Service
public class AadhaarIdentityService {

    private final JdbcTemplate db;

    private final SecretKeySpec hashKey;

    public AadhaarIdentityService(

        JdbcTemplate db,

        @Value("${aadhaar.identity-hash-secret}")
        String configuredSecret

    ) {

        this.db = db;

        byte[] secretBytes;

        try {

            secretBytes = Base64.getDecoder()
                .decode(configuredSecret);

        } catch (IllegalArgumentException e) {

            throw new IllegalStateException(
                "Invalid Aadhaar identity hashing secret."
            );
        }

        if (secretBytes.length < 32) {

            throw new IllegalStateException(
                "Identity hashing secret must contain " +
                "at least 32 bytes."
            );
        }

        this.hashKey = new SecretKeySpec(
            secretBytes,
            "HmacSHA256"
        );
    }

    // Generate a stable identity fingerprint.
    // Never store the complete Aadhaar number.
    // This implementation is for synthetic data only.

    public String hashIdentity(String aadhaarNumber) {

        if (
            aadhaarNumber == null ||
            !aadhaarNumber.matches("[2-9][0-9]{11}")
        ) {

            throw new ApiError(
                "INVALID_AADHAAR",
                "Enter a valid synthetic Aadhaar number."
            );
        }

        try {

            Mac mac = Mac.getInstance(
                "HmacSHA256"
            );

            mac.init(hashKey);

            byte[] hashed = mac.doFinal(

                ("MOCK_AADHAAR:v1:" + aadhaarNumber)
                    .getBytes(StandardCharsets.UTF_8)

            );

            return HexFormat.of()
                .formatHex(hashed);

        } catch (Exception e) {

            throw new IllegalStateException(
                "Identity hashing failed."
            );
        }
    }

    // Verify that the customer account is active.

    private void requireCustomer(String customerId) {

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

        if (count == null || count != 1) {

            throw new ApiError(
                "ACCESS_DENIED",
                "An active customer account is required."
            );
        }
    }

    // Check whether the customer has completed
    // Aadhaar verification.

    public boolean isAlreadyVerified(
        String customerId
    ) {

        Integer count = db.queryForObject(

            """
            SELECT COUNT(*)
            FROM customer_aadhaar_links
            WHERE customer_id = ?
            AND verification_status = 'DEMO_VERIFIED'
            """,

            Integer.class,

            customerId
        );

        return count != null && count > 0;
    }

    // Prevent duplicate identity linking.
    // The database unique constraint remains
    // the final protection against concurrent requests.

    public void ensureIdentityAvailable(

        String customerId,

        String identityHash

    ) {

        requireCustomer(customerId);

        var owners = db.queryForList(

            """
            SELECT customer_id
            FROM customer_aadhaar_links
            WHERE identity_reference_hash = ?
            """,

            String.class,

            identityHash
        );

        if (
            !owners.isEmpty() &&
            !customerId.equals(owners.getFirst())
        ) {

            throw new ApiError(
                "AADHAAR_ALREADY_LINKED",
                "This identity is already linked " +
                "to another customer account."
            );
        }

        var existing = db.queryForList(

            """
            SELECT identity_reference_hash
            FROM customer_aadhaar_links
            WHERE customer_id = ?
            """,

            String.class,

            customerId
        );

        if (
            !existing.isEmpty() &&
            !identityHash.equals(existing.getFirst())
        ) {

            throw new ApiError(
                "CUSTOMER_ALREADY_VERIFIED",
                "This customer already has " +
                "a verified identity."
            );
        }
    }

    // Return a masked synthetic Aadhaar number.

    public String maskAadhaar(
        String aadhaarNumber
    ) {

        if (
            aadhaarNumber == null ||
            !aadhaarNumber.matches("[2-9][0-9]{11}")
        ) {

            throw new ApiError(
                "INVALID_AADHAAR",
                "Invalid synthetic Aadhaar number."
            );
        }

        return "XXXX XXXX " +
            aadhaarNumber.substring(8);
    }

    // Link an OTP-verified identity to a customer.
    //
    // This method must be called from the existing
    // transactional verification confirmation service.
    //
    // identityHash must originate from a trusted
    // server-side verification session.

    @Transactional(
        propagation = Propagation.MANDATORY
    )
    public void linkVerifiedIdentity(

        String customerId,

        String sessionId,

        String identityHash,

        String maskedAadhaar

    ) {

        requireCustomer(customerId);

        if (
            identityHash == null ||
            !identityHash.matches("[a-f0-9]{64}")
        ) {

            throw new ApiError(
                "INVALID_IDENTITY",
                "Invalid identity reference."
            );
        }

        if (
            maskedAadhaar == null ||
            !maskedAadhaar.matches(
                "XXXX XXXX [0-9]{4}"
            )
        ) {

            throw new ApiError(
                "INVALID_IDENTITY",
                "Invalid masked identity."
            );
        }

        // Confirm that the verification session
        // and profile belong to this customer.

        Integer verified = db.queryForObject(

            """
            SELECT COUNT(*)
            FROM aadhaar_verification_sessions s
            JOIN aadhaar_verified_profiles p
                ON p.session_id = s.id
            WHERE s.id = ?
            AND s.user_id = ?
            AND p.user_id = ?
            AND s.masked_aadhaar_number = ?
            AND s.verification_status = 'OTP_VERIFIED'
            AND p.verification_status = 'OTP_VERIFIED'
            AND p.is_mock_data = TRUE
            AND p.is_real_aadhaar_verified = FALSE
            """,

            Integer.class,

            sessionId,

            customerId,

            customerId,

            maskedAadhaar
        );

        if (verified == null || verified != 1) {

            throw new ApiError(
                "CHALLENGE_INVALID",
                "A valid OTP-verified identity is required."
            );
        }

        ensureIdentityAvailable(
            customerId,
            identityHash
        );

        // Create the unique identity link.

        try {

            db.update(

                """
                INSERT INTO customer_aadhaar_links
                (
                    id,
                    customer_id,
                    identity_reference_hash,
                    masked_aadhaar,
                    verification_session_id,
                    verification_status,
                    identity_source,
                    is_mock_data,
                    is_real_aadhaar_verified
                )
                VALUES (
                    ?, ?, ?, ?, ?,
                    'DEMO_VERIFIED',
                    'MOCK_AADHAAR',
                    TRUE,
                    FALSE
                )
                """,

                UUID.randomUUID().toString(),

                customerId,

                identityHash,

                maskedAadhaar,

                sessionId
            );

        } catch (DuplicateKeyException e) {

            throw new ApiError(
                "AADHAAR_LINK_CONFLICT",
                "This identity or customer account " +
                "already has a verification link."
            );
        }

        // Update the common customer account status.

        int updated = db.update(

            """
            UPDATE customer_accounts
            SET verification_status = 'DEMO_VERIFIED'
            WHERE id = ?
            AND account_status = 'ACTIVE'
            AND mobile_verified = TRUE
            """,

            customerId
        );

        if (updated != 1) {

            throw new IllegalStateException(
                "Customer verification status update failed."
            );
        }
    }
}
