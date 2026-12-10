package com.truckhive.backend;
import java.util.*;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import jakarta.servlet.http.*;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import java.io.IOException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.core.env.Environment;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.web.cors.*;
@Configuration
public class SecurityConfig {
 @Bean SecurityFilterChain security(HttpSecurity http,
  @Value("${aadhaar.tester-id}") String tester,@Value("${aadhaar.tester-token}") String token,
  @Value("${aadhaar.enabled}") boolean enabled,@Value("${aadhaar.mode}") String mode,
  @Value("${aadhaar.key}") String key,@Value("${aadhaar.origins}") String origins,Environment env) throws Exception {
  if(!enabled||!"mock".equals(mode)||Arrays.stream(env.getActiveProfiles()).anyMatch(p->p.equalsIgnoreCase("prod")||p.equalsIgnoreCase("production"))||
     tester.isBlank()||token.length()<32||token.startsWith("REPLACE")||key.isBlank()||key.startsWith("REPLACE"))
    throw new IllegalStateException("Internal mock mode requires a configured tester credential and provider key; production is disabled.");
  CorsConfiguration cors=new CorsConfiguration(); cors.setAllowedOrigins(Arrays.asList(origins.split(",")));
  cors.setAllowedMethods(List.of("GET","POST","OPTIONS"));cors.setAllowedHeaders(List.of("Authorization","Content-Type"));
  UrlBasedCorsConfigurationSource cs=new UrlBasedCorsConfigurationSource();cs.registerCorsConfiguration("/**",cors);
  return http.csrf(c->c.disable()).cors(c->c.configurationSource(cs))
   .sessionManagement(s->s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
   .authorizeHttpRequests(a->a.requestMatchers("/actuator/health","/api/v1/auth/otp/send","/api/v1/auth/otp/verify").permitAll().anyRequest().authenticated())
   .exceptionHandling(e->e.authenticationEntryPoint((req,resp,ex)->{resp.setStatus(401);resp.setContentType("application/json");resp.getWriter().write("{\"success\":false,\"code\":\"UNAUTHORIZED\",\"message\":\"Internal tester authorization required.\"}");}))
   .addFilterBefore(new OncePerRequestFilter(){
    protected void doFilterInternal(HttpServletRequest req,HttpServletResponse resp,FilterChain chain)throws ServletException,IOException{
     String h=req.getHeader("Authorization");
     if(h!=null&&h.startsWith("Bearer ")&&MessageDigest.isEqual(h.substring(7).getBytes(StandardCharsets.UTF_8),token.getBytes(StandardCharsets.UTF_8)))
       SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(tester,null,List.of()));
     chain.doFilter(req,resp);
    }
   },UsernamePasswordAuthenticationFilter.class).build();
 }
}
