
package com.truckhive.backend;

import java.time.Instant;
import java.util.Base64;
import java.util.List;
import java.util.UUID;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;

import com.nimbusds.jose.jwk.source.ImmutableSecret;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.stereotype.Service;

@Service
public class CustomerJwtService {

    private static final String ISSUER = "truckhive";

    private final JwtEncoder encoder;
    private final JwtDecoder decoder;

    private final long accessTokenExpirySeconds;

    public CustomerJwtService(

        @Value("${customer.auth.jwt-secret}")
        String configuredSecret,

        @Value("${customer.auth.access-token-expiry-seconds}")
        long accessTokenExpirySeconds

    ) {

        byte[] secretBytes;

        try {
            secretBytes = Base64.getDecoder()
                    .decode(configuredSecret);
        } catch (IllegalArgumentException e) {
            throw new IllegalStateException(
                "Invalid CUSTOMER_JWT_SECRET configuration."
            );
        }

        if (secretBytes.length < 64) {
            throw new IllegalStateException(
                "JWT secret must contain at least 64 bytes."
            );
        }

        if (accessTokenExpirySeconds <= 0 ||
            accessTokenExpirySeconds > 3600) {

            throw new IllegalStateException(
                "Invalid access token expiry configuration."
            );
        }

        SecretKey secretKey = new SecretKeySpec(
            secretBytes,
            "HmacSHA512"
        );

        this.encoder = new NimbusJwtEncoder(
            new ImmutableSecret<>(secretKey)
        );

        NimbusJwtDecoder jwtDecoder =
            NimbusJwtDecoder
                .withSecretKey(secretKey)
                .macAlgorithm(MacAlgorithm.HS512)
                .build();

        jwtDecoder.setJwtValidator(
            JwtValidators.createDefaultWithIssuer(
                ISSUER
            )
        );

        this.decoder = jwtDecoder;

        this.accessTokenExpirySeconds =
            accessTokenExpirySeconds;
    }

    // Generate an individual customer access token.

    public String generateAccessToken(String customerId) {

        if (customerId == null ||
            customerId.isBlank()) {

            throw new IllegalArgumentException(
                "Customer ID is required."
            );
        }

        Instant now = Instant.now();

        JwtClaimsSet claims = JwtClaimsSet.builder()

            .issuer(ISSUER)

            .subject(customerId)

            .issuedAt(now)

            .notBefore(now)

            .expiresAt(
                now.plusSeconds(
                    accessTokenExpirySeconds
                )
            )

            .id(UUID.randomUUID().toString())

            .claim("role", "CUSTOMER")

            .claim("token_type", "access")

            .claim(
                "scope",
                List.of("customer")
            )

            .build();

        JwsHeader header = JwsHeader

            .with(MacAlgorithm.HS512)

            .type("JWT")

            .build();

        return encoder.encode(

            JwtEncoderParameters.from(
                header,
                claims
            )

        ).getTokenValue();
    }

    // Validate signature, issuer and expiration.

    public Jwt validateAccessToken(String token) {

        if (token == null || token.isBlank()) {

            throw new JwtException(
                "Access token is required."
            );
        }

        Jwt jwt = decoder.decode(token);

        if (!"access".equals(
            jwt.getClaimAsString("token_type")
        )) {

            throw new JwtException(
                "Invalid token type."
            );
        }

        if (!"CUSTOMER".equals(
            jwt.getClaimAsString("role")
        )) {

            throw new JwtException(
                "Invalid customer role."
            );
        }

        if (jwt.getSubject() == null ||
            jwt.getSubject().isBlank()) {

            throw new JwtException(
                "Invalid customer identity."
            );
        }

        if (jwt.getExpiresAt() == null ||
            !jwt.getExpiresAt().isAfter(Instant.now())) {

            throw new JwtException(
                "Access token has expired."
            );
        }

        return jwt;
    }

    // Extract authenticated customer ID.

    public String getCustomerId(String token) {

        return validateAccessToken(token)
            .getSubject();
    }

    // Return configured access token lifetime.

    public long getAccessTokenExpirySeconds() {

        return accessTokenExpirySeconds;
    }
}

