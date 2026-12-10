package com.truckhive.backend;
import java.security.Principal;
import java.util.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.*;
@RestController
@RequestMapping("/api/v1/identity/aadhaar")
class AadhaarController {
 private final VerificationService s;
 AadhaarController(VerificationService s){this.s=s;}
 record Request(String aadhaarNumber,String challengeId,String otp,Boolean accepted){}
 static Map<String,Object> ok(Object data){return Map.of("success",true,"message","Mock verification request completed.","data",data);}
 @GetMapping("/health") Object health(Principal p){return ok(Map.of("mode","MOCK","testerId",p.getName(),"isRealAadhaarVerified",false));}
 @PostMapping("/consent") Object consent(Principal p,@RequestBody Request r){return ok(s.consent(p.getName(),Boolean.TRUE.equals(r.accepted)));}
 @PostMapping("/validate") Object validate(Principal p,@RequestBody Request r){s.validate(r.aadhaarNumber);return ok(Map.of("formatValid",true,"syntheticFixture",true));}
 @PostMapping("/send-otp") Object send(Principal p,@RequestBody Request r){return ok(s.send(p.getName(),r.aadhaarNumber));}
 @PostMapping("/resend-otp") Object resend(Principal p,@RequestBody Request r){return ok(s.resend(p.getName(),r.challengeId));}
 @PostMapping("/verify-otp") Object verify(Principal p,@RequestBody Request r){return ok(s.verify(p.getName(),r.challengeId,r.otp));}
 @PostMapping("/fetch-details") Object details(Principal p,@RequestBody Request r){return ok(s.details(p.getName(),r.challengeId));}
 @PostMapping("/confirm") Object confirm(Principal p,@RequestBody Request r){return ok(s.confirm(p.getName(),r.challengeId));}
 @PostMapping("/cancel") Object cancel(Principal p,@RequestBody Request r){return ok(s.cancel(p.getName(),r.challengeId));}
 @GetMapping("/status") Object status(Principal p){return ok(s.status(p.getName()));}
 @GetMapping("/profile") Object profile(Principal p){return ok(s.profile(p.getName()));}
 @ExceptionHandler(ApiError.class) ResponseEntity<?> error(ApiError e){return ResponseEntity.status(e.code.equals("RATE_LIMITED")?429:400).body(Map.of("success",false,"code",e.code,"message",e.getMessage()));}
 @ExceptionHandler(Exception.class) ResponseEntity<?> unknown(Exception e){return ResponseEntity.status(500).body(Map.of("success",false,"code","UNEXPECTED_ERROR","message","Verification request could not be completed."));}
}
