package com.safecarespace.radiation;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.safecarespace.approval.repository.ApprovalRequestRepository;
import com.safecarespace.approval.repository.ApprovalVoteRepository;
import com.safecarespace.common.enums.AccountStatus;
import com.safecarespace.common.enums.UserRole;
import com.safecarespace.user.entity.User;
import com.safecarespace.user.repository.UserRepository;
import jakarta.servlet.http.Cookie;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.UUID;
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
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class DoseCorrectionIntegrationTest {

    private static final String PASSWORD = "TestPass@2026";

    @Autowired
    private MockMvc mockMvc;
    @Autowired
    private UserRepository users;
    @Autowired
    private DoseReadingRepository readings;
    @Autowired
    private DoseChangeRepository changes;
    @Autowired
    private ApprovalRequestRepository approvalRequests;
    @Autowired
    private ApprovalVoteRepository approvalVotes;
    @Autowired
    private PasswordEncoder passwordEncoder;
    @Autowired
    private ObjectMapper objectMapper;

    private UUID doctorId;
    private Session officer;
    private Session doctor;

    @BeforeEach
    void setUp() throws Exception {
        changes.deleteAll();
        readings.deleteAll();
        approvalVotes.deleteAll();
        approvalRequests.deleteAll();
        users.deleteAll();
        doctorId = addUser("Dr Test", "dose.doctor@test.local", UserRole.DOCTOR);
        addUser("Officer", "dose.officer@test.local", UserRole.SAFETY_OFFICER);
        officer = login("dose.officer@test.local");
        doctor = login("dose.doctor@test.local");
    }

    @Test
    void officerCorrectsAndDeletesAReadingAndBothAreRecorded() throws Exception {
        String id = addReading("25");

        send(officer, put("/api/doses/" + id), correction("5"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.personName").value("Dr Test"));
        read(doctor, "/api/doses/me").andExpect(jsonPath("$.status").value("GREEN"));

        send(officer, delete("/api/doses/" + id), "").andExpect(status().isNoContent());
        read(officer, "/api/doses/all").andExpect(jsonPath("$.length()").value(0));
        read(officer, "/api/doses/changes")
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].changedBy").value("Officer"));
    }

    @Test
    void doctorCannotChangeReadingsOrSeeOtherPeople() throws Exception {
        String id = addReading("10");

        send(doctor, put("/api/doses/" + id), correction("1")).andExpect(status().isForbidden());
        send(doctor, delete("/api/doses/" + id), "").andExpect(status().isForbidden());
        read(doctor, "/api/doses/all").andExpect(status().isForbidden());
        read(doctor, "/api/doses/changes").andExpect(status().isForbidden());
        read(doctor, "/api/doses/me").andExpect(jsonPath("$.readings.length()").value(1));
    }

    private String today() {
        return LocalDate.now(ZoneId.of("Asia/Kolkata")).toString();
    }

    private String correction(String amount) {
        return "{\"amountMsv\": " + amount + ", \"readingDate\": \"" + today() + "\"}";
    }

    private String addReading(String amount) throws Exception {
        String body = "{\"personId\": \"" + doctorId + "\", \"amountMsv\": " + amount
                + ", \"readingDate\": \"" + today() + "\"}";
        MvcResult result = send(officer, post("/api/doses"), body)
                .andExpect(status().isCreated())
                .andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString()).get("id").asText();
    }

    private org.springframework.test.web.servlet.ResultActions read(Session who, String path)
            throws Exception {
        return mockMvc.perform(get(path).cookie(who.auth()));
    }

    private org.springframework.test.web.servlet.ResultActions send(
            Session who, MockHttpServletRequestBuilder request, String json) throws Exception {
        return mockMvc.perform(request
                .cookie(who.auth(), who.xsrf())
                .header("X-XSRF-TOKEN", who.xsrf().getValue())
                .contentType(MediaType.APPLICATION_JSON)
                .content(json));
    }

    private UUID addUser(String name, String email, UserRole role) {
        User user = new User();
        user.setFullName(name);
        user.setEmail(email);
        user.setPhone("+91 9000000000");
        user.setPasswordHash(passwordEncoder.encode(PASSWORD));
        user.setRole(role);
        user.setAccountStatus(AccountStatus.ACTIVE);
        return users.save(user).getId();
    }

    private Session login(String email) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\": \"" + email + "\", \"password\": \"" + PASSWORD + "\"}"))
                .andExpect(status().isOk())
                .andReturn();
        return new Session(result.getResponse().getCookie("SAFECARE_AUTH"),
                result.getResponse().getCookie("XSRF-TOKEN"));
    }

    private record Session(Cookie auth, Cookie xsrf) {
    }
}
