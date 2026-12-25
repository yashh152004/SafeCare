package com.safecarespace.radiation;

import com.safecarespace.radiation.DoseDtos.*;
import com.safecarespace.security.CurrentUserProvider;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/doses")
public class DoseController {
    private final DoseService doses;
    private final CurrentUserProvider currentUser;

    public DoseController(DoseService doses, CurrentUserProvider currentUser) {
        this.doses = doses;
        this.currentUser = currentUser;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('SAFETY_OFFICER')")
    public Reading add(@Valid @RequestBody NewReading input) {
        return doses.add(input, currentUser.getCurrentUserId());
    }

    @GetMapping("/summary")
    @PreAuthorize("hasRole('SAFETY_OFFICER')")
    public List<Summary> summary() {
        return doses.summaryOfEveryone();
    }

    @GetMapping("/recent")
    @PreAuthorize("hasRole('SAFETY_OFFICER')")
    public List<Reading> recent() {
        return doses.recent();
    }

    @GetMapping("/me")
    public Summary me() {
        return doses.mySummary(currentUser.getCurrentUserId());
    }
}