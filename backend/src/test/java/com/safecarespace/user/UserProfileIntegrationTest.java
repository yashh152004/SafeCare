package com.safecarespace.user;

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
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.LocalDate;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class UserProfileIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private User activePatient;
    private Cookie authCookie;
    private Cookie xsrfCookie;

    @BeforeEach
    void setUp() throws Exception {
        userRepository.deleteAll();

        User user = new User();
        user.setFullName("Priya Verma");
        user.setEmail("priya.patient@example.com");
        user.setPhone("+91 9876500001");
        user.setPasswordHash(passwordEncoder.encode("InitialPass@2026"));
        user.setRole(UserRole.PATIENT);
        user.setAccountStatus(AccountStatus.ACTIVE);
        user.setDateOfBirth(LocalDate.of(1992, 4, 12));
        user.setGender("Female");
        activePatient = userRepository.save(user);

        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "email": "priya.patient@example.com",
                                  "password": "InitialPass@2026"
                                }
                                """))
                .andExpect(status().isOk())
                .andReturn();

        authCookie = loginResult.getResponse().getCookie("SAFECARE_AUTH");
        xsrfCookie = loginResult.getResponse().getCookie("XSRF-TOKEN");
    }

    @Test
    void retrieveOwnProfileReturnsSafeProfileWithoutPasswordHash() throws Exception {
        mockMvc.perform(get("/api/users/me").cookie(authCookie))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("priya.patient@example.com"))
                .andExpect(jsonPath("$.fullName").value("Priya Verma"))
                .andExpect(jsonPath("$.role").value("PATIENT"))
                .andExpect(jsonPath("$.accountStatus").value("ACTIVE"))
                .andExpect(jsonPath("$.passwordHash").doesNotExist());
    }

    @Test
    void cookieAuthenticatedMutationRequiresCsrfToken() throws Exception {
        mockMvc.perform(put("/api/users/me")
                        .cookie(authCookie, xsrfCookie)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "fullName": "Priya Updated",
                                  "phone": "+91 9876500099"
                                }
                                """))
                .andExpect(status().isForbidden());
    }

    @Test
    void updatePermittedFieldsSucceedsAndCannotChangeRoleOrAccountStatus() throws Exception {
        mockMvc.perform(put("/api/users/me")
                        .cookie(authCookie, xsrfCookie)
                        .header("X-XSRF-TOKEN", xsrfCookie.getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "fullName": "Priya Sharma",
                                  "phone": "+91 9876599999",
                                  "dateOfBirth": "1992-04-12",
                                  "gender": "Female",
                                  "role": "ADMIN",
                                  "accountStatus": "SUSPENDED"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fullName").value("Priya Sharma"))
                .andExpect(jsonPath("$.phone").value("+91 9876599999"))
                .andExpect(jsonPath("$.role").value("PATIENT"))
                .andExpect(jsonPath("$.accountStatus").value("ACTIVE"));

        User reloaded = userRepository.findById(activePatient.getId()).orElseThrow();
        assertThat(reloaded.getRole()).isEqualTo(UserRole.PATIENT);
        assertThat(reloaded.getAccountStatus()).isEqualTo(AccountStatus.ACTIVE);
        assertThat(reloaded.getFullName()).isEqualTo("Priya Sharma");
    }

    @Test
    void changePasswordWithValidCurrentPasswordUpdatesHashAndAllowsNewLogin() throws Exception {
        mockMvc.perform(put("/api/users/me/password")
                        .cookie(authCookie, xsrfCookie)
                        .header("X-XSRF-TOKEN", xsrfCookie.getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "currentPassword": "InitialPass@2026",
                                  "newPassword": "UpdatedPass@2026",
                                  "confirmNewPassword": "UpdatedPass@2026"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Password updated successfully."));

        // Old password now fails
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email": "priya.patient@example.com", "password": "InitialPass@2026"}
                                """))
                .andExpect(status().isUnauthorized());

        // New password succeeds
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email": "priya.patient@example.com", "password": "UpdatedPass@2026"}
                                """))
                .andExpect(status().isOk());
    }

    @Test
    void changePasswordRejectsIncorrectCurrentPassword() throws Exception {
        mockMvc.perform(put("/api/users/me/password")
                        .cookie(authCookie, xsrfCookie)
                        .header("X-XSRF-TOKEN", xsrfCookie.getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "currentPassword": "WrongCurrent@2026",
                                  "newPassword": "UpdatedPass@2026",
                                  "confirmNewPassword": "UpdatedPass@2026"
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_CURRENT_PASSWORD"));
    }
}
