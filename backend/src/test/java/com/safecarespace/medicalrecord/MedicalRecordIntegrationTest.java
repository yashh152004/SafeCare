package com.safecarespace.medicalrecord;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.safecarespace.approval.entity.ApprovalRequest;
import com.safecarespace.approval.repository.ApprovalRequestRepository;
import com.safecarespace.approval.repository.ApprovalVoteRepository;
import com.safecarespace.audit.AuditEntry;
import com.safecarespace.audit.AuditRepository;
import com.safecarespace.common.enums.AccountStatus;
import com.safecarespace.common.enums.UserRole;
import com.safecarespace.connection.Connection;
import com.safecarespace.connection.ConnectionRepository;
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
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.ResultActions;

import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class MedicalRecordIntegrationTest {

    private static final String PASSWORD = "TestPass@2026";
    private static final String RECORDS = "/api/medical-records";
    private static final byte[] PDF = "%PDF-1.4 demo".getBytes(StandardCharsets.UTF_8);

    @Autowired
    private MockMvc mockMvc;
    @Autowired
    private MedicalRecordRepository records;
    @Autowired
    private MedicalRecordFileRepository files;
    @Autowired
    private ConnectionRepository connections;
    @Autowired
    private ApprovalRequestRepository requests;
    @Autowired
    private ApprovalVoteRepository votes;
    @Autowired
    private AuditRepository history;
    @Autowired
    private UserRepository users;
    @Autowired
    private PasswordEncoder passwordEncoder;
    @Autowired
    private ObjectMapper objectMapper;

    private Person rao;
    private Person mehta;
    private Person patientA;
    private Person patientB;
    private List<Person> admins;

    @BeforeEach
    void setUp() throws Exception {
        cleanUp();
        users.deleteAll();
        rao = person("Dr Rao", UserRole.DOCTOR);
        mehta = person("Dr Mehta", UserRole.DOCTOR);
        patientA = person("Patient A", UserRole.PATIENT);
        patientB = person("Patient B", UserRole.PATIENT);
        admins = List.of(person("Admin 1", UserRole.ADMIN), person("Admin 2", UserRole.ADMIN),
                person("Admin 3", UserRole.ADMIN));
        connect(patientA, rao, 1);
        connect(patientA, mehta, 1);
    }

    @AfterEach
    void cleanUp() {
        files.deleteAll();
        records.deleteAll();
        votes.deleteAll();
        requests.deleteAll();
        connections.deleteAll();
        history.deleteAll();
    }

    @Test
    void patientSeesOnlyTheirOwnRecords() throws Exception {
        String id = add(rao, true);
        read(patientA, RECORDS).andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].title").value("Check-up"))
                .andExpect(jsonPath("$[0].details").isEmpty());
        read(patientA, RECORDS + "/" + id).andExpect(status().isOk())
                .andExpect(jsonPath("$.details").value("All fine."));

        read(patientB, RECORDS).andExpect(jsonPath("$.length()").value(0));
        read(patientB, RECORDS + "/" + id).andExpect(status().isNotFound());
        read(admins.get(0), RECORDS + "/" + id).andExpect(status().isForbidden());
        mockMvc.perform(get(RECORDS)).andExpect(status().isUnauthorized());
    }

    @Test
    void doctorCanAddRecordsOnlyForConnectedPatients() throws Exception {
        read(rao, RECORDS + "/patients").andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].fullName").value("Patient A"));
        create(rao, patientB, false).andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("PATIENT_NOT_CONNECTED"));
        create(patientA, patientA, false).andExpect(status().isForbidden());
    }

    @Test
    void onlyTheAuthorCanChangeARecord() throws Exception {
        String id = add(rao, false);
        read(mehta, RECORDS + "/" + id).andExpect(status().isOk())
                .andExpect(jsonPath("$.canEdit").value(false));
        change(mehta, id).andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("NOT_RECORD_AUTHOR"));
        change(patientA, id).andExpect(status().isForbidden());
        change(rao, id).andExpect(status().isOk()).andExpect(jsonPath("$.title").value("New title"));
    }

    @Test
    void restrictedRecordIsHiddenFromOtherDoctors() throws Exception {
        String id = add(rao, true);
        read(rao, RECORDS + "/" + id).andExpect(status().isOk());
        read(mehta, RECORDS).andExpect(jsonPath("$[0].access").value("LOCKED"))
                .andExpect(jsonPath("$[0].doctorName").value("Dr Rao"))
                .andExpect(jsonPath("$[0].title").isEmpty());
        read(mehta, RECORDS + "/" + id).andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("RESTRICTED_RECORD"));
        assertThat(actions(id)).contains("RECORD_ADDED", "RECORD_VIEWED", "ACCESS_REFUSED");
    }

    @Test
    void threeApprovalsOpenTheRecordUntilItExpires() throws Exception {
        String id = add(rao, true);
        ask(mehta, id, " ").andExpect(status().isBadRequest());
        ask(mehta, id, "Emergency care").andExpect(status().isCreated());
        ask(mehta, id, "Again").andExpect(status().isConflict());

        read(admins.get(0), "/api/admin/approvals/pending").andExpect(jsonPath("$.length()").value(0));
        read(admins.get(0), "/api/admin/approvals/access-requests")
                .andExpect(jsonPath("$[0].doctorName").value("Dr Mehta"))
                .andExpect(jsonPath("$[0].patientName").value("Patient A"))
                .andExpect(jsonPath("$[0].accessReason").value("Emergency care"))
                .andExpect(jsonPath("$[0].title").doesNotExist());

        UUID requestId = requests.findAll().get(0).getId();
        vote(admins.get(0), requestId, "APPROVED").andExpect(status().isOk());
        vote(admins.get(1), requestId, "APPROVED").andExpect(status().isOk());
        read(mehta, RECORDS + "/" + id).andExpect(status().isForbidden());
        vote(admins.get(2), requestId, "APPROVED").andExpect(status().isOk());
        read(mehta, RECORDS + "/" + id).andExpect(status().isOk())
                .andExpect(jsonPath("$.details").value("All fine."))
                .andExpect(jsonPath("$.accessUntil").isNotEmpty());

        ApprovalRequest request = requests.findById(requestId).orElseThrow();
        assertThat(Duration.between(Instant.now(), request.getExpiresAt())).isBetween(
                Duration.ofHours(23), Duration.ofHours(24));
        request.setExpiresAt(Instant.now().minusSeconds(1));
        requests.save(request);
        read(mehta, RECORDS + "/" + id).andExpect(status().isForbidden());
        assertThat(actions(id)).contains("ACCESS_REQUESTED", "ACCESS_EXPIRED");
        ask(mehta, id, "Still needed").andExpect(status().isCreated());
    }

    @Test
    void rejectionClosesTheRequestButNotTheDoctorsAccount() throws Exception {
        String id = add(rao, true);
        ask(mehta, id, "Please").andExpect(status().isCreated());
        vote(admins.get(0), requests.findAll().get(0).getId(), "REJECTED").andExpect(status().isOk());

        assertThat(users.findById(mehta.id()).orElseThrow().getAccountStatus()).isEqualTo(AccountStatus.ACTIVE);
        read(mehta, RECORDS).andExpect(status().isOk())
                .andExpect(jsonPath("$[0].access").value("LOCKED"))
                .andExpect(jsonPath("$[0].rejectionReason").value("Test reason"));
    }

    @Test
    void endingTheConnectionEndsAccessEvenAfterConnectingAgain() throws Exception {
        String normal = add(rao, false);
        String restricted = add(rao, true);
        ask(mehta, restricted, "Please").andExpect(status().isCreated());
        UUID requestId = requests.findAll().get(0).getId();
        for (Person admin : admins) {
            vote(admin, requestId, "APPROVED").andExpect(status().isOk());
        }
        read(mehta, RECORDS + "/" + restricted).andExpect(status().isOk());

        Connection connection = connections.findByDoctorIdOrderByCreatedAtDesc(mehta.id()).get(0);
        connection.end(mehta.id(), "Finished");
        connection = connections.save(connection);
        read(mehta, RECORDS + "/" + normal).andExpect(status().isNotFound());
        read(mehta, RECORDS + "/" + restricted).andExpect(status().isNotFound());
        read(mehta, RECORDS).andExpect(jsonPath("$.length()").value(0));
        read(patientA, RECORDS).andExpect(jsonPath("$.length()").value(2));

        connection.request();
        connection.accept(Instant.now().plus(Duration.ofDays(2)));
        connections.save(connection);
        read(mehta, RECORDS + "/" + normal).andExpect(status().isOk());
        read(mehta, RECORDS + "/" + restricted).andExpect(status().isForbidden());
    }

    @Test
    void filesFollowTheSameRules() throws Exception {
        String id = add(rao, true);
        MvcResult added = upload(rao, id, "scan.pdf", PDF).andExpect(status().isCreated()).andReturn();
        String path = RECORDS + "/" + id + "/files/"
                + objectMapper.readTree(added.getResponse().getContentAsString()).get("id").asText();

        read(patientA, RECORDS + "/" + id).andExpect(jsonPath("$.files[0].fileName").value("scan.pdf"));
        read(patientA, path).andExpect(status().isOk()).andExpect(content().bytes(PDF))
                .andExpect(content().contentType("application/pdf"));
        read(mehta, path).andExpect(status().isForbidden());
        read(patientB, path).andExpect(status().isNotFound());

        upload(rao, id, "fake.pdf", "not a pdf".getBytes(StandardCharsets.UTF_8))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_FILE"));
        upload(mehta, id, "scan.pdf", PDF).andExpect(status().isForbidden());
        for (int i = 2; i <= 5; i++) {
            upload(rao, id, "scan" + i + ".pdf", PDF).andExpect(status().isCreated());
        }
        upload(rao, id, "scan6.pdf", PDF).andExpect(status().isBadRequest());
    }

    // ---- Helpers ----

    private Person person(String name, UserRole role) throws Exception {
        User user = new User();
        user.setFullName(name);
        user.setEmail(name.toLowerCase().replace(" ", ".") + "@test.local");
        user.setPhone("+91 9000000000");
        user.setPasswordHash(passwordEncoder.encode(PASSWORD));
        user.setRole(role);
        user.setAccountStatus(AccountStatus.ACTIVE);
        UUID id = users.save(user).getId();
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\": \"" + user.getEmail() + "\", \"password\": \"" + PASSWORD + "\"}"))
                .andExpect(status().isOk())
                .andReturn();
        return new Person(id, result.getResponse().getCookie("SAFECARE_AUTH"),
                result.getResponse().getCookie("XSRF-TOKEN"));
    }

    private void connect(Person patient, Person doctor, int daysAhead) {
        Connection connection = new Connection(patient.id(), doctor.id());
        connection.accept(Instant.now().plus(Duration.ofDays(daysAhead)));
        connections.save(connection);
    }

    private ResultActions create(Person who, Person patient, boolean restricted) throws Exception {
        return sendJson(who, RECORDS, "{\"patientId\": \"" + patient.id()
                + "\", \"title\": \"Check-up\", \"details\": \"All fine.\", \"restricted\": " + restricted + "}");
    }

    private String add(Person doctor, boolean restricted) throws Exception {
        MvcResult result = create(doctor, patientA, restricted).andExpect(status().isCreated()).andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString()).get("id").asText();
    }

    private ResultActions change(Person who, String id) throws Exception {
        return mockMvc.perform(put(RECORDS + "/" + id)
                .cookie(who.auth(), who.xsrf())
                .header("X-XSRF-TOKEN", who.xsrf().getValue())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"title\": \"New title\", \"details\": \"Changed.\", \"restricted\": false}"));
    }

    private ResultActions ask(Person who, String id, String reason) throws Exception {
        return sendJson(who, RECORDS + "/" + id + "/access-requests", "{\"reason\": \"" + reason + "\"}");
    }

    private ResultActions vote(Person admin, UUID requestId, String decision) throws Exception {
        return sendJson(admin, "/api/admin/approvals/" + requestId + "/vote",
                "{\"decision\": \"" + decision + "\", \"reason\": \"Test reason\"}");
    }

    private ResultActions upload(Person who, String id, String name, byte[] bytes) throws Exception {
        return mockMvc.perform(multipart(RECORDS + "/" + id + "/files")
                .file(new MockMultipartFile("file", name, "application/pdf", bytes))
                .cookie(who.auth(), who.xsrf())
                .header("X-XSRF-TOKEN", who.xsrf().getValue()));
    }

    private ResultActions sendJson(Person who, String path, String json) throws Exception {
        return mockMvc.perform(post(path)
                .cookie(who.auth(), who.xsrf())
                .header("X-XSRF-TOKEN", who.xsrf().getValue())
                .contentType(MediaType.APPLICATION_JSON)
                .content(json));
    }

    private ResultActions read(Person who, String path) throws Exception {
        return mockMvc.perform(get(path).cookie(who.auth()));
    }

    private List<String> actions(String recordId) {
        return history.findByTargetIdOrderByCreatedAtAsc(UUID.fromString(recordId)).stream()
                .map(AuditEntry::getAction)
                .toList();
    }

    private record Person(UUID id, Cookie auth, Cookie xsrf) {
    }
}
