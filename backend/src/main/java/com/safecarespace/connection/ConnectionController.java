package com.safecarespace.connection;

import com.safecarespace.connection.ConnectionDtos.AppointmentChange;
import com.safecarespace.connection.ConnectionDtos.ConnectionView;
import com.safecarespace.connection.ConnectionDtos.Decision;
import com.safecarespace.connection.ConnectionDtos.DoctorCard;
import com.safecarespace.connection.ConnectionDtos.EndRequest;
import com.safecarespace.connection.ConnectionDtos.NewRequest;
import com.safecarespace.security.CurrentUserProvider;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/connections")
public class ConnectionController {

    private final ConnectionService service;
    private final CurrentUserProvider currentUser;

    public ConnectionController(ConnectionService service, CurrentUserProvider currentUser) {
        this.service = service;
        this.currentUser = currentUser;
    }

    @GetMapping("/doctors")
    @PreAuthorize("hasRole('PATIENT')")
    public List<DoctorCard> searchDoctors(@RequestParam(name = "query", required = false) String query) {
        return service.searchDoctors(currentUser.getCurrentUserId(), query);
    }

    @PostMapping("/requests")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('PATIENT')")
    public ConnectionView sendRequest(@Valid @RequestBody NewRequest input) {
        return service.sendRequest(currentUser.getCurrentUserId(), input.doctorId());
    }

    @GetMapping("/me")
    @PreAuthorize("hasAnyRole('PATIENT', 'DOCTOR')")
    public List<ConnectionView> myConnections() {
        return service.myConnections(currentUser.getCurrentUserId(), currentUser.getCurrentUserRole());
    }

    @PatchMapping("/{id}/decision")
    @PreAuthorize("hasRole('DOCTOR')")
    public ConnectionView decide(@PathVariable("id") UUID id, @Valid @RequestBody Decision input) {
        return service.decide(id, currentUser.getCurrentUserId(), input);
    }

    @PatchMapping("/{id}/appointment")
    @PreAuthorize("hasRole('DOCTOR')")
    public ConnectionView changeAppointment(@PathVariable("id") UUID id,
                                            @Valid @RequestBody AppointmentChange input) {
        return service.changeAppointment(id, currentUser.getCurrentUserId(), input.appointmentAt());
    }

    @PatchMapping("/{id}/end")
    @PreAuthorize("hasAnyRole('PATIENT', 'DOCTOR')")
    public ConnectionView end(@PathVariable("id") UUID id, @Valid @RequestBody EndRequest input) {
        return service.end(id, currentUser.getCurrentUserId(), input.reason());
    }
}
