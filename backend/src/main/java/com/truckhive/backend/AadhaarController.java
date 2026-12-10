
package com.truckhive.backend;

import java.security.Principal;
import java.util.Map;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;

@RestController
@RequestMapping("/api/v1/identity/aadhaar")
class AadhaarController {

    private final VerificationService service;

    AadhaarController(
        VerificationService service
    ) {
        this.service = service;
    }

    // Aadhaar verification request DTO.

    record Request(

        String aadhaarNumber,

        String challengeId,

        String otp,

        Boolean accepted

    ) {}

    // Standard successful response.

    static Map<String, Object> ok(Object data) {

        return Map.of(

            "success", true,

            "message",
            "Mock verification request completed.",

            "data", data
        );
    }

    // Extract authenticated customer identity.
    // Never accept customer ID directly from frontend.

    private String customerId(Principal principal) {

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

    // Standard response for identity-related data.

    private ResponseEntity<?> response(Object data) {

        return ResponseEntity.ok()

            .header(
                "Cache-Control",
                "no-store"
            )

            .body(ok(data));
    }

    // 1. Check authenticated Aadhaar service.

    @GetMapping("/health")
    public ResponseEntity<?> health(
        Principal principal
    ) {

        return response(

            Map.of(

                "mode", "MOCK",

                "customerId",
                customerId(principal),

                "authenticated", true,

                "multiCustomerEnabled", true,

                "isMockData", true,

                "isRealAadhaarVerified", false
            )
        );
    }

    // 2. Accept mandatory Aadhaar consent.

    @PostMapping("/consent")
    public ResponseEntity<?> consent(

        Principal principal,

        @RequestBody Request request

    ) {

        return response(

            service.consent(

                customerId(principal),

                Boolean.TRUE.equals(
                    request.accepted()
                )
            )
        );
    }

    // 3. Validate synthetic Aadhaar number
    // and check existing identity linkage.

    @PostMapping("/validate")
    public ResponseEntity<?> validate(

        Principal principal,

        @RequestBody Request request

    ) {

        return response(

            service.validateForCustomer(

                customerId(principal),

                request.aadhaarNumber()
            )
        );
    }

    // 4. Request Aadhaar OTP.

    @PostMapping("/send-otp")
    public ResponseEntity<?> send(

        Principal principal,

        @RequestBody Request request

    ) {

        return response(

            service.send(

                customerId(principal),

                request.aadhaarNumber()
            )
        );
    }

    // 5. Resend Aadhaar OTP.

    @PostMapping("/resend-otp")
    public ResponseEntity<?> resend(

        Principal principal,

        @RequestBody Request request

    ) {

        return response(

            service.resend(

                customerId(principal),

                request.challengeId()
            )
        );
    }

    // 6. Verify Aadhaar OTP.

    @PostMapping("/verify-otp")
    public ResponseEntity<?> verify(

        Principal principal,

        @RequestBody Request request

    ) {

        return response(

            service.verify(

                customerId(principal),

                request.challengeId(),

                request.otp()
            )
        );
    }

    // 7. Retrieve OTP-verified identity details.

    @PostMapping("/fetch-details")
    public ResponseEntity<?> details(

        Principal principal,

        @RequestBody Request request

    ) {

        return response(

            service.details(

                customerId(principal),

                request.challengeId()
            )
        );
    }

    // 8. Confirm and permanently link identity
    // to the authenticated customer account.

    @PostMapping("/confirm")
    public ResponseEntity<?> confirm(

        Principal principal,

        @RequestBody Request request

    ) {

        return response(

            service.confirm(

                customerId(principal),

                request.challengeId()
            )
        );
    }

    // 9. Cancel unfinished verification.

    @PostMapping("/cancel")
    public ResponseEntity<?> cancel(

        Principal principal,

        @RequestBody Request request

    ) {

        return response(

            service.cancel(

                customerId(principal),

                request.challengeId()
            )
        );
    }

    // 10. Retrieve customer verification status.

    @GetMapping("/status")
    public ResponseEntity<?> status(
        Principal principal
    ) {

        return response(

            service.status(
                customerId(principal)
            )
        );
    }

    // 11. Retrieve common verified customer profile.
    // Used by both Web and Mobile applications.

    @GetMapping("/profile")
    public ResponseEntity<?> profile(
        Principal principal
    ) {

        return response(

            service.profile(
                customerId(principal)
            )
        );
    }

    // Handle expected verification errors.

    @ExceptionHandler(ApiError.class)
    public ResponseEntity<?> error(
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

            case "AADHAAR_ALREADY_LINKED",
                 "AADHAAR_LINK_CONFLICT",
                 "CUSTOMER_ALREADY_VERIFIED",
                 "ALREADY_VERIFIED" ->
                HttpStatus.CONFLICT;

            case "CHALLENGE_NOT_FOUND",
                 "CUSTOMER_NOT_FOUND" ->
                HttpStatus.NOT_FOUND;

            case "SERVICE_FAILURE" ->
                HttpStatus.SERVICE_UNAVAILABLE;

            default ->
                HttpStatus.BAD_REQUEST;
        };

        return ResponseEntity.status(status)

            .header(
                "Cache-Control",
                "no-store"
            )

            .body(

                Map.of(

                    "success", false,

                    "code", error.code,

                    "message", error.getMessage()
                )
            );
    }

    // Handle malformed JSON requests.

    @ExceptionHandler(
        HttpMessageNotReadableException.class
    )
    public ResponseEntity<?> invalidRequest() {

        return ResponseEntity.badRequest()

            .header(
                "Cache-Control",
                "no-store"
            )

            .body(

                Map.of(

                    "success", false,

                    "code", "INVALID_REQUEST",

                    "message",
                    "Invalid verification request."
                )
            );
    }

    // Prevent exposure of internal backend errors.

    @ExceptionHandler(Exception.class)
    public ResponseEntity<?> unexpectedError() {

        return ResponseEntity.status(
            HttpStatus.INTERNAL_SERVER_ERROR
        )

        .header(
            "Cache-Control",
            "no-store"
        )

        .body(

            Map.of(

                "success", false,

                "code", "UNEXPECTED_ERROR",

                "message",
                "Verification request could not be completed."
            )
        );
    }
}
