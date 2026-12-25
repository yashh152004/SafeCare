package com.safecarespace.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.safecarespace.common.dto.ApiErrorResponse;
import com.safecarespace.common.enums.AccountStatus;
import com.safecarespace.user.entity.User;
import com.safecarespace.user.repository.UserRepository;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Optional;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final AuthCookieService authCookieService;
    private final JwtService jwtService;
    private final TokenRevocationService tokenRevocationService;
    private final UserRepository userRepository;
    private final ObjectMapper objectMapper;

    public JwtAuthenticationFilter(
            AuthCookieService authCookieService,
            JwtService jwtService,
            TokenRevocationService tokenRevocationService,
            UserRepository userRepository,
            ObjectMapper objectMapper
    ) {
        this.authCookieService = authCookieService;
        this.jwtService = jwtService;
        this.tokenRevocationService = tokenRevocationService;
        this.userRepository = userRepository;
        this.objectMapper = objectMapper;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {

        Optional<String> tokenOpt = authCookieService.extractToken(request);
        if (tokenOpt.isPresent() && SecurityContextHolder.getContext().getAuthentication() == null) {
            try {
                JwtService.ParsedJwt parsed = jwtService.parseAndValidate(tokenOpt.get());

                if (!tokenRevocationService.isRevoked(parsed.tokenId())) {
                    Optional<User> userOpt = userRepository.findById(parsed.userId());
                    if (userOpt.isPresent()) {
                        User user = userOpt.get();

                        // Enforce server-side account status check on every request so status changes
                        // (PENDING_APPROVAL, REJECTED, SUSPENDED) take effect immediately.
                        if (user.getAccountStatus() != AccountStatus.ACTIVE) {
                            SecurityContextHolder.clearContext();
                            writeForbiddenInactiveAccount(response, user.getAccountStatus());
                            return;
                        }

                        // Always load authoritative role from database and ensure JWT role matches.
                        if (user.getRole() == parsed.role()) {
                            AuthenticatedUserPrincipal principal = new AuthenticatedUserPrincipal(
                                    user.getId(),
                                    user.getEmail(),
                                    user.getRole()
                            );
                            UsernamePasswordAuthenticationToken authentication =
                                    new UsernamePasswordAuthenticationToken(
                                            principal,
                                            null,
                                            principal.getAuthorities()
                                    );
                            authentication.setDetails(
                                    new WebAuthenticationDetailsSource().buildDetails(request)
                            );
                            SecurityContextHolder.getContext().setAuthentication(authentication);
                        }
                    }
                }
            } catch (JwtException | IllegalArgumentException ex) {
                // Invalid or expired JWT: leave SecurityContext unauthenticated so EntryPoint returns 401
                SecurityContextHolder.clearContext();
            }
        }

        filterChain.doFilter(request, response);
    }

    private void writeForbiddenInactiveAccount(
            HttpServletResponse response,
            AccountStatus status
    ) throws IOException {
        String code;
        String message;
        if (status == AccountStatus.PENDING_APPROVAL) {
            code = "ACCOUNT_PENDING_APPROVAL";
            message = "Your account is awaiting administrator approval and cannot access protected resources.";
        } else if (status == AccountStatus.SUSPENDED) {
            code = "ACCOUNT_SUSPENDED";
            message = "Your account is suspended and cannot access protected resources.";
        } else {
            code = "ACCOUNT_REJECTED";
            message = "Your account is not active and cannot access protected resources.";
        }

        response.setStatus(HttpStatus.FORBIDDEN.value());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        objectMapper.writeValue(
                response.getOutputStream(),
                ApiErrorResponse.of(HttpStatus.FORBIDDEN.value(), code, message)
        );
    }
}
