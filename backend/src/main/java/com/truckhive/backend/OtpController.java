package com.truckhive.backend;

import jakarta.servlet.http.HttpServletRequest;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/** Public mobile-login OTP endpoints (Twilio Verify). Unauthenticated by design: the user is not logged in yet. */
@RestController
@RequestMapping("/api/v1/auth/otp")
class OtpController {
 private static final Logger log = LoggerFactory.getLogger(OtpController.class);
 private final OtpService s;
 OtpController(OtpService s) { this.s = s; }
 record SendRequest(String mobile) {}
 record VerifyRequest(String mobile, String code) {}
 private static Map<String, Object> ok(String message, Object data) { return Map.of("success", true, "message", message, "data", data); }

 @PostMapping("/send") Object send(@RequestBody SendRequest r, HttpServletRequest req) { return ok("OTP sent successfully", s.send(r.mobile(), req.getRemoteAddr())); }
 @PostMapping("/verify") Object verify(@RequestBody VerifyRequest r) { return ok("Verification successful", s.verify(r.mobile(), r.code())); }

 @ExceptionHandler(ApiError.class) ResponseEntity<?> error(ApiError e) {
  int status = switch (e.code) { case "RATE_LIMITED", "RESEND_COOLDOWN", "MAX_ATTEMPTS" -> 429; case "OTP_NOT_CONFIGURED", "SERVICE_FAILURE" -> 503; default -> 400; };
  String code = e.code.equals("OTP_NOT_CONFIGURED") ? "SERVICE_FAILURE" : e.code;
  if (e.code.equals("OTP_NOT_CONFIGURED")) log.error("Twilio credentials are not configured (TWILIO_ACCOUNT_SID / TWILIO_AUTH_TOKEN / TWILIO_VERIFY_SERVICE_SID).");
  return ResponseEntity.status(status).body(Map.of("success", false, "code", code, "message", e.getMessage()));
 }
 @ExceptionHandler(org.springframework.http.converter.HttpMessageNotReadableException.class) ResponseEntity<?> badBody(Exception e) {
  return ResponseEntity.status(400).body(Map.of("success", false, "code", "INVALID_MOBILE", "message", "Enter a valid 10-digit Indian mobile number."));
 }
 @ExceptionHandler(Exception.class) ResponseEntity<?> unknown(Exception e) {
  log.error("OTP request failed: {}", e.getClass().getSimpleName());
  return ResponseEntity.status(500).body(Map.of("success", false, "code", "UNEXPECTED_ERROR", "message", "Something went wrong. Please try again."));
 }
}
