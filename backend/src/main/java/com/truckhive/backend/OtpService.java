package com.truckhive.backend;

import java.time.Duration;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
class OtpService {
 static final int CODE_LENGTH = 6;
 private final TwilioVerifyClient twilio; private final OtpRateLimiter limiter; private final int validitySec;

 OtpService(@Value("${twilio.account-sid:}") String sid, @Value("${twilio.auth-token:}") String token,
            @Value("${twilio.verify-service-sid:}") String service, @Value("${twilio.base-url:https://verify.twilio.com}") String base,
            @Value("${twilio.connect-ms:5000}") long connectMs, @Value("${twilio.read-ms:15000}") long readMs,
            @Value("${otp.resend-cooldown-sec:30}") long cooldown, @Value("${otp.max-sends-per-mobile-hour:5}") int perMobile,
            @Value("${otp.max-sends-per-ip-hour:20}") int perIp, @Value("${otp.validity-sec:600}") int validity) {
  this.twilio = TwilioVerifyClient.configured(sid, token, service)
   ? new TwilioVerifyClient(base, sid, token, service, Duration.ofMillis(connectMs), Duration.ofMillis(readMs)) : null;
  this.limiter = new OtpRateLimiter(cooldown * 1000, 3_600_000L, perMobile, perIp);
  this.validitySec = validity;
 }

 Map<String, Object> send(String rawMobile, String ip) {
  String mobile = valid(rawMobile); ready();
  limiter.checkAndRecord(mobile, ip, System.currentTimeMillis());
  twilio.send(mobile);
  return Map.of("maskedMobile", MobileNumber.mask(mobile), "expiresIn", validitySec, "resendAfter", limiter.cooldownSeconds(), "otpLength", CODE_LENGTH);
 }

 Map<String, Object> verify(String rawMobile, String code) {
  String mobile = valid(rawMobile); ready();
  if (code == null || !code.matches("^[0-9]{" + CODE_LENGTH + "}$")) throw new ApiError("OTP_INCOMPLETE", "Please enter the complete 6-digit OTP.");
  if (!twilio.check(mobile, code)) throw new ApiError("INVALID_OTP", "The entered OTP is incorrect.");
  return Map.of("verified", true, "mobile", mobile);
 }

 private String valid(String raw) {
  String m = MobileNumber.normalize(raw);
  if (m == null) throw new ApiError("INVALID_MOBILE", "Enter a valid 10-digit Indian mobile number.");
  return m;
 }
 private void ready() { if (twilio == null) throw new ApiError("OTP_NOT_CONFIGURED", "Service temporarily unavailable. Please try again."); }
}
