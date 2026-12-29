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
import java.util.stream.Stream;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DoseService {
    /** Only these people are tracked. */
    private static final Set<UserRole> TRACKED =
            Set.of(UserRole.DOCTOR, UserRole.SAFETY_OFFICER);
    private static final ZoneId ZONE = ZoneId.of("Asia/Kolkata");

    private final DoseReadingRepository readings;
    private final UserRepository users;
    private final DoseChangeRepository changes;

    public DoseService(DoseReadingRepository readings, UserRepository users,
                       DoseChangeRepository changes) {
        this.readings = readings;
        this.users = users;
        this.changes = changes;
    }

    public Reading add(NewReading input, UUID officerId) {
        User person = users.findById(input.personId())
                .filter(this::isTracked)
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "INVALID_PERSON",
                        "Choose an approved staff member."));
        checkNotInFuture(input.readingDate());
        DoseReading saved = readings.save(new DoseReading(person.getId(), officerId,
                input.amountMsv(), input.readingDate(), input.note()));
        return toReading(saved, person.getFullName());
    }

    /** Fixes a wrong reading and writes down the old and new values. */
    @Transactional
    public Reading correct(UUID readingId, Correction input, UUID officerId) {
        DoseReading reading = find(readingId);
        checkNotInFuture(input.readingDate());
        String name = nameOf(reading.getPersonId());
        String before = describe(reading);
        reading.correct(input.amountMsv(), input.readingDate(), input.note());
        DoseReading saved = readings.save(reading);
        changes.save(new DoseChange(officerId, "DOSE_CORRECTED", readingId,
                name + ": " + before + " changed to " + describe(saved)));
        return toReading(saved, name);
    }

    /** Removes a wrong reading, but keeps a note of what it was. */
    @Transactional
    public void delete(UUID readingId, UUID officerId) {
        DoseReading reading = find(readingId);
        changes.save(new DoseChange(officerId, "DOSE_DELETED", readingId,
                nameOf(reading.getPersonId()) + ": deleted " + describe(reading)));
        readings.delete(reading);
    }

    public List<Reading> all() {
        return readings.findAllByOrderByReadingDateDescCreatedAtDesc().stream()
                .map(r -> toReading(r, nameOf(r.getPersonId())))
                .toList();
    }

    public List<Change> changeHistory() {
        return changes.findTop50ByTargetTypeOrderByCreatedAtDesc("DOSE_READING").stream()
                .map(c -> new Change(String.valueOf(c.getId()), nameOf(c.getUserId()),
                        c.getAction(), c.getDetails(), c.getCreatedAt()))
                .toList();
    }

    public List<Summary> summaryOfEveryone() {
        return Stream.of(UserRole.DOCTOR, UserRole.SAFETY_OFFICER)
                .flatMap(role -> users.findByRole(role).stream())
                .filter(this::isTracked)
                .map(this::summaryFor)
                .toList();
    }

    public List<Reading> recent() {
        return readings.findTop10ByOrderByReadingDateDescCreatedAtDesc().stream()
                .map(r -> toReading(r, nameOf(r.getPersonId())))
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
        LocalDate start = ExposureRules.startDate(LocalDate.now(ZONE));
        List<Reading> counted = readings.findByPersonIdOrderByReadingDateDesc(person.getId()).stream()
                .filter(r -> !r.getReadingDate().isBefore(start))
                .map(r -> toReading(r, person.getFullName()))
                .toList();
        BigDecimal total = counted.stream()
                .map(Reading::amountMsv)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        String colour = ExposureRules.colour(total);
        return new Summary(String.valueOf(person.getId()), person.getFullName(), person.getRole().name(),
                "LAST_12_MONTHS", total, colour,
                ExposureRules.message(colour), counted);
    }

    private DoseReading find(UUID readingId) {
        return readings.findById(readingId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND",
                        "This reading no longer exists."));
    }

    private void checkNotInFuture(LocalDate date) {
        if (date.isAfter(LocalDate.now(ZONE))) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_INPUT",
                    "The reading date cannot be in the future.");
        }
    }

    private String nameOf(UUID userId) {
        return users.findById(userId).map(User::getFullName).orElse("Unknown");
    }

    private static String describe(DoseReading r) {
        String note = r.getNote() == null || r.getNote().isBlank() ? "" : " (" + r.getNote() + ")";
        return r.getAmountMsv().stripTrailingZeros().toPlainString() + " mSv on "
                + r.getReadingDate() + note;
    }

    private boolean isTracked(User u) {
        return TRACKED.contains(u.getRole()) && u.getAccountStatus() == AccountStatus.ACTIVE;
    }

    private Reading toReading(DoseReading r, String name) {
        return new Reading(String.valueOf(r.getId()), String.valueOf(r.getPersonId()), name,
                r.getAmountMsv(), r.getReadingDate(), r.getNote());
    }
}