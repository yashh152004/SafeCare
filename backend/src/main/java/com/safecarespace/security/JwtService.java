package com.safecarespace.security;

import com.safecarespace.common.enums.UserRole;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;
import java.util.UUID;

@Service
public class JwtService {

    public static final String CLAIM_ROLE = "role";

    private final SecurityProperties securityProperties;
    private SecretKey signingKey;

    public JwtService(SecurityProperties securityProperties) {
        this.securityProperties = securityProperties;
    }

    @PostConstruct
    void init() {
        String secret = securityProperties.getJwt().getSecret();
        if (secret == null || secret.isBlank()) {
            throw new IllegalStateException(
                    "JWT_SECRET environment variable must be configured (minimum 32 characters)."
            );
        }
        byte[] keyBytes = secret.getBytes(StandardCharsets.UTF_8);
        if (keyBytes.length < 32) {
            throw new IllegalStateException(
                    "JWT_SECRET must be at least 32 bytes (256 bits) for HS256 signing."
            );
        }
        this.signingKey = Keys.hmacShaKeyFor(keyBytes);
    }

    public String generateToken(UUID userId, UserRole role) {
        return generateTokenWithExpiration(userId, role, securityProperties.getJwt().getExpirationMs());
    }

    public String generateTokenWithExpiration(UUID userId, UserRole role, long expirationMs) {
        Instant now = Instant.now();
        Instant expiry = now.plusMillis(expirationMs);

        // Include only strictly necessary claims: user ID (sub), role, jti, iss, iat, exp
        return Jwts.builder()
                .id(UUID.randomUUID().toString())
                .issuer(securityProperties.getJwt().getIssuer())
                .subject(userId.toString())
                .claim(CLAIM_ROLE, role.name())
                .issuedAt(Date.from(now))
                .expiration(Date.from(expiry))
                .signWith(signingKey)
                .compact();
    }

    public ParsedJwt parseAndValidate(String token) {
        Claims claims = Jwts.parser()
                .verifyWith(signingKey)
                .requireIssuer(securityProperties.getJwt().getIssuer())
                .build()
                .parseSignedClaims(token)
                .getPayload();

        String subject = claims.getSubject();
        String roleClaim = claims.get(CLAIM_ROLE, String.class);
        String tokenId = claims.getId();
        Date expiration = claims.getExpiration();

        if (subject == null || roleClaim == null || tokenId == null || expiration == null) {
            throw new JwtException("JWT is missing required claims.");
        }

        UUID userId;
        UserRole role;
        try {
            userId = UUID.fromString(subject);
            role = UserRole.valueOf(roleClaim);
        } catch (IllegalArgumentException ex) {
            throw new JwtException("JWT contains invalid subject or role claim.", ex);
        }

        return new ParsedJwt(tokenId, userId, role, expiration.toInstant());
    }

    public record ParsedJwt(
            String tokenId,
            UUID userId,
            UserRole role,
            Instant expiresAt
    ) {
    }
}
