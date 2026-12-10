package com.truckhive.backend;
import java.util.*;
import com.fasterxml.jackson.databind.JsonNode;
class IdentityMapper {
 static String required(JsonNode n,String key){String v=n.path(key).asText("");if(v.isBlank())throw new ApiError("PROVIDER_RESPONSE","Incomplete mock provider response.");return v;}
 static Map<String,Object> map(JsonNode n,String masked){
  String name=required(n,"fullName"); JsonNode a=n.path("address");
  if(!a.isObject()||!n.path("isMockData").asBoolean(false))throw new ApiError("PROVIDER_RESPONSE","Expected synthetic provider profile.");
  Map<String,Object> p=new LinkedHashMap<>();
  for(String k:List.of("profileId","fullName","firstName","middleName","lastName","dateOfBirth","gender","nationality","preferredLanguage","maskedMobileNumber"))if(n.path(k).isTextual())p.put(k,n.path(k).asText());
  p.put("fullName",name);p.put("gender",n.path("gender").asText("").toUpperCase(Locale.ROOT));p.put("maskedAadhaar",masked);
  Map<String,String> address=new LinkedHashMap<>();
  for(String k:List.of("careOf","houseNumber","flatNumber","buildingName","street","landmark","locality","area","village","city","postOffice","subDistrict","district","state","stateCode","pincode","country","fullAddress","regionalLanguage","fullAddressRegional"))if(a.path(k).isTextual())address.put(k,a.path(k).asText());
  address.put("line",a.path("fullAddress").asText(a.path("street").asText("")));address.put("village",a.path("village").asText(a.path("locality").asText("")));address.put("pinCode",a.path("pincode").asText(""));
  p.put("address",address);p.put("photo",Map.of("kind","MOCK_AVATAR","initials",name.substring(0,1).toUpperCase(Locale.ROOT),"bgColor","#1266B1"));
  p.put("isMockData",true);p.put("isRealAadhaarVerified",false);p.put("verificationMethod","AUTOMATIC_AADHAAR");return p;
 }
}
