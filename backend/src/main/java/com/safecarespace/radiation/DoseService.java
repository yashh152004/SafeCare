package com.safecarespace.radiation;

import com.safecarespace.common.enums.AccountStatus;
import com.safecarespace.common.enums.UserRole;
import com.safecarespace.common.exception.ApiException;
import com.safecarespace.radiation.DoseDtos.*;
import com.safecarespace.user.entity.User;
import com.safecarespace.user.repository.UserRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

@Service
public class DoseService {
    /** Only these people are tracked. */
    private static final Set<UserRole> TRACKED =
            Set.of(UserRole.DOCTOR, UserRole.NURSE, UserRole.SAFETY_OFFICER, UserRole.ASTRONAUT);
    private static final ZoneId ZONE = ZoneId.of("Asia/Kolkata");

    private final DoseReadingRepository readings;
    private final UserRepository users;

    public DoseService(DoseReadingRepository readings, UserRepository users) {
        this.readings = readings;
        this.users = users;
    }

    public Reading add(NewReading input, UUID officerId) {
        User person = users.findById(input.personId())
                .filter(this::isTracked)
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "INVALID_PERSON",
                        "Choose an approved staff member or astronaut."));
        if (input.readingDate().isAfter(LocalDate.now(ZONE))) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_INPUT",
                    "The reading date cannot be in the future.");
        }
        DoseReading saved = readings.save(new DoseReading(person.getId(), officerId,
                input.amountMsv(), input.readingDate(), input.note()));
        return toReading(saved, person.getFullName());
    }

    public List<Summary> summaryOfEveryone() {
        return users.findAll().stream()
                .filter(this::isTracked)
                .map(this::summaryFor)
                .toList();
    }

    public List<Reading> recent() {
        return readings.findTop10ByOrderByReadingDateDescCreatedAtDesc().stream()
                .map(r -> toReading(r, users.findById(r.getPersonId())
                        .map(User::getFullName).orElse("Unknown")))
                .toList();
    }

    /** Used by /doses/me, so people only ever get their own data. */
    public Summary mySummary(UUID userId) {
        User me = users.findById(userId)
                .filter(this::isTracked)
                .orElseThrow(() -> new ApiException(HttpStatus.FORBIDDEN, "NOT_TRACKED",
                        "Radiation is not tracked for this account."));
        return summaryFor(me);
    }

    /** The total and colour are worked out every time, never saved. */
    public Summary summaryFor(User person) {
        boolean astronaut = person.getRole() == UserRole.ASTRONAUT;
        LocalDate start = ExposureRules.startDate(astronaut, LocalDate.now(ZONE));
        List<Reading> counted = readings.findByPersonIdOrderByReadingDateDesc(person.getId()).stream()
                .filter(r -> !r.getReadingDate().isBefore(start))
                .map(r -> toReading(r, person.getFullName()))
                .toList();
        BigDecimal total = counted.stream()
                .map(Reading::amountMsv)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        String colour = ExposureRules.colour(astronaut, total);
        return new Summary(String.valueOf(person.getId()), person.getFullName(), person.getRole().name(),
                astronaut ? "CAREER" : "LAST_12_MONTHS", total, colour,
                ExposureRules.message(astronaut, colour), counted);
    }

    private boolean isTracked(User u) {
        return TRACKED.contains(u.getRole()) && u.getAccountStatus() == AccountStatus.ACTIVE;
    }

    private Reading toReading(DoseReading r, String name) {
        return new Reading(String.valueOf(r.getId()), String.valueOf(r.getPersonId()), name,
                r.getAmountMsv(), r.getReadingDate(), r.getNote());
    }
}