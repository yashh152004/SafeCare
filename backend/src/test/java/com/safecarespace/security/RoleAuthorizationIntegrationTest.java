package com.safecarespace.security;

import com.safecarespace.common.enums.AccountStatus;
import com.safecarespace.common.enums.UserRole;
import com.safecarespace.user.entity.User;
import com.safecarespace.user.repository.UserRepository;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Map;
import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class RoleAuthorizationIntegrationTest {

    private static final Map<UserRole, String> ROLE_DASHBOARD_ENDPOINTS = Map.of(
            UserRole.ADMIN, "/api/admin/dashboard",
            UserRole.PATIENT, "/api/patient/dashboard",
            UserRole.DOCTOR, "/api/doctor/dashboard",
            UserRole.NURSE, "/api/nurse/dashboard",
            UserRole.SAFETY_OFFICER, "/api/safety-officer/dashboard",
            UserRole.ASTRONAUT, "/api/astronaut/dashboard"
    );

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

    private User saveUser(String email, UserRole role, AccountStatus status) {
        User user = new User();
        user.setFullName(role.name() + " User");
        user.setEmail(email);
        user.setPhone("+91 9876543210");
        user.setPasswordHash(passwordEncoder.encode("StrongPass@2026"));
        user.setRole(role);
        user.setAccountStatus(status);
        return userRepository.save(user);
    }

    private Cookie authCookieFor(User user) {
        String jwt = jwtService.generateToken(user.getId(), user.getRole());
        return new Cookie("SAFECARE_AUTH", jwt);
    }

    @Test
    void unauthenticatedRequestsToAllRoleEndpointsReturn401() throws Exception {
        for (String endpoint : ROLE_DASHBOARD_ENDPOINTS.values()) {
            mockMvc.perform(get(endpoint))
                    .andExpect(status().isUnauthorized())
                    .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
        }
    }

    @Test
    void eachActiveRoleCanAccessOnlyItsOwnPermittedDashboardEndpoint() throws Exception {
        for (Map.Entry<UserRole, String> entry : ROLE_DASHBOARD_ENDPOINTS.entrySet()) {
            UserRole currentRole = entry.getKey();
            String ownEndpoint = entry.getValue();
            User user = saveUser(currentRole.name().toLowerCase() + "@example.com", currentRole, AccountStatus.ACTIVE);
            Cookie cookie = authCookieFor(user);

            // Own endpoint succeeds with verified server-side identity
            mockMvc.perform(get(ownEndpoint).cookie(cookie))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.userId").value(user.getId().toString()))
                    .andExpect(jsonPath("$.role").value(currentRole.name()))
                    .andExpect(jsonPath("$.accountStatus").value("ACTIVE"));

            // Every other role's endpoint returns 403 Forbidden
            for (Map.Entry<UserRole, String> other : ROLE_DASHBOARD_ENDPOINTS.entrySet()) {
                if (other.getKey() != currentRole) {
                    mockMvc.perform(get(other.getValue()).cookie(cookie))
                            .andExpect(status().isForbidden())
                            .andExpect(jsonPath("$.code").value("ACCESS_DENIED"));
                }
            }
        }
    }

    @Test
    void crossRoleAccessExplicitlyDeniedWith403() throws Exception {
        User patient = saveUser("patient1@example.com", UserRole.PATIENT, AccountStatus.ACTIVE);
        User nurse = saveUser("nurse1@example.com", UserRole.NURSE, AccountStatus.ACTIVE);
        User doctor = saveUser("doctor1@example.com", UserRole.DOCTOR, AccountStatus.ACTIVE);
        User safetyOfficer = saveUser("safety1@example.com", UserRole.SAFETY_OFFICER, AccountStatus.ACTIVE);
        User astronaut = saveUser("astro1@example.com", UserRole.ASTRONAUT, AccountStatus.ACTIVE);

        // Patient -> Admin
        mockMvc.perform(get("/api/admin/dashboard").cookie(authCookieFor(patient)))
                .andExpect(status().isForbidden());
        // Nurse -> Doctor
        mockMvc.perform(get("/api/doctor/dashboard").cookie(authCookieFor(nurse)))
                .andExpect(status().isForbidden());
        // Doctor -> Patient-only
        mockMvc.perform(get("/api/patient/dashboard").cookie(authCookieFor(doctor)))
                .andExpect(status().isForbidden());
        // Safety Officer -> Astronaut
        mockMvc.perform(get("/api/astronaut/dashboard").cookie(authCookieFor(safetyOfficer)))
                .andExpect(status().isForbidden());
        // Astronaut -> Safety Officer
        mockMvc.perform(get("/api/safety-officer/dashboard").cookie(authCookieFor(astronaut)))
                .andExpect(status().isForbidden());
    }

    @Test
    void pendingAndSuspendedAccountsCannotAccessProtectedApisEvenWithSignedJwt() throws Exception {
        User pendingUser = saveUser("pending.rbac@example.com", UserRole.PATIENT, AccountStatus.PENDING_APPROVAL);
        Cookie pendingCookie = authCookieFor(pendingUser);

        mockMvc.perform(get("/api/patient/dashboard").cookie(pendingCookie))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("ACCOUNT_PENDING_APPROVAL"));

        mockMvc.perform(get("/api/users/me").cookie(pendingCookie))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("ACCOUNT_PENDING_APPROVAL"));

        // Active user becomes suspended after token issuance: subsequent request must be denied immediately
        User doctor = saveUser("suspended.later@example.com", UserRole.DOCTOR, AccountStatus.ACTIVE);
        Cookie doctorCookie = authCookieFor(doctor);

        mockMvc.perform(get("/api/doctor/dashboard").cookie(doctorCookie))
                .andExpect(status().isOk());

        doctor.setAccountStatus(AccountStatus.SUSPENDED);
        userRepository.save(doctor);

        mockMvc.perform(get("/api/doctor/dashboard").cookie(doctorCookie))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("ACCOUNT_SUSPENDED"));
    }

    @Test
    void userCannotImpersonateAnotherRoleViaHeadersOrQueryParams() throws Exception {
        User patient = saveUser("spoof.patient@example.com", UserRole.PATIENT, AccountStatus.ACTIVE);
        Cookie patientCookie = authCookieFor(patient);

        // Attempt to spoof ADMIN role via custom headers and query parameters
        mockMvc.perform(get("/api/admin/dashboard")
                        .cookie(patientCookie)
                        .header("X-User-Role", "ADMIN")
                        .header("X-Roles", "ROLE_ADMIN")
                        .param("role", "ADMIN")
                        .param("userId", UUID.randomUUID().toString()))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("ACCESS_DENIED"));

        // Verify /api/patient/dashboard ignores spoofed userId/role and returns authenticated patient
        mockMvc.perform(get("/api/patient/dashboard")
                        .cookie(patientCookie)
                        .header("X-User-Role", "ADMIN")
                        .param("userId", UUID.randomUUID().toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.userId").value(patient.getId().toString()))
                .andExpect(jsonPath("$.role").value("PATIENT"));
    }
}
