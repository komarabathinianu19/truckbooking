package com.truckhive.backend;

import java.util.regex.Pattern;

/** Normalises Indian mobile numbers to E.164 (+91XXXXXXXXXX). Same rules as the apps: 10 digits starting 6-9. */
final class MobileNumber {
 private static final Pattern NATIONAL = Pattern.compile("^[6-9][0-9]{9}$");
 private MobileNumber() {}

 /** @return +91XXXXXXXXXX, or null when the input is not a valid Indian mobile number. */
 static String normalize(String raw) {
  if (raw == null) return null;
  String v = raw.trim().replaceAll("[\\s\\-()]", "");
  if (v.startsWith("+91")) v = v.substring(3);
  else if (v.startsWith("0091")) v = v.substring(4);
  else if (v.length() == 12 && v.startsWith("91")) v = v.substring(2);
  else if (v.length() == 11 && v.startsWith("0")) v = v.substring(1);
  return NATIONAL.matcher(v).matches() ? "+91" + v : null;
 }

 static String mask(String e164) {
  return e164 == null || e164.length() < 8 ? "******" : e164.substring(0, 5) + "*****" + e164.substring(e164.length() - 2);
 }
}
