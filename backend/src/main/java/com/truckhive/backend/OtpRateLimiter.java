package com.truckhive.backend;

import java.util.ArrayDeque;
import java.util.Deque;
import java.util.concurrent.ConcurrentHashMap;

/** In-memory send limiter. Protects the Twilio bill (SMS pumping) as well as the user. Single-instance only. */
class OtpRateLimiter {
 private final long cooldownMs, windowMs; private final int perMobile, perIp;
 private final ConcurrentHashMap<String, Deque<Long>> hits = new ConcurrentHashMap<>();
 OtpRateLimiter(long cooldownMs, long windowMs, int perMobile, int perIp) {
  this.cooldownMs = cooldownMs; this.windowMs = windowMs; this.perMobile = perMobile; this.perIp = perIp;
 }
 /** Records a send attempt. Throws RATE_LIMITED when not allowed. */
 void checkAndRecord(String mobile, String ip, long now) {
  Deque<Long> m = bucket("m:" + mobile, now), i = bucket("i:" + (ip == null ? "?" : ip), now);
  synchronized (m) { synchronized (i) {
   if (!m.isEmpty() && now - m.peekLast() < cooldownMs) throw new ApiError("RESEND_COOLDOWN", "Please wait before requesting another OTP.");
   if (m.size() >= perMobile || i.size() >= perIp) throw new ApiError("RATE_LIMITED", "Too many OTP requests. Please try again later.");
   m.addLast(now); i.addLast(now);
  } }
  if (hits.size() > 50_000) hits.entrySet().removeIf(e -> { synchronized (e.getValue()) { prune(e.getValue(), now); return e.getValue().isEmpty(); } });
 }
 private Deque<Long> bucket(String key, long now) {
  Deque<Long> d = hits.computeIfAbsent(key, k -> new ArrayDeque<>());
  synchronized (d) { prune(d, now); } return d;
 }
 private void prune(Deque<Long> d, long now) { while (!d.isEmpty() && now - d.peekFirst() >= windowMs) d.pollFirst(); }
 long cooldownSeconds() { return cooldownMs / 1000; }
}
