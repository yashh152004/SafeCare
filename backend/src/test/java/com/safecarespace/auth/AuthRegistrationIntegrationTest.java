package com.safecarespace.auth;

import com.safecarespace.common.enums.AccountStatus;
import com.safecarespace.common.enums.UserRole;
import com.safecarespace.user.entity.User;
import com.safecarespace.user.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.cookie;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthRegistrationIntegrationTest {

    // Minimal valid 1x1 PNG header + bytes
    private static final byte[] VALID_PNG_BYTES = new byte[]{
            (byte) 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A,
            0x00, 0x00, 0x00, 0x0D, 0x49, 0x48, 0x44, 0x52
    };

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @BeforeEach
    void cleanDatabase() {
        userRepository.deleteAll();
    }

    @Test
    void validPatientRegistrationHashesPasswordAndSetsPendingApproval() throws Exception {
        mockMvc.perform(multipart("/api/auth/register")
                        .param("fullName", "Asha Nair")
                        .param("email", "Asha.Patient@example.com")
                        .param("phone", "+91 9876543210")
                        .param("password", "SafeCare@2026")
                        .param("confirmPassword", "SafeCare@2026")
                        .param("role", "PATIENT")
                        .param("dateOfBirth", "1994-06-15")
                        .param("gender", "Female"))
                .andExpect(status().isCreated())
                .andExpect(cookie().doesNotExist("SAFECARE_AUTH"))
                .andExpect(jsonPath("$.status").value("PENDING_APPROVAL"))
                .andExpect(jsonPath("$.message").value(
                        "Registration successful. Your account is awaiting administrator approval."
                ));

        User saved = userRepository.findByEmailIgnoreCase("asha.patient@example.com").orElseThrow();
        assertThat(saved.getId()).isNotNull();
        assertThat(saved.getRole()).isEqualTo(UserRole.PATIENT);
        assertThat(saved.getAccountStatus()).isEqualTo(AccountStatus.PENDING_APPROVAL);
        assertThat(saved.getPasswordHash()).isNotEqualTo("SafeCare@2026");
        assertThat(saved.getPasswordHash()).startsWith("$2");
        assertThat(passwordEncoder.matches("SafeCare@2026", saved.getPasswordHash())).isTrue();
    }

    @Test
    void validDoctorRegistrationWithPngCertificateStoresPrivateReference() throws Exception {
        MockMultipartFile cert = new MockMultipartFile(
                "certificate",
                "medical-licence.png",
                "image/png",
                VALID_PNG_BYTES
        );

        mockMvc.perform(multipart("/api/auth/register")
                        .file(cert)
                        .param("fullName", "Dr. Vikram Rao")
                        .param("email", "vikram.doctor@example.com")
                        .param("phone", "+91 9811122233")
                        .param("password", "DoctorPass@2026")
                        .param("confirmPassword", "DoctorPass@2026")
                        .param("role", "DOCTOR")
                        .param("registrationNumber", "MED-2026-881")
                        .param("specialisation", "Radiology")
                        .param("qualification", "MBBS, MD")
                        .param("organisation", "Metro Care Hospital"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDING_APPROVAL"));

        User saved = userRepository.findByEmailIgnoreCase("vikram.doctor@example.com").orElseThrow();
        assertThat(saved.getRole()).isEqualTo(UserRole.DOCTOR);
        assertThat(saved.getAccountStatus()).isEqualTo(AccountStatus.PENDING_APPROVAL);
        assertThat(saved.getCertificateReference()).startsWith("cert:").endsWith(".png");
    }

    @Test
    void validNurseSafetyOfficerAndAstronautRegistrationsSucceed() throws Exception {
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "fullName": "Meera Sen",
                                  "email": "meera.nurse@example.com",
                                  "phone": "+91 9000011111",
                                  "password": "NursePass@2026",
                                  "confirmPassword": "NursePass@2026",
                                  "role": "NURSE",
                                  "registrationNumber": "RN-1002",
                                  "qualification": "BSc Nursing",
                                  "organisation": "City General Hospital"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDING_APPROVAL"));

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "fullName": "Rohan Iyer",
                                  "email": "rohan.safety@example.com",
                                  "phone": "+91 9000022222",
                                  "password": "SafetyPass@2026",
                                  "confirmPassword": "SafetyPass@2026",
                                  "role": "SAFETY_OFFICER",
                                  "registrationNumber": "RSO-440",
                                  "organisation": "National Radiation Safety Unit"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDING_APPROVAL"));

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "fullName": "Kiran Mehta",
                                  "email": "kiran.astro@example.com",
                                  "phone": "+91 9000033333",
                                  "password": "AstroPass@2026",
                                  "confirmPassword": "AstroPass@2026",
                                  "role": "ASTRONAUT",
                                  "registrationNumber": "AST-009",
                                  "organisation": "Orbital Research Programme"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDING_APPROVAL"));
    }

    @Test
    void duplicateEmailIsRejectedWithConflict() throws Exception {
        String body = """
                {
                  "fullName": "Asha Nair",
                  "email": "duplicate@example.com",
                  "phone": "+91 9876543210",
                  "password": "SafeCare@2026",
                  "confirmPassword": "SafeCare@2026",
                  "role": "PATIENT",
                  "dateOfBirth": "1995-02-20"
                }
                """;

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("EMAIL_ALREADY_REGISTERED"));
    }

    @Test
    void adminRegistrationIsRejected() throws Exception {
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "fullName": "Admin Attempt",
                                  "email": "admin.attempt@example.com",
                                  "phone": "+91 9876543210",
                                  "password": "AdminPass@2026",
                                  "confirmPassword": "AdminPass@2026",
                                  "role": "ADMIN"
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("ADMIN_REGISTRATION_FORBIDDEN"));
    }

    @Test
    void invalidRoleIsRejected() throws Exception {
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "fullName": "Invalid Role User",
                                  "email": "invalid.role@example.com",
                                  "phone": "+91 9876543210",
                                  "password": "ValidPass@2026",
                                  "confirmPassword": "ValidPass@2026",
                                  "role": "SUPERUSER"
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_ROLE"));
    }

    @Test
    void missingMandatoryAndRoleSpecificFieldsAreRejected() throws Exception {
        // Missing common mandatory fields
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "email": "not-an-email",
                                  "password": "weak"
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"))
                .andExpect(jsonPath("$.fieldErrors.fullName").exists())
                .andExpect(jsonPath("$.fieldErrors.email").exists())
                .andExpect(jsonPath("$.fieldErrors.password").exists());

        // Patient missing dateOfBirth
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "fullName": "No DOB Patient",
                                  "email": "nodob@example.com",
                                  "phone": "+91 9876543210",
                                  "password": "ValidPass@2026",
                                  "confirmPassword": "ValidPass@2026",
                                  "role": "PATIENT"
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.dateOfBirth").exists());

        // Doctor with invalid certificate format (spoofed PNG content)
        MockMultipartFile spoofed = new MockMultipartFile(
                "certificate",
                "fake.png",
                "image/png",
                "not-a-real-png-file".getBytes()
        );
        mockMvc.perform(multipart("/api/auth/register")
                        .file(spoofed)
                        .param("fullName", "Dr. Fake Cert")
                        .param("email", "fakecert@example.com")
                        .param("phone", "+91 9876543210")
                        .param("password", "DoctorPass@2026")
                        .param("confirmPassword", "DoctorPass@2026")
                        .param("role", "DOCTOR")
                        .param("registrationNumber", "MED-101")
                        .param("specialisation", "General")
                        .param("qualification", "MBBS")
                        .param("organisation", "General Clinic"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_FILE_FORMAT"));

        // Oversized certificate file (> 5 MB)
        byte[] oversized = new byte[5 * 1024 * 1024 + 16];
        System.arraycopy(VALID_PNG_BYTES, 0, oversized, 0, VALID_PNG_BYTES.length);
        MockMultipartFile tooLargeCert = new MockMultipartFile(
                "certificate",
                "huge.png",
                "image/png",
                oversized
        );
        mockMvc.perform(multipart("/api/auth/register")
                        .file(tooLargeCert)
                        .param("fullName", "Dr. Large Cert")
                        .param("email", "largecert@example.com")
                        .param("phone", "+91 9876543210")
                        .param("password", "DoctorPass@2026")
                        .param("confirmPassword", "DoctorPass@2026")
                        .param("role", "DOCTOR")
                        .param("registrationNumber", "MED-102")
                        .param("specialisation", "General")
                        .param("qualification", "MBBS")
                        .param("organisation", "General Clinic"))
                .andExpect(status().isPayloadTooLarge())
                .andExpect(jsonPath("$.code").value("FILE_TOO_LARGE"));
    }
}
