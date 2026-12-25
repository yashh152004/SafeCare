package com.safecarespace.security;

import com.safecarespace.common.enums.AccountStatus;
import com.safecarespace.user.entity.User;
import com.safecarespace.user.repository.UserRepository;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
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

    public JwtAuthenticationFilter(
            AuthCookieService authCookieService,
            JwtService jwtService,
            TokenRevocationService tokenRevocationService,
            UserRepository userRepository
    ) {
        this.authCookieService = authCookieService;
        this.jwtService = jwtService;
        this.tokenRevocationService = tokenRevocationService;
        this.userRepository = userRepository;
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
                        // Enforce server-side account status check on every authenticated request
                        if (user.getAccountStatus() == AccountStatus.ACTIVE
                                && user.getRole() == parsed.role()) {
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
}
