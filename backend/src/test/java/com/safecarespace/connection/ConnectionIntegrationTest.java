package com.safecarespace.connection;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.safecarespace.approval.repository.ApprovalRequestRepository;
import com.safecarespace.approval.repository.ApprovalVoteRepository;
import com.safecarespace.common.enums.AccountStatus;
import com.safecarespace.common.enums.UserRole;
import com.safecarespace.user.entity.User;
import com.safecarespace.user.repository.UserRepository;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.AfterEach;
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
import org.springframework.test.web.servlet.ResultActions;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ConnectionIntegrationTest {

    private static final String PASSWORD = "TestPass@2026";
    private static final ZoneId INDIA = ZoneId.of("Asia/Kolkata");
    private static final DateTimeFormatter FORMAT = DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm");

    @Autowired
    private MockMvc mockMvc;
    @Autowired
    private ConnectionRepository connections;
    @Autowired
    private UserRepository users;
    @Autowired
    private ApprovalRequestRepository approvalRequests;
    @Autowired
    private ApprovalVoteRepository approvalVotes;
    @Autowired
    private PasswordEncoder passwordEncoder;
    @Autowired
    private ObjectMapper objectMapper;

    private UUID raoId;
    private UUID senId;
    private Session patientA;
    private Session patientB;
    private Session rao;
    private Session mehta;
    private Session officer;

    @BeforeEach
    void setUp() throws Exception {
        connections.deleteAll();
        approvalVotes.deleteAll();
        approvalRequests.deleteAll();
        users.deleteAll();

        raoId = addUser("Dr Rao", "rao@test.local", UserRole.DOCTOR, AccountStatus.ACTIVE, "Radiology");
        addUser("Dr Mehta", "mehta@test.local", UserRole.DOCTOR, AccountStatus.ACTIVE, "Cardiology");
        senId = addUser("Dr Sen", "sen@test.local", UserRole.DOCTOR, AccountStatus.PENDING_APPROVAL, "Radiology");
        addUser("Patient A", "a@test.local", UserRole.PATIENT, AccountStatus.ACTIVE, null);
        addUser("Patient B", "b@test.local", UserRole.PATIENT, AccountStatus.ACTIVE, null);
        addUser("Officer", "officer@test.local", UserRole.SAFETY_OFFICER, AccountStatus.ACTIVE, null);

        patientA = login("a@test.local");
        patientB = login("b@test.local");
        rao = login("rao@test.local");
        mehta = login("mehta@test.local");
        officer = login("officer@test.local");
    }

    @AfterEach
    void cleanUp() {
        connections.deleteAll();
    }

    @Test
    void searchShowsOnlyApprovedDoctorsWithoutContactDetails() throws Exception {
        read(patientA, "/api/connections/doctors")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].fullName").value("Dr Mehta"))
                .andExpect(jsonPath("$[0].email").doesNotExist())
                .andExpect(jsonPath("$[0].phone").doesNotExist());

        read(patientA, "/api/connections/doctors?query=RADIO")
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].fullName").value("Dr Rao"));
    }

    @Test
    void acceptedPatientSeesTheAppointment() throws Exception {
        String id = request(patientA);
        read(patientA, "/api/connections/me").andExpect(jsonPath("$[0].status").value("PENDING"));
        read(rao, "/api/connections/me").andExpect(jsonPath("$[0].patientName").value("Patient A"));

        LocalDateTime appointment = inDays(3);
        accept(rao, id, appointment).andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ACCEPTED"));

        read(patientA, "/api/connections/me")
                .andExpect(jsonPath("$[0].doctorName").value("Dr Rao"))
                .andExpect(jsonPath("$[0].status").value("ACCEPTED"))
                .andExpect(jsonPath("$[0].appointmentAt").value(utc(appointment)));

        LocalDateTime later = inDays(5);
        change(rao, id, "appointment", "{\"appointmentAt\": \"" + FORMAT.format(later) + "\"}")
                .andExpect(status().isOk());
        read(patientA, "/api/connections/me")
                .andExpect(jsonPath("$[0].appointmentAt").value(utc(later)));
    }

    @Test
    void acceptingNeedsAFutureDateAndTime() throws Exception {
        String id = request(patientA);
        change(rao, id, "decision", "{\"decision\": \"ACCEPTED\"}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_APPOINTMENT"));
        accept(rao, id, inDays(-1))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_APPOINTMENT"));
        read(patientA, "/api/connections/me").andExpect(jsonPath("$[0].status").value("PENDING"));
    }

    @Test
    void doctorCannotGiveTwoPatientsTheSameTime() throws Exception {
        LocalDateTime appointment = inDays(3);
        accept(rao, request(patientA), appointment).andExpect(status().isOk());
        String second = request(patientB);
        accept(rao, second, appointment)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("APPOINTMENT_TAKEN"));
        accept(rao, second, appointment.plusMinutes(30)).andExpect(status().isOk());
    }

    @Test
    void duplicateRequestIsBlockedButPatientCanAskAgainAfterRejection() throws Exception {
        String id = request(patientA);
        send(patientA, raoId).andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("REQUEST_ALREADY_SENT"));

        change(rao, id, "decision", "{\"decision\": \"REJECTED\"}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("REJECTED"));
        send(patientA, raoId).andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDING"));

        accept(rao, id, inDays(3)).andExpect(status().isOk());
        send(patientA, raoId).andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("ALREADY_CONNECTED"));
    }

    @Test
    void unapprovedDoctorCannotBeRequested() throws Exception {
        send(patientA, senId).andExpect(status().isNotFound());
    }

    @Test
    void eitherSideCanEndWithAReasonAndTheAppointmentIsCancelled() throws Exception {
        String id = request(patientA);
        accept(rao, id, inDays(3)).andExpect(status().isOk());

        change(patientA, id, "end", "{\"reason\": \"  \"}").andExpect(status().isBadRequest());
        change(patientA, id, "end", "{\"reason\": \"Moving to another city\"}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ENDED"))
                .andExpect(jsonPath("$.endedBy").value("PATIENT"));
        read(rao, "/api/connections/me")
                .andExpect(jsonPath("$[0].endReason").value("Moving to another city"))
                .andExpect(jsonPath("$[0].appointmentAt").isEmpty());

        send(patientA, raoId).andExpect(status().isCreated());
        accept(rao, id, inDays(4)).andExpect(status().isOk());
        change(rao, id, "end", "{\"reason\": \"Treatment finished\"}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.endedBy").value("DOCTOR"));
    }

    @Test
    void otherPeopleCannotSeeOrChangeAConnection() throws Exception {
        String id = request(patientA);
        accept(mehta, id, inDays(3)).andExpect(status().isNotFound());
        accept(patientA, id, inDays(3)).andExpect(status().isForbidden());

        accept(rao, id, inDays(3)).andExpect(status().isOk());
        change(patientB, id, "end", "{\"reason\": \"x\"}").andExpect(status().isNotFound());
        read(patientB, "/api/connections/me").andExpect(jsonPath("$.length()").value(0));
        read(mehta, "/api/connections/me").andExpect(jsonPath("$.length()").value(0));

        read(officer, "/api/connections/me").andExpect(status().isForbidden());
        read(rao, "/api/connections/doctors").andExpect(status().isForbidden());
        send(rao, raoId).andExpect(status().isForbidden());
        mockMvc.perform(get("/api/connections/me")).andExpect(status().isUnauthorized());
    }

    private UUID addUser(String name, String email, UserRole role, AccountStatus accountStatus,
                         String specialisation) {
        User user = new User();
        user.setFullName(name);
        user.setEmail(email);
        user.setPhone("+91 9000000000");
        user.setPasswordHash(passwordEncoder.encode(PASSWORD));
        user.setRole(role);
        user.setAccountStatus(accountStatus);
        user.setSpecialisation(specialisation);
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

    private ResultActions read(Session who, String path) throws Exception {
        return mockMvc.perform(get(path).cookie(who.auth()));
    }

    private ResultActions send(Session who, UUID doctorId) throws Exception {
        return mockMvc.perform(post("/api/connections/requests")
                .cookie(who.auth(), who.xsrf())
                .header("X-XSRF-TOKEN", who.xsrf().getValue())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"doctorId\": \"" + doctorId + "\"}"));
    }

    private String request(Session patient) throws Exception {
        MvcResult result = send(patient, raoId).andExpect(status().isCreated()).andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString()).get("id").asText();
    }

    private ResultActions change(Session who, String id, String action, String json) throws Exception {
        return mockMvc.perform(patch("/api/connections/" + id + "/" + action)
                .cookie(who.auth(), who.xsrf())
                .header("X-XSRF-TOKEN", who.xsrf().getValue())
                .contentType(MediaType.APPLICATION_JSON)
                .content(json));
    }

    private ResultActions accept(Session who, String id, LocalDateTime appointment) throws Exception {
        return change(who, id, "decision",
                "{\"decision\": \"ACCEPTED\", \"appointmentAt\": \"" + FORMAT.format(appointment) + "\"}");
    }

    private static LocalDateTime inDays(int days) {
        return LocalDateTime.now(INDIA).plusDays(days).withHour(10).withMinute(30).withSecond(0).withNano(0);
    }

    private static String utc(LocalDateTime indianTime) {
        return indianTime.atZone(INDIA).toInstant().toString();
    }

    private record Session(Cookie auth, Cookie xsrf) {
    }
}
