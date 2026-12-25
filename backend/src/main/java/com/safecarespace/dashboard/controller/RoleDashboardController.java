package com.safecarespace.dashboard.controller;

import com.safecarespace.dashboard.dto.DashboardContextResponse;
import com.safecarespace.security.CurrentUserProvider;
import com.safecarespace.user.dto.UserProfileResponse;
import com.safecarespace.user.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Phase 1B Role-Scoped Dashboard Integration Endpoints.
 *
 * Enforces both URL-level SecurityConfig rules and method-level @PreAuthorize checks,
 * always resolving user identity from CurrentUserProvider (Spring SecurityContext).
 * Returns workspace context only—no business logic or fake statistics from Phases 2-6.
 */
@RestController
public class RoleDashboardController {

    private static final String READY_MESSAGE =
            "Your dashboard is ready. Additional modules will be available when their development phases are completed.";

    private final CurrentUserProvider currentUserProvider;
    private final UserService userService;

    public RoleDashboardController(
            CurrentUserProvider currentUserProvider,
            UserService userService
    ) {
        this.currentUserProvider = currentUserProvider;
        this.userService = userService;
    }

    @GetMapping("/api/admin/dashboard")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<DashboardContextResponse> adminDashboard() {
        return ResponseEntity.ok(buildContext("Administrator Dashboard"));
    }

    @GetMapping("/api/patient/dashboard")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<DashboardContextResponse> patientDashboard() {
        return ResponseEntity.ok(buildContext("Patient Dashboard"));
    }

    @GetMapping("/api/doctor/dashboard")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<DashboardContextResponse> doctorDashboard() {
        return ResponseEntity.ok(buildContext("Doctor Dashboard"));
    }

    @GetMapping("/api/nurse/dashboard")
    @PreAuthorize("hasRole('NURSE')")
    public ResponseEntity<DashboardContextResponse> nurseDashboard() {
        return ResponseEntity.ok(buildContext("Nurse Dashboard"));
    }

    @GetMapping("/api/safety-officer/dashboard")
    @PreAuthorize("hasRole('SAFETY_OFFICER')")
    public ResponseEntity<DashboardContextResponse> safetyOfficerDashboard() {
        return ResponseEntity.ok(buildContext("Safety Officer Dashboard"));
    }

    @GetMapping("/api/astronaut/dashboard")
    @PreAuthorize("hasRole('ASTRONAUT')")
    public ResponseEntity<DashboardContextResponse> astronautDashboard() {
        return ResponseEntity.ok(buildContext("Astronaut Dashboard"));
    }

    private DashboardContextResponse buildContext(String workspaceTitle) {
        UserProfileResponse profile = userService.getOwnProfile(currentUserProvider.getCurrentUserId());
        return new DashboardContextResponse(
                profile.id(),
                profile.fullName(),
                profile.email(),
                profile.role(),
                profile.accountStatus(),
                workspaceTitle,
                READY_MESSAGE
        );
    }
}
