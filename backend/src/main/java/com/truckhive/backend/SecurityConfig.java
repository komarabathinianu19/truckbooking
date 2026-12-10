
package com.truckhive.backend;

import java.util.*;
import java.io.IOException;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.env.Environment;

import org.springframework.http.HttpMethod;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;

import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.filter.OncePerRequestFilter;

@Configuration
public class SecurityConfig {

    @Bean
    SecurityFilterChain security(

        HttpSecurity http,

        CustomerJwtService jwtService,

        CustomerAuthService authService,

        @Value("${aadhaar.enabled}")
        boolean enabled,

        @Value("${aadhaar.mode}")
        String mode,

        @Value("${aadhaar.key}")
        String key,

        @Value("${aadhaar.origins}")
        String origins,

        Environment env

    ) throws Exception {

        // Allow only controlled mock development mode.
        // Real Aadhaar authentication is not enabled.

        boolean production = Arrays.stream(
            env.getActiveProfiles()
        ).anyMatch(profile ->
            profile.equalsIgnoreCase("prod") ||
            profile.equalsIgnoreCase("production")
        );

        if (
            !enabled ||
            !"mock".equalsIgnoreCase(mode) ||
            production ||
            key == null ||
            key.isBlank() ||
            key.startsWith("REPLACE")
        ) {

            throw new IllegalStateException(
                "Mock Aadhaar mode requires a configured " +
                "provider key. Production mode is disabled."
            );
        }

        // CORS configuration

        CorsConfiguration cors =
            new CorsConfiguration();

        cors.setAllowedOrigins(

            Arrays.stream(origins.split(","))

                .map(String::trim)

                .filter(origin -> !origin.isBlank())

                .toList()
        );

        cors.setAllowedMethods(

            List.of(
                "GET",
                "POST",
                "OPTIONS"
            )
        );

        cors.setAllowedHeaders(

            List.of(
                "Authorization",
                "Content-Type",
                "Accept"
            )
        );

        cors.setAllowCredentials(false);

        cors.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource corsSource =
            new UrlBasedCorsConfigurationSource();

        corsSource.registerCorsConfiguration(
            "/**",
            cors
        );

        return http

            // Authentication uses bearer tokens,
            // not browser authentication cookies.

            .csrf(csrf -> csrf.disable())

            .cors(corsConfig ->
                corsConfig.configurationSource(corsSource)
            )

            .formLogin(form -> form.disable())

            .httpBasic(basic -> basic.disable())

            .logout(logout -> logout.disable())

            .requestCache(cache -> cache.disable())

            // Stateless customer authentication.

            .sessionManagement(session ->

                session.sessionCreationPolicy(
                    SessionCreationPolicy.STATELESS
                )
            )

            // API authorization rules.

            .authorizeHttpRequests(auth -> auth

                .requestMatchers(
                    HttpMethod.OPTIONS,
                    "/**"
                )
                .permitAll()

                .requestMatchers(
                    HttpMethod.GET,
                    "/actuator/health"
                )
                .permitAll()

                // Registration and login.

                .requestMatchers(
                    HttpMethod.POST,
                    "/api/v1/auth/send-otp",
                    "/api/v1/auth/verify-otp",
                    "/api/v1/auth/refresh"
                )
                .permitAll()

                // Authenticated customer account APIs.

                .requestMatchers(
                    "/api/v1/auth/me",
                    "/api/v1/auth/logout"
                )
                .hasRole("CUSTOMER")

                // Aadhaar verification APIs require
                // individual customer authentication.

                .requestMatchers(
                    "/api/v1/identity/aadhaar/**"
                )
                .hasRole("CUSTOMER")

                // Deny unknown endpoints by default.

                .anyRequest()
                .denyAll()

            )

            // Standard unauthorized responses.

            .exceptionHandling(errors -> errors

                .authenticationEntryPoint(

                    (request, response, exception) -> {

                        response.setStatus(401);

                        response.setContentType(
                            "application/json"
                        );

                        response.setCharacterEncoding(
                            "UTF-8"
                        );

                        response.setHeader(
                            "Cache-Control",
                            "no-store"
                        );

                        response.getWriter().write(
                            """
                            {
                              "success": false,
                              "code": "UNAUTHORIZED",
                              "message": "Customer authentication required."
                            }
                            """
                        );
                    }
                )

                .accessDeniedHandler(

                    (request, response, exception) -> {

                        response.setStatus(403);

                        response.setContentType(
                            "application/json"
                        );

                        response.setCharacterEncoding(
                            "UTF-8"
                        );

                        response.setHeader(
                            "Cache-Control",
                            "no-store"
                        );

                        response.getWriter().write(
                            """
                            {
                              "success": false,
                              "code": "ACCESS_DENIED",
                              "message": "Access is not permitted."
                            }
                            """
                        );
                    }
                )
            )

            // Validate individual JWT access tokens.

            .addFilterBefore(

                new OncePerRequestFilter() {

                    @Override
                    protected boolean shouldNotFilter(
                        HttpServletRequest request
                    ) {

                        String path =
                            request.getServletPath();

                        String method =
                            request.getMethod();

                        if ("OPTIONS".equals(method)) {
                            return true;
                        }

                        if (
                            "GET".equals(method) &&
                            "/actuator/health".equals(path)
                        ) {
                            return true;
                        }

                        return "POST".equals(method) &&
                            Set.of(
                                "/api/v1/auth/send-otp",
                                "/api/v1/auth/verify-otp",
                                "/api/v1/auth/refresh"
                            ).contains(path);
                    }

                    @Override
                    protected void doFilterInternal(

                        HttpServletRequest request,

                        HttpServletResponse response,

                        FilterChain chain

                    ) throws ServletException, IOException {

                        String header =
                            request.getHeader(
                                "Authorization"
                            );

                        if (
                            header != null &&
                            header.startsWith("Bearer ")
                        ) {

                            String token =
                                header.substring(7).trim();

                            try {

                                Jwt jwt =
                                    jwtService
                                        .validateAccessToken(
                                            token
                                        );

                                String customerId =
                                    jwt.getSubject();

                                // Verify that the customer
                                // exists and remains active.

                                if (
                                    authService
                                        .isActiveCustomer(
                                            customerId
                                        )
                                ) {

                                    var authentication =
                                        new UsernamePasswordAuthenticationToken(

                                            customerId,

                                            null,

                                            List.of(
                                                new SimpleGrantedAuthority(
                                                    "ROLE_CUSTOMER"
                                                )
                                            )
                                        );

                                    authentication.setDetails(

                                        new WebAuthenticationDetailsSource()
                                            .buildDetails(request)
                                    );

                                    var context =
                                        SecurityContextHolder
                                            .createEmptyContext();

                                    context.setAuthentication(
                                        authentication
                                    );

                                    SecurityContextHolder
                                        .setContext(context);

                                } else {

                                    SecurityContextHolder
                                        .clearContext();
                                }

                            } catch (
                                JwtException |
                                IllegalArgumentException exception
                            ) {

                                SecurityContextHolder
                                    .clearContext();
                            }
                        }

                        chain.doFilter(
                            request,
                            response
                        );
                    }

                },

                UsernamePasswordAuthenticationFilter.class

            )

            .build();
    }
}
