package com.safecarespace.auth.service;

import com.safecarespace.approval.service.ApprovalService;
import com.safecarespace.auth.dto.LoginRequest;
import com.safecarespace.auth.dto.LoginResponse;
import com.safecarespace.auth.dto.RegisterRequest;
import com.safecarespace.auth.dto.RegisterResponse;
import com.safecarespace.auth.storage.CertificateStorageService;
import com.safecarespace.common.enums.AccountStatus;
import com.safecarespace.common.enums.UserRole;
import com.safecarespace.common.exception.ApiException;
import com.safecarespace.security.JwtService;
import com.safecarespace.security.TokenRevocationService;
import com.safecarespace.user.entity.User;
import com.safecarespace.user.mapper.UserMapper;
import com.safecarespace.user.repository.UserRepository;
import io.jsonwebtoken.JwtException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final TokenRevocationService tokenRevocationService;
    private final CertificateStorageService certificateStorageService;
    private final ApprovalService approvalService;

    public AuthService(
            UserRepository userRepository,
            UserMapper userMapper,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            TokenRevocationService tokenRevocationService,
            CertificateStorageService certificateStorageService,
            ApprovalService approvalService
    ) {
        this.userRepository = userRepository;
        this.userMapper = userMapper;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.tokenRevocationService = tokenRevocationService;
        this.certificateStorageService = certificateStorageService;
        this.approvalService = approvalService;
    }

    @Transactional
    public RegisterResponse register(RegisterRequest request, MultipartFile certificate) {
        UserRole role = parseAndValidatePublicRegistrationRole(request.getRole());

        if (!request.getPassword().equals(request.getConfirmPassword())) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "PASSWORD_MISMATCH",
                    "Password and confirmation do not match.",
                    Map.of("confirmPassword", "Passwords do not match.")
            );
        }

        validateRoleSpecificFields(role, request, certificate);

        String normalizedEmail = request.getEmail().trim().toLowerCase(Locale.ROOT);
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ApiException(
                    HttpStatus.CONFLICT,
                    "EMAIL_ALREADY_REGISTERED",
                    "An account with this email address already exists.",
                    Map.of("email", "This email address is already registered.")
            );
        }

        String certificateReference = null;
        if (role == UserRole.DOCTOR) {
            certificateReference = certificateStorageService.storeCertificate(certificate);
        }

        User user = new User();
        user.setFullName(request.getFullName().trim());
        user.setEmail(normalizedEmail);
        user.setPhone(request.getPhone().trim());
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setRole(role);
        // Doctor accounts ALWAYS require approval from all 3 independent administrators before activation.
        // Non-doctor public roles (Patient, Nurse, Safety Officer, Astronaut) activate immediately.
        AccountStatus initialStatus = (role == UserRole.DOCTOR)
                ? AccountStatus.PENDING_APPROVAL
                : AccountStatus.ACTIVE;
        user.setAccountStatus(initialStatus);

        applyRoleSpecificFields(user, role, request, certificateReference);

        User savedUser = userRepository.save(user);

        if (role == UserRole.DOCTOR) {
            approvalService.createDoctorRegistrationRequest(savedUser);
            return new RegisterResponse(
                    "Registration successful. Your doctor account requires approval from all three administrators before you can log in.",
                    AccountStatus.PENDING_APPROVAL
            );
        }

        return new RegisterResponse(
                "Registration successful. You can now sign in with your email and password.",
                AccountStatus.ACTIVE
        );
    }

    @Transactional(readOnly = true)
    public LoginResult login(LoginRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase(Locale.ROOT);

        User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(this::invalidCredentialsException);

        // Verify password before checking account status so unauthenticated callers
        // cannot enumerate registered email addresses.
        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw invalidCredentialsException();
        }

        AccountStatus status = user.getAccountStatus();
        if (status == AccountStatus.PENDING_APPROVAL) {
            throw new ApiException(
                    HttpStatus.FORBIDDEN,
                    "ACCOUNT_PENDING_APPROVAL",
                    "Your account is awaiting administrator approval and cannot sign in yet."
            );
        }
        if (status == AccountStatus.REJECTED) {
            throw new ApiException(
                    HttpStatus.FORBIDDEN,
                    "ACCOUNT_REJECTED",
                    "Your account registration was rejected. Please contact an administrator."
            );
        }
        if (status == AccountStatus.SUSPENDED) {
            throw new ApiException(
                    HttpStatus.FORBIDDEN,
                    "ACCOUNT_SUSPENDED",
                    "Your account has been suspended. Please contact an administrator."
            );
        }

        String token = jwtService.generateToken(user.getId(), user.getRole());
        return new LoginResult(
                token,
                new LoginResponse("Login successful.", userMapper.toProfileResponse(user))
        );
    }

    public void revokeTokenIfValid(String token) {
        if (token == null || token.isBlank()) {
            return;
        }
        try {
            JwtService.ParsedJwt parsed = jwtService.parseAndValidate(token);
            tokenRevocationService.revoke(parsed.tokenId(), parsed.expiresAt());
        } catch (JwtException | IllegalArgumentException ignored) {
            // Already invalid or expired; logout still clears the client cookie.
        }
    }

    private UserRole parseAndValidatePublicRegistrationRole(String rawRole) {
        if (rawRole == null || rawRole.isBlank()) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "INVALID_ROLE",
                    "A valid role must be selected.",
                    Map.of("role", "Please select a valid role.")
            );
        }

        UserRole parsed;
        try {
            parsed = UserRole.valueOf(rawRole.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException ex) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "INVALID_ROLE",
                    "Selected role is not supported.",
                    Map.of("role", "Selected role is not valid.")
            );
        }

        if (parsed == UserRole.ADMIN) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "ADMIN_REGISTRATION_FORBIDDEN",
                    "Administrator accounts cannot be created through public registration.",
                    Map.of("role", "Administrator registration is not permitted publicly.")
            );
        }

        return parsed;
    }

    private void validateRoleSpecificFields(
            UserRole role,
            RegisterRequest request,
            MultipartFile certificate
    ) {
        Map<String, String> errors = new LinkedHashMap<>();

        switch (role) {
            case PATIENT -> {
                if (request.getDateOfBirth() == null) {
                    errors.put("dateOfBirth", "Date of birth is required for patients.");
                } else if (!request.getDateOfBirth().isBefore(LocalDate.now())) {
                    errors.put("dateOfBirth", "Date of birth must be in the past.");
                }
            }
            case DOCTOR -> {
                requireBlankCheck(request.getRegistrationNumber(), "registrationNumber",
                        "Medical registration or licence number is required.", errors);
                requireBlankCheck(request.getSpecialisation(), "specialisation",
                        "Specialisation is required for doctors.", errors);
                requireBlankCheck(request.getQualification(), "qualification",
                        "Qualification is required for doctors.", errors);
                requireBlankCheck(request.getOrganisation(), "organisation",
                        "Hospital or clinic name is required for doctors.", errors);
                if (certificate == null || certificate.isEmpty()) {
                    errors.put("certificate", "Medical certificate image (JPG, JPEG, or PNG) is required.");
                }
            }
            case NURSE -> {
                requireBlankCheck(request.getRegistrationNumber(), "registrationNumber",
                        "Nursing registration number is required.", errors);
                requireBlankCheck(request.getQualification(), "qualification",
                        "Qualification is required for nurses.", errors);
                requireBlankCheck(request.getOrganisation(), "organisation",
                        "Hospital or clinic name is required for nurses.", errors);
            }
            case SAFETY_OFFICER -> {
                requireBlankCheck(request.getRegistrationNumber(), "registrationNumber",
                        "Employee identification number is required.", errors);
                requireBlankCheck(request.getOrganisation(), "organisation",
                        "Organisation is required for safety officers.", errors);
            }
            case ASTRONAUT -> {
                requireBlankCheck(request.getRegistrationNumber(), "registrationNumber",
                        "Employee or agency identification number is required.", errors);
                requireBlankCheck(request.getOrganisation(), "organisation",
                        "Organisation or space agency is required for astronauts.", errors);
            }
            case ADMIN -> errors.put("role", "Administrator registration is not permitted publicly.");
        }

        if (!errors.isEmpty()) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "VALIDATION_ERROR",
                    "Please complete all required role-specific fields.",
                    errors
            );
        }
    }

    private void applyRoleSpecificFields(
            User user,
            UserRole role,
            RegisterRequest request,
            String certificateReference
    ) {
        switch (role) {
            case PATIENT -> {
                user.setDateOfBirth(request.getDateOfBirth());
                user.setGender(trimOrNull(request.getGender()));
            }
            case DOCTOR -> {
                user.setRegistrationNumber(trimOrNull(request.getRegistrationNumber()));
                user.setSpecialisation(trimOrNull(request.getSpecialisation()));
                user.setQualification(trimOrNull(request.getQualification()));
                user.setOrganisation(trimOrNull(request.getOrganisation()));
                user.setCertificateReference(certificateReference);
            }
            case NURSE -> {
                user.setRegistrationNumber(trimOrNull(request.getRegistrationNumber()));
                user.setQualification(trimOrNull(request.getQualification()));
                user.setOrganisation(trimOrNull(request.getOrganisation()));
            }
            case SAFETY_OFFICER, ASTRONAUT -> {
                user.setRegistrationNumber(trimOrNull(request.getRegistrationNumber()));
                user.setOrganisation(trimOrNull(request.getOrganisation()));
            }
            case ADMIN -> {
                // Public registration of ADMIN is rejected earlier
            }
        }
    }

    private void requireBlankCheck(String value, String field, String message, Map<String, String> errors) {
        if (value == null || value.isBlank()) {
            errors.put(field, message);
        }
    }

    private String trimOrNull(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }

    private ApiException invalidCredentialsException() {
        return new ApiException(
                HttpStatus.UNAUTHORIZED,
                "INVALID_CREDENTIALS",
                "Invalid email or password."
        );
    }

    public record LoginResult(String jwt, LoginResponse response) {
    }
}
