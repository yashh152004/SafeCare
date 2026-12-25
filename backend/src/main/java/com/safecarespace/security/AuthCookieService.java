package com.safecarespace.security;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.util.Optional;

@Component
public class AuthCookieService {

    private static final String BEARER_PREFIX = "Bearer ";

    private final SecurityProperties securityProperties;

    public AuthCookieService(SecurityProperties securityProperties) {
        this.securityProperties = securityProperties;
    }

    public ResponseCookie createAuthCookie(String jwt) {
        SecurityProperties.Cookie cookieProps = securityProperties.getCookie();
        long maxAgeSeconds = Math.max(1L, securityProperties.getJwt().getExpirationMs() / 1000L);

        return ResponseCookie.from(cookieProps.getName(), jwt)
                .httpOnly(true)
                .secure(cookieProps.isSecure())
                .sameSite(cookieProps.getSameSite())
                .path("/")
                .maxAge(Duration.ofSeconds(maxAgeSeconds))
                .build();
    }

    public ResponseCookie createClearAuthCookie() {
        SecurityProperties.Cookie cookieProps = securityProperties.getCookie();
        return ResponseCookie.from(cookieProps.getName(), "")
                .httpOnly(true)
                .secure(cookieProps.isSecure())
                .sameSite(cookieProps.getSameSite())
                .path("/")
                .maxAge(Duration.ZERO)
                .build();
    }

    public Optional<String> extractToken(HttpServletRequest request) {
        Optional<String> fromCookie = extractCookieToken(request);
        if (fromCookie.isPresent()) {
            return fromCookie;
        }
        String authHeader = request.getHeader(HttpHeaders.AUTHORIZATION);
        if (authHeader != null && authHeader.startsWith(BEARER_PREFIX)) {
            String token = authHeader.substring(BEARER_PREFIX.length()).trim();
            if (!token.isEmpty()) {
                return Optional.of(token);
            }
        }
        return Optional.empty();
    }

    public Optional<String> extractCookieToken(HttpServletRequest request) {
        Cookie[] cookies = request.getCookies();
        if (cookies == null) {
            return Optional.empty();
        }
        String cookieName = securityProperties.getCookie().getName();
        for (Cookie cookie : cookies) {
            if (cookieName.equals(cookie.getName()) && cookie.getValue() != null && !cookie.getValue().isBlank()) {
                return Optional.of(cookie.getValue().trim());
            }
        }
        return Optional.empty();
    }

    public boolean hasAuthCookie(HttpServletRequest request) {
        return extractCookieToken(request).isPresent();
    }
}
