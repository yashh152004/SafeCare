package com.safecarespace.approval;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.safecarespace.approval.repository.ApprovalRequestRepository;
import com.safecarespace.approval.repository.ApprovalVoteRepository;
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
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class DoctorThreeAdminApprovalIntegrationTest {

    private static final byte[] VALID_PNG_BYTES = new byte[]{
            (byte) 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A,
            0x00, 0x00, 0x00, 0x0D, 0x49, 0x48, 0x44, 0x52
    };

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ApprovalRequestRepository approvalRequestRepository;

    @Autowired
    private ApprovalVoteRepository approvalVoteRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private ObjectMapper objectMapper;

    private AdminSession admin1;
    private AdminSession admin2;
    private AdminSession admin3;

    @BeforeEach
    void setUp() throws Exception {
        approvalVoteRepository.deleteAll();
        approvalRequestRepository.deleteAll();
        userRepository.deleteAll();

        admin1 = createAndLoginAdmin("Admin 1", "admin1@test.local", "AdminOne@2026");
        admin2 = createAndLoginAdmin("Admin 2", "admin2@test.local", "AdminTwo@2026");
        admin3 = createAndLoginAdmin("Admin 3", "admin3@test.local", "AdminThree@2026");
    }

    private AdminSession createAndLoginAdmin(String name, String email, String password) throws Exception {
        User admin = new User();
        admin.setFullName(name);
        admin.setEmail(email);
        admin.setPhone("+91 9000000000");
        admin.setPasswordHash(passwordEncoder.encode(password));
        admin.setRole(UserRole.ADMIN);
        admin.setAccountStatus(AccountStatus.ACTIVE);
        userRepository.save(admin);

        MvcResult res = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email": "%s", "password": "%s"}
                                """.formatted(email, password)))
                .andExpect(status().isOk())
                .andReturn();

        return new AdminSession(
                res.getResponse().getCookie("SAFECARE_AUTH"),
                res.getResponse().getCookie("XSRF-TOKEN")
        );
    }

    private void registerDoctor(String email, String licence) throws Exception {
        MockMultipartFile cert = new MockMultipartFile("certificate", "cert.png", "image/png", VALID_PNG_BYTES);
        mockMvc.perform(multipart("/api/auth/register")
                        .file(cert)
                        .param("fullName", "Dr. Maya Kulkarni")
                        .param("email", email)
                        .param("phone", "+91 9811100000")
                        .param("password", "DoctorPass@2026")
                        .param("confirmPassword", "DoctorPass@2026")
                        .param("role", "DOCTOR")
                        .param("registrationNumber", licence)
                        .param("specialisation", "Cardiology")
                        .param("qualification", "MBBS, MD")
                        .param("organisation", "City Heart Hospital"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDING_APPROVAL"));
    }

    @Test
    void doctorRequiresAllThreeAdminApprovalsBeforeLoginIsAllowed() throws Exception {
        registerDoctor("dr.maya@example.com", "MED-2026-100");

        // 0/3: Doctor cannot log in yet
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email": "dr.maya@example.com", "password": "DoctorPass@2026"}
                                """))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("ACCOUNT_PENDING_APPROVAL"));

        // Fetch pending request ID as Admin 1
        MvcResult pendingRes = mockMvc.perform(get("/api/admin/approvals/pending")
                        .cookie(admin1.authCookie()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].applicantEmail").value("dr.maya@example.com"))
                .andExpect(jsonPath("$[0].hasCertificate").value(true))
                .andExpect(jsonPath("$[0].approvalsCount").value(0))
                .andExpect(jsonPath("$[0].requiredApprovals").value(3))
                .andReturn();

        assertThat(pendingRes.getResponse().getHeader("X-XSRF-TOKEN")).isNotBlank();

        JsonNode list = objectMapper.readTree(pendingRes.getResponse().getContentAsString());
        String requestId = list.get(0).get("id").asText();

        // All 3 admins can view the doctor's uploaded certificate privately
        for (AdminSession session : new AdminSession[]{admin1, admin2, admin3}) {
            MvcResult certRes = mockMvc.perform(get("/api/admin/approvals/" + requestId + "/certificate")
                            .cookie(session.authCookie()))
                    .andExpect(status().isOk())
                    .andReturn();
            assertThat(certRes.getResponse().getContentType()).isEqualTo(MediaType.IMAGE_PNG_VALUE);
            assertThat(certRes.getResponse().getContentAsByteArray()).isEqualTo(VALID_PNG_BYTES);
        }

        // Admin 1 approves (1/3) -> still pending
        mockMvc.perform(post("/api/admin/approvals/" + requestId + "/vote")
                        .cookie(admin1.authCookie(), admin1.xsrfCookie())
                        .header("X-XSRF-TOKEN", admin1.xsrfCookie().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"decision": "APPROVED"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.approvalsCount").value(1))
                .andExpect(jsonPath("$.status").value("PENDING"));

        // Admin 1 cannot vote twice
        mockMvc.perform(post("/api/admin/approvals/" + requestId + "/vote")
                        .cookie(admin1.authCookie(), admin1.xsrfCookie())
                        .header("X-XSRF-TOKEN", admin1.xsrfCookie().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"decision": "APPROVED"}
                                """))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("DUPLICATE_VOTE"));

        // Admin 2 approves (2/3) -> Doctor STILL cannot log in
        mockMvc.perform(post("/api/admin/approvals/" + requestId + "/vote")
                        .cookie(admin2.authCookie(), admin2.xsrfCookie())
                        .header("X-XSRF-TOKEN", admin2.xsrfCookie().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"decision": "APPROVED"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.approvalsCount").value(2))
                .andExpect(jsonPath("$.status").value("PENDING"));

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email": "dr.maya@example.com", "password": "DoctorPass@2026"}
                                """))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("ACCOUNT_PENDING_APPROVAL"));

        // Admin 3 approves (3/3) -> Doctor becomes ACTIVE and can log in!
        mockMvc.perform(post("/api/admin/approvals/" + requestId + "/vote")
                        .cookie(admin3.authCookie(), admin3.xsrfCookie())
                        .header("X-XSRF-TOKEN", admin3.xsrfCookie().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"decision": "APPROVED"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.approvalsCount").value(3))
                .andExpect(jsonPath("$.status").value("APPROVED"))
                .andExpect(jsonPath("$.applicantAccountStatus").value("ACTIVE"));

        MvcResult doctorLogin = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email": "dr.maya@example.com", "password": "DoctorPass@2026"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.role").value("DOCTOR"))
                .andExpect(jsonPath("$.user.accountStatus").value("ACTIVE"))
                .andReturn();

        Cookie doctorCookie = doctorLogin.getResponse().getCookie("SAFECARE_AUTH");
        assertThat(doctorCookie).isNotNull();

        // Doctor can access doctor dashboard, but NOT admin approval endpoints
        mockMvc.perform(get("/api/doctor/dashboard").cookie(doctorCookie))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/admin/approvals/pending").cookie(doctorCookie))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/admin/approvals/" + requestId + "/certificate").cookie(doctorCookie))
                .andExpect(status().isForbidden());
    }

    @Test
    void singleAdminRejectionRequiresReasonAndImmediatelyBlocksDoctor() throws Exception {
        registerDoctor("dr.reject@example.com", "MED-2026-999");

        MvcResult pendingRes = mockMvc.perform(get("/api/admin/approvals/pending")
                        .cookie(admin1.authCookie()))
                .andExpect(status().isOk())
                .andReturn();
        String requestId = objectMapper.readTree(pendingRes.getResponse().getContentAsString())
                .get(0).get("id").asText();

        // Reject without reason -> 400
        mockMvc.perform(post("/api/admin/approvals/" + requestId + "/vote")
                        .cookie(admin1.authCookie(), admin1.xsrfCookie())
                        .header("X-XSRF-TOKEN", admin1.xsrfCookie().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"decision": "REJECTED", "reason": "   "}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("REJECTION_REASON_REQUIRED"));

        // Reject with reason -> immediately REJECTED
        mockMvc.perform(post("/api/admin/approvals/" + requestId + "/vote")
                        .cookie(admin1.authCookie(), admin1.xsrfCookie())
                        .header("X-XSRF-TOKEN", admin1.xsrfCookie().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"decision": "REJECTED", "reason": "Certificate licence number mismatch"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("REJECTED"))
                .andExpect(jsonPath("$.rejectionReason").value("Certificate licence number mismatch"));

        // Doctor cannot log in
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email": "dr.reject@example.com", "password": "DoctorPass@2026"}
                                """))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("ACCOUNT_REJECTED"));

        // Appears in approval history
        mockMvc.perform(get("/api/admin/approvals/history").cookie(admin2.authCookie()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].applicantEmail").value("dr.reject@example.com"))
                .andExpect(jsonPath("$[0].status").value("REJECTED"))
                .andExpect(jsonPath("$[0].rejectionReason").value("Certificate licence number mismatch"));
    }

    private record AdminSession(Cookie authCookie, Cookie xsrfCookie) {
    }
}
