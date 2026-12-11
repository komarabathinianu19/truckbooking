package com.truckhive.backend;

import static org.junit.jupiter.api.Assertions.*;
import org.junit.jupiter.api.Test;

class OtpRateLimiterTest {
 private static String code(Runnable r) { try { r.run(); return "OK"; } catch (ApiError e) { return e.code; } }
 @Test void enforcesCooldownAndHourlyCaps() {
  OtpRateLimiter l = new OtpRateLimiter(30_000, 3_600_000, 3, 100);
  assertEquals("OK", code(() -> l.checkAndRecord("+919876543210", "1.1.1.1", 0)));
  assertEquals("RESEND_COOLDOWN", code(() -> l.checkAndRecord("+919876543210", "1.1.1.1", 10_000)));
  assertEquals("OK", code(() -> l.checkAndRecord("+919876543210", "1.1.1.1", 40_000)));
  assertEquals("OK", code(() -> l.checkAndRecord("+919876543210", "1.1.1.1", 80_000)));
  assertEquals("RATE_LIMITED", code(() -> l.checkAndRecord("+919876543210", "1.1.1.1", 120_000)));
  assertEquals("OK", code(() -> l.checkAndRecord("+919876543210", "1.1.1.1", 3_700_000)));
 }
 @Test void limitsPerIp() {
  OtpRateLimiter l = new OtpRateLimiter(0, 3_600_000, 10, 2);
  assertEquals("OK", code(() -> l.checkAndRecord("+916000000001", "9.9.9.9", 1)));
  assertEquals("OK", code(() -> l.checkAndRecord("+916000000002", "9.9.9.9", 2)));
  assertEquals("RATE_LIMITED", code(() -> l.checkAndRecord("+916000000003", "9.9.9.9", 3)));
 }
}
