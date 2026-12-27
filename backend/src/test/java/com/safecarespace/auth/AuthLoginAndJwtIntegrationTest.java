package com.safecarespace.auth;

import com.safecarespace.common.enums.AccountStatus;
import com.safecarespace.common.enums.UserRole;
import com.safecarespace.security.JwtService;
import com.safecarespace.user.entity.User;
import com.safecarespace.user.repository.UserRepository;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthLoginAndJwtIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtService jwtService;

    @BeforeEach
    void cleanDatabase() {
        userRepository.deleteAll();
    }

    private User createUser(String email, String rawPassword, UserRole role, AccountStatus status) {
        User user = new User();
        user.setFullName("Test User");
        user.setEmail(email);
        user.setPhone("+91 9876543210");
        user.setPasswordHash(passwordEncoder.encode(rawPassword));
        user.setRole(role);
        user.setAccountStatus(status);
        if (role == UserRole.DOCTOR) {
            user.setCertificateReference("cert:private-secret-file.png");
        }
        return userRepository.save(user);
    }

    @Test
    void activeUserLoginIssuesHttpOnlyCookieAndAllowsAuthMe() throws Exception {
        createUser("active.doc@example.com", "ActivePass@2026", UserRole.DOCTOR, AccountStatus.ACTIVE);

        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "email": "active.doc@example.com",
                                  "password": "ActivePass@2026"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.email").value("active.doc@example.com"))
                .andExpect(jsonPath("$.user.role").value("DOCTOR"))
                .andExpect(jsonPath("$.user.accountStatus").value("ACTIVE"))
                .andExpect(jsonPath("$.user.passwordHash").doesNotExist())
                .andExpect(jsonPath("$.user.certificateReference").doesNotExist())
                .andReturn();

        Cookie authCookie = loginResult.getResponse().getCookie("SAFECARE_AUTH");
        assertThat(authCookie).isNotNull();
        assertThat(authCookie.isHttpOnly()).isTrue();

        // Use HttpOnly cookie to call /api/auth/me
        mockMvc.perform(get("/api/auth/me").cookie(authCookie))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("active.doc@example.com"))
                .andExpect(jsonPath("$.role").value("DOCTOR"))
                .andExpect(jsonPath("$.passwordHash").doesNotExist());

        // Logout revokes token so replaying the old cookie is rejected
        Cookie xsrfCookie = loginResult.getResponse().getCookie("XSRF-TOKEN");
        assertThat(xsrfCookie).isNotNull();

        mockMvc.perform(post("/api/auth/logout")
                        .cookie(authCookie, xsrfCookie)
                        .header("X-XSRF-TOKEN", xsrfCookie.getValue()))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/auth/me").cookie(authCookie))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void wrongPasswordAndUnknownEmailReturnIdenticalGenericUnauthorizedError() throws Exception {
        createUser("exists@example.com", "CorrectPass@2026", UserRole.PATIENT, AccountStatus.ACTIVE);

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "email": "exists@example.com",
                                  "password": "WrongPassword@2026"
                                }
                                """))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("INVALID_CREDENTIALS"))
                .andExpect(jsonPath("$.message").value("Invalid email or password."));

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "email": "unknown@example.com",
                                  "password": "WrongPassword@2026"
                                }
                                """))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("INVALID_CREDENTIALS"))
                .andExpect(jsonPath("$.message").value("Invalid email or password."));
    }

    @Test
    void pendingRejectedAndSuspendedUsersCannotLogIn() throws Exception {
        createUser("pending@example.com", "UserPass@2026", UserRole.PATIENT, AccountStatus.PENDING_APPROVAL);
        createUser("rejected@example.com", "UserPass@2026", UserRole.PATIENT, AccountStatus.REJECTED);
        createUser("suspended@example.com", "UserPass@2026", UserRole.PATIENT, AccountStatus.SUSPENDED);

        MvcResult pendingRes = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email": "pending@example.com", "password": "UserPass@2026"}
                                """))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("ACCOUNT_PENDING_APPROVAL"))
                .andReturn();
        assertThat(pendingRes.getResponse().getCookie("SAFECARE_AUTH")).isNull();

        MvcResult rejectedRes = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email": "rejected@example.com", "password": "UserPass@2026"}
                                """))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("ACCOUNT_REJECTED"))
                .andReturn();
        assertThat(rejectedRes.getResponse().getCookie("SAFECARE_AUTH")).isNull();

        MvcResult suspendedRes = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email": "suspended@example.com", "password": "UserPass@2026"}
                                """))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("ACCOUNT_SUSPENDED"))
                .andReturn();
        assertThat(suspendedRes.getResponse().getCookie("SAFECARE_AUTH")).isNull();
    }

    @Test
    void invalidAndExpiredTokensAreRejectedWithUnauthorized() throws Exception {
        User activeUser = createUser("jwt.user@example.com", "JwtPass@2026", UserRole.SAFETY_OFFICER, AccountStatus.ACTIVE);

        // Tampered / invalid token
        mockMvc.perform(get("/api/auth/me")
                        .cookie(new Cookie("SAFECARE_AUTH", "not.a.valid.jwt")))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));

        // Expired token (negative expiry)
        String expiredJwt = jwtService.generateTokenWithExpiration(
                activeUser.getId(),
                activeUser.getRole(),
                -5000L
        );

        mockMvc.perform(get("/api/auth/me")
                        .cookie(new Cookie("SAFECARE_AUTH", expiredJwt)))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
    }
}
