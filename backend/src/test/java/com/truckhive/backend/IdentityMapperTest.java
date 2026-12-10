package com.truckhive.backend;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
class IdentityMapperTest {
 @Test void rejectsNonMock() throws Exception {
  var n=new ObjectMapper().readTree("{\"fullName\":\"Synthetic Test\",\"address\":{},\"isMockData\":false}");
  assertThrows(ApiError.class,()->IdentityMapper.map(n,"XXXX XXXX 0125"));
 }
 @Test void mapsSyntheticProfileWithoutFullNumber() throws Exception {
  var n=new ObjectMapper().readTree("{\"fullName\":\"Synthetic Test\",\"gender\":\"male\",\"address\":{\"pincode\":\"500001\",\"fullAddress\":\"Demo street\"},\"isMockData\":true,\"aadhaarNumber\":\"234567890125\"}");
  var result=IdentityMapper.map(n,"XXXX XXXX 0125");
  assertEquals(false,result.get("isRealAadhaarVerified"));assertEquals("MALE",result.get("gender"));
  assertFalse(result.toString().contains("234567890125"));
 }
}
