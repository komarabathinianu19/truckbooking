
package com.truckhive.backend;

import java.security.Principal;
import jakarta.servlet.http.HttpServletRequest;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
public class CustomerAuthController {

    private final CustomerAuthService authService;

    public CustomerAuthController(
        CustomerAuthService authService
    ) {
        this.authService = authService;
    }

    // Request DTOs

    public record SendOtpRequest(
        String mobileNumber
    ) {}

    public record VerifyOtpRequest(
        String challengeId,
        String otp
    ) {}

    public record RefreshTokenRequest(
        String refreshToken
    ) {}

    // Standard successful API response

    private Map<String, Object> success(
        String message,
        Object data
    ) {

        return Map.of(
            "success", true,
            "message", message,
            "data", data
        );
    }

    // 1. Request registration or login OTP

    @PostMapping("/send-otp")
    public ResponseEntity<?> sendOtp(
        @RequestBody SendOtpRequest request,
        HttpServletRequest httpRequest
    ) {

        return ResponseEntity.ok(

            success(
                "OTP request completed.",
                authService.sendOtp(
                    request.mobileNumber(),
                    resolveClientIp(httpRequest)
                )
            )

        );
    }

    // Accept forwarded IP only from the local development proxy.
    private String resolveClientIp(HttpServletRequest request) {

        String remote = request.getRemoteAddr();

        if (remote == null) {
            return "unknown";
        }

        boolean loopback =
            "127.0.0.1".equals(remote) ||
            "::1".equals(remote) ||
            "0:0:0:0:0:0:0:1".equals(remote) ||
            "::ffff:127.0.0.1".equals(remote);

        if (!loopback) {
            return remote;
        }

        String forwarded =
            request.getHeader("X-TruckHive-Client-IP");

        if (forwarded != null) {
            forwarded = forwarded.trim();

            if ("127.0.0.1".equals(forwarded) ||
                "::1".equals(forwarded)) {
                return "127.0.0.1";
            }

            if (forwarded.matches(
                "192\\.168\\.1\\.[0-9]{1,3}"
            )) {
                int last = Integer.parseInt(
                    forwarded.substring(
                        forwarded.lastIndexOf('.') + 1
                    )
                );

                if (last >= 1 && last <= 254) {
                    return "192.168.1." + last;
                }
            }
        }

        return "127.0.0.1";
    }

    // 2. Verify OTP and register or log in

    @PostMapping("/verify-otp")
    public ResponseEntity<?> verifyOtp(
        @RequestBody VerifyOtpRequest request
    ) {

        return ResponseEntity.ok()

            .header("Cache-Control", "no-store")

            .body(

                success(
                    "Mobile authentication completed.",
                    authService.verifyOtp(
                        request.challengeId(),
                        request.otp()
                    )
                )

            );
    }

    // 3. Renew access token

    @PostMapping("/refresh")
    public ResponseEntity<?> refresh(
        @RequestBody RefreshTokenRequest request
    ) {

        return ResponseEntity.ok()

            .header("Cache-Control", "no-store")

            .body(

                success(
                    "Access token renewed.",
                    authService.refresh(
                        request.refreshToken()
                    )
                )

            );
    }

    // 4. Logout authenticated customer

    @PostMapping("/logout")
    public ResponseEntity<?> logout(

        Principal principal,

        @RequestBody RefreshTokenRequest request

    ) {

        String customerId =
            requireCustomer(principal);

        return ResponseEntity.ok(

            success(
                "Logout completed.",
                authService.logout(
                    customerId,
                    request.refreshToken()
                )
            )

        );
    }

    // 5. Get authenticated customer account

    @GetMapping("/me")
    public ResponseEntity<?> me(
        Principal principal
    ) {

        String customerId =
            requireCustomer(principal);

        return ResponseEntity.ok()

            .header("Cache-Control", "no-store")

            .body(

                success(
                    "Customer account retrieved.",
                    authService.getCustomer(
                        customerId
                    )
                )

            );
    }

    // Extract customer ID from authenticated session.
    // Never trust a customer ID supplied by the frontend.

    private String requireCustomer(
        Principal principal
    ) {

        if (
            principal == null ||
            principal.getName() == null ||
            principal.getName().isBlank()
        ) {

            throw new ApiError(
                "UNAUTHORIZED",
                "Customer authentication required."
            );
        }

        return principal.getName();
    }

    // Handle expected authentication errors.

    @ExceptionHandler(ApiError.class)
    public ResponseEntity<?> handleApiError(
        ApiError error
    ) {

        HttpStatus status = switch (error.code) {

            case "UNAUTHORIZED" ->
                HttpStatus.UNAUTHORIZED;

            case "ACCESS_DENIED" ->
                HttpStatus.FORBIDDEN;

            case "RATE_LIMITED",
                 "RESEND_COOLDOWN",
                 "MAX_ATTEMPTS" ->
                HttpStatus.TOO_MANY_REQUESTS;

            case "CUSTOMER_NOT_FOUND",
                 "CHALLENGE_NOT_FOUND" ->
                HttpStatus.NOT_FOUND;

            case "SERVICE_FAILURE",
                 "OTP_NOT_CONFIGURED" ->
                HttpStatus.SERVICE_UNAVAILABLE;

            default ->
                HttpStatus.BAD_REQUEST;
        };

        return ResponseEntity.status(status)

            .header("Cache-Control", "no-store")

            .body(

                Map.of(
                    "success", false,
                    "code", error.code,
                    "message", error.getMessage()
                )

            );
    }

    // Handle invalid request bodies.

    @ExceptionHandler(
        org.springframework.http.converter
            .HttpMessageNotReadableException.class
    )
    public ResponseEntity<?> invalidRequest() {

        return ResponseEntity.badRequest().body(

            Map.of(
                "success", false,
                "code", "INVALID_REQUEST",
                "message", "Invalid request body."
            )

        );
    }

    // Prevent exposure of internal errors or credentials.

    @ExceptionHandler(Exception.class)
    public ResponseEntity<?> unexpectedError() {

        return ResponseEntity.status(
            HttpStatus.INTERNAL_SERVER_ERROR
        )

        .body(

            Map.of(
                "success", false,
                "code", "UNEXPECTED_ERROR",
                "message",
                "Authentication request could not be completed."
            )

        );
    }
}
