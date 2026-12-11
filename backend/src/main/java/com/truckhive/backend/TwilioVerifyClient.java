package com.truckhive.backend;

import java.io.IOException;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Base64;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/** Calls the Twilio Verify v2 REST API directly (no SDK dependency). Twilio generates, texts and checks the code. */
class TwilioVerifyClient {
 private static final Logger log = LoggerFactory.getLogger(TwilioVerifyClient.class);
 private static final Pattern STATUS = Pattern.compile("\"status\"\\s*:\\s*\"([a-z_]+)\"");
 private static final Pattern CODE = Pattern.compile("\"code\"\\s*:\\s*(\\d+)");
 private final String base, auth, serviceSid; private final HttpClient http; private final Duration readTimeout;

 TwilioVerifyClient(String baseUrl, String accountSid, String authToken, String serviceSid, Duration connect, Duration read) {
  this.base = baseUrl.replaceAll("/+$", ""); this.serviceSid = serviceSid; this.readTimeout = read;
  this.auth = "Basic " + Base64.getEncoder().encodeToString((accountSid + ":" + authToken).getBytes(StandardCharsets.UTF_8));
  this.http = HttpClient.newBuilder().connectTimeout(connect).build();
 }

 static boolean configured(String sid, String token, String service) {
  return ok(sid, "AC") && ok(service, "VA") && token != null && token.length() >= 16 && !token.toUpperCase().startsWith("REPLACE");
 }
 private static boolean ok(String v, String prefix) { return v != null && v.startsWith(prefix) && v.length() == 34; }

 /** Sends an SMS code to an E.164 number. */
 void send(String e164) {
  Reply r = post("/v2/Services/" + serviceSid + "/Verifications", "To=" + enc(e164) + "&Channel=sms");
  if (r.http == 201 || r.http == 200) return;
  throw mapSend(r);
 }

 /** @return true when Twilio approves the code, false when the code is wrong. */
 boolean check(String e164, String code) {
  Reply r = post("/v2/Services/" + serviceSid + "/VerificationCheck", "To=" + enc(e164) + "&Code=" + enc(code));
  if (r.http == 200) return "approved".equals(r.status);
  if (r.http == 404 || "20404".equals(r.code)) throw new ApiError("OTP_EXPIRED", "The OTP has expired. Please request a new one.");
  if (r.http == 429 || "60202".equals(r.code)) throw new ApiError("MAX_ATTEMPTS", "Maximum attempts reached. Please request a new OTP.");
  if (r.http == 400 && "60200".equals(r.code)) return false;
  throw provider(r);
 }

 private ApiError mapSend(Reply r) {
  if ("60203".equals(r.code) || r.http == 429) return new ApiError("RATE_LIMITED", "Too many OTP requests. Please try again later.");
  if ("60200".equals(r.code)) return new ApiError("INVALID_MOBILE", "Enter a valid 10-digit Indian mobile number.");
  return provider(r);
 }
 /** Never leaks Twilio detail to the caller; only the numeric Twilio code is logged. */
 private ApiError provider(Reply r) {
  log.error("Twilio Verify request failed: http={} twilioCode={}", r.http, r.code);
  return new ApiError("SERVICE_FAILURE", "Service temporarily unavailable. Please try again.");
 }

 private Reply post(String path, String form) {
  try {
   HttpRequest req = HttpRequest.newBuilder(URI.create(base + path)).timeout(readTimeout)
    .header("Authorization", auth).header("Content-Type", "application/x-www-form-urlencoded").header("Accept", "application/json")
    .POST(HttpRequest.BodyPublishers.ofString(form)).build();
   HttpResponse<String> res = http.send(req, HttpResponse.BodyHandlers.ofString());
   String body = res.body() == null ? "" : res.body();
   return new Reply(res.statusCode(), first(STATUS, body), first(CODE, body));
  } catch (InterruptedException e) { Thread.currentThread().interrupt(); throw unavailable(e); }
  catch (IOException | RuntimeException e) { throw unavailable(e); }
 }
 private ApiError unavailable(Exception e) {
  log.error("Twilio Verify unreachable: {}", e.getClass().getSimpleName());
  return new ApiError("SERVICE_FAILURE", "Service temporarily unavailable. Please try again.");
 }
 private static String first(Pattern p, String s) { Matcher m = p.matcher(s); return m.find() ? m.group(1) : null; }
 private static String enc(String v) { return URLEncoder.encode(v, StandardCharsets.UTF_8); }
 private record Reply(int http, String status, String code) {}
}
