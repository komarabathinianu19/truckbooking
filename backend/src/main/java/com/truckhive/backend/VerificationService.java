package com.truckhive.backend;
import java.util.*;
import com.fasterxml.jackson.databind.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
@Service
class VerificationService {
 final JdbcTemplate db;final AadhaarProvider provider;final ObjectMapper mapper;
 VerificationService(JdbcTemplate db,AadhaarProvider provider,ObjectMapper mapper){this.db=db;this.provider=provider;this.mapper=mapper;}
 record Session(String id,String txn,String masked,String mobile,String state,long expiry,long resend,int attempts){}
 private Session session(String user,String id){
  var list=db.query("SELECT * FROM aadhaar_verification_sessions WHERE user_id=? AND id=?",(rs,i)->new Session(rs.getString("id"),rs.getString("provider_transaction_id"),rs.getString("masked_aadhaar_number"),rs.getString("masked_mobile_number"),rs.getString("verification_status"),rs.getLong("expires_at"),rs.getLong("resend_after"),rs.getInt("attempts")),user,id);
  if(list.isEmpty())throw new ApiError("CHALLENGE_NOT_FOUND","No active verification session.");return list.getFirst();
 }
 private void audit(String user,String id,String event){db.update("INSERT INTO aadhaar_verification_audit(user_id,session_id,event_type) VALUES(?,?,?)",user,id,event);}
 private void requireConsent(String user){if(db.queryForObject("SELECT COUNT(*) FROM aadhaar_consents WHERE user_id=?",Integer.class,user)==0)throw new ApiError("CONSENT_REQUIRED","Consent is required.");}
 private void requireActive(Session s){if(!s.state.equals("OTP_SENT"))throw new ApiError("CHALLENGE_INVALID","OTP session is not active.");if(s.expiry<System.currentTimeMillis())throw new ApiError("OTP_EXPIRED","OTP expired.");if(s.attempts>=5)throw new ApiError("MAX_ATTEMPTS","Maximum OTP attempts reached.");}
 private Map<String,Object> challenge(Session s){return Map.of("challengeId",s.id,"maskedMobile",s.mobile,"expiresIn",Math.max(0,(s.expiry-System.currentTimeMillis())/1000),"resendAfter",Math.max(0,(s.resend-System.currentTimeMillis())/1000),"expiresAt",s.expiry,"resendAfterAt",s.resend,"status",s.state.equals("OTP_SENT")?"ACTIVE":s.state);}
 @Transactional synchronized public Map<String,Object> consent(String user,boolean accepted){if(!accepted)throw new ApiError("CONSENT_REQUIRED","Consent is required.");db.update("INSERT INTO aadhaar_consents(user_id,consent_version) VALUES(?,'v1') ON DUPLICATE KEY UPDATE consent_timestamp=CURRENT_TIMESTAMP(3)",user);audit(user,null,"CONSENT_ACCEPTED");return Map.of();}
 String validate(String n){if(n==null||!n.matches("[2-9][0-9]{11}"))throw new ApiError("INVALID_AADHAAR","Enter a valid 12-digit synthetic test number.");if(!Set.of("234567890125","345678901239","456789012342","567890123459","678901234561","789012345675","890123456785","901234567893","298765432102","387654321096").contains(n))throw new ApiError("UNKNOWN_IDENTITY","Unknown synthetic test identity.");return n;}
 @Transactional(noRollbackFor=ApiError.class) synchronized public Map<String,Object> send(String user,String number){
  requireConsent(user);String n=validate(number);
  Integer recent=db.queryForObject("SELECT COUNT(*) FROM aadhaar_verification_audit WHERE user_id=? AND event_type='SEND_REQUEST' AND created_at> NOW()-INTERVAL 1 MINUTE",Integer.class,user);
  if(recent!=null&&recent>=3)throw new ApiError("RATE_LIMITED","Wait before requesting another OTP.");
  audit(user,null,"SEND_REQUEST");JsonNode d=provider.call("send-otp",Map.of("aadhaarNumber",n,"consent",true));
  String txn=IdentityMapper.required(d,"transactionId");String mobile=d.path("maskedMobileNumber").asText(d.path("maskedMobile").asText(""));
  if(!mobile.matches("[Xx*• -]+[0-9]{2,4}"))mobile="XXXXXX";
  String id=UUID.randomUUID().toString();long now=System.currentTimeMillis();
  db.update("UPDATE aadhaar_verification_sessions SET verification_status='CANCELLED' WHERE user_id=? AND verification_status IN ('OTP_SENT','OTP_VERIFIED')",user);
  db.update("INSERT INTO aadhaar_verification_sessions(id,user_id,provider_transaction_id,masked_aadhaar_number,masked_mobile_number,verification_status,expires_at,resend_after) VALUES(?,?,?,?,?,'OTP_SENT',?,?)",id,user,txn,"XXXX XXXX "+n.substring(8),mobile,now+300000,now+30000);
  audit(user,id,"OTP_SENT");return challenge(session(user,id));
 }
 @Transactional synchronized public Map<String,Object> resend(String user,String id){
  Session s=session(user,id);if(!s.state.equals("OTP_SENT"))throw new ApiError("CHALLENGE_INVALID","No active OTP.");
  if(s.resend>System.currentTimeMillis())throw new ApiError("RESEND_COOLDOWN","Wait before resending.");
  if(s.attempts>=5)throw new ApiError("MAX_ATTEMPTS","Start a new verification.");
  JsonNode d=provider.call("resend-otp",Map.of("transactionId",s.txn));String txn=d.path("transactionId").asText(s.txn);
  long now=System.currentTimeMillis();db.update("UPDATE aadhaar_verification_sessions SET provider_transaction_id=?,expires_at=?,resend_after=? WHERE id=? AND user_id=?",txn,now+300000,now+30000,id,user);
  audit(user,id,"OTP_RESENT");return challenge(session(user,id));
 }
 // Persist attempts even when the provider rejects an OTP. No provider verification token is stored.
 @Transactional(noRollbackFor=ApiError.class) synchronized public Map<String,Object> verify(String user,String id,String otp){
  Session s=session(user,id);requireActive(s);
  if(otp==null||!otp.matches("[0-9]{6}"))throw new ApiError("INVALID_OTP","Enter six digits.");
  db.update("UPDATE aadhaar_verification_sessions SET attempts=attempts+1 WHERE id=? AND user_id=?",id,user);
  try{
   JsonNode d=provider.call("verify-otp",Map.of("transactionId",s.txn,"otp",otp));
   String token=IdentityMapper.required(d,"verificationToken");
   Map<String,Object> profile=IdentityMapper.map(provider.call("fetch-details",Map.of("verificationToken",token)),s.masked);
   db.update("INSERT INTO aadhaar_verified_profiles(session_id,user_id,profile_json,verification_status) VALUES(?,?,?,'OTP_VERIFIED')",id,user,mapper.writeValueAsString(profile));
   db.update("UPDATE aadhaar_verification_sessions SET verification_status='OTP_VERIFIED' WHERE id=? AND user_id=?",id,user);
   audit(user,id,"OTP_VERIFIED");return Map.of("challengeId",id);
  }catch(ApiError e){audit(user,id,"VERIFICATION_FAILED");throw e;}catch(com.fasterxml.jackson.core.JsonProcessingException e){throw new IllegalStateException("Profile serialization failed");}
 }
 public Map<String,Object> details(String user,String id){
  Session s=session(user,id);if(!Set.of("OTP_VERIFIED","DEMO_VERIFIED").contains(s.state))throw new ApiError("CHALLENGE_INVALID","OTP not verified.");
  try{String json=db.queryForObject("SELECT profile_json FROM aadhaar_verified_profiles WHERE user_id=? AND session_id=?",String.class,user,id);return Map.of("challengeId",id,"identity",mapper.readTree(json));}
  catch(com.fasterxml.jackson.core.JsonProcessingException e){throw new IllegalStateException("Stored profile invalid");}
 }
 @Transactional synchronized public Map<String,Object> confirm(String user,String id){
  Map<String,Object> data=new LinkedHashMap<>(details(user,id));Session s=session(user,id);
  if(!s.state.equals("DEMO_VERIFIED")){
   db.update("UPDATE aadhaar_verified_profiles SET verification_status='DEMO_VERIFIED' WHERE user_id=? AND session_id=?",user,id);
   db.update("UPDATE aadhaar_verification_sessions SET verification_status='DEMO_VERIFIED' WHERE user_id=? AND id=?",user,id);audit(user,id,"DEMO_VERIFIED");
  }data.put("verificationStatus","DEMO_VERIFIED");return data;
 }
 public Map<String,Object> status(String user){
  var ids=db.queryForList("SELECT id FROM aadhaar_verification_sessions WHERE user_id=? ORDER BY created_at DESC LIMIT 1",String.class,user);
  if(ids.isEmpty())throw new ApiError("CHALLENGE_NOT_FOUND","No active verification.");
  Session s=session(user,ids.getFirst());return challenge(s);
 }
 public Map<String,Object> profile(String user){
  var ids=db.queryForList("SELECT session_id FROM aadhaar_verified_profiles WHERE user_id=? AND verification_status='DEMO_VERIFIED' ORDER BY updated_at DESC LIMIT 1",String.class,user);
  if(ids.isEmpty())throw new ApiError("CHALLENGE_NOT_FOUND","No confirmed profile.");return details(user,ids.getFirst());
 }
 @Transactional synchronized public Map<String,Object> cancel(String user,String id){
  session(user,id);db.update("UPDATE aadhaar_verification_sessions SET verification_status='CANCELLED' WHERE user_id=? AND id=? AND verification_status IN ('OTP_SENT','OTP_VERIFIED')",user,id);audit(user,id,"CANCELLED");return Map.of();
 }
}
