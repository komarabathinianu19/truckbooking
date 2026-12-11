package com.truckhive.backend;

import static org.junit.jupiter.api.Assertions.*;
import org.junit.jupiter.api.Test;

class MobileNumberTest {
 @Test void acceptsTenDigitsAndCommonPrefixes() {
  for (String v : new String[]{"9876543210", " 98765 43210 ", "+919876543210", "919876543210", "09876543210", "+91 98765-43210", "00919876543210"})
   assertEquals("+919876543210", MobileNumber.normalize(v), v);
 }
 @Test void rejectsInvalid() {
  for (String v : new String[]{null, "", "5876543210", "987654321", "98765432101", "abcdefghij", "+14155550123", "+9198765432"})
   assertNull(MobileNumber.normalize(v), String.valueOf(v));
 }
 @Test void masksMiddleDigits() { assertEquals("+9198*****10", MobileNumber.mask("+919876543210")); }
}
