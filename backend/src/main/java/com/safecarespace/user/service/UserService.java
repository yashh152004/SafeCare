package com.safecarespace.user.service;

import com.safecarespace.common.enums.UserRole;
import com.safecarespace.common.exception.ApiException;
import com.safecarespace.user.dto.ChangePasswordRequest;
import com.safecarespace.user.dto.UpdateProfileRequest;
import com.safecarespace.user.dto.UserProfileResponse;
import com.safecarespace.user.entity.User;
import com.safecarespace.user.mapper.UserMapper;
import com.safecarespace.user.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;
import java.util.UUID;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;

    public UserService(
            UserRepository userRepository,
            UserMapper userMapper,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.userMapper = userMapper;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public UserProfileResponse getOwnProfile(UUID userId) {
        User user = findActiveOrExistingUser(userId);
        return userMapper.toProfileResponse(user);
    }

    @Transactional
    public UserProfileResponse updateOwnProfile(UUID userId, UpdateProfileRequest request) {
        User user = findActiveOrExistingUser(userId);

        user.setFullName(request.getFullName().trim());
        user.setPhone(request.getPhone().trim());

        UserRole role = user.getRole();
        if (role == UserRole.PATIENT) {
            if (request.getDateOfBirth() != null) {
                user.setDateOfBirth(request.getDateOfBirth());
            }
            user.setGender(normalizeNullable(request.getGender()));
        } else if (role == UserRole.DOCTOR) {
            if (request.getSpecialisation() != null && !request.getSpecialisation().isBlank()) {
                user.setSpecialisation(request.getSpecialisation().trim());
            }
            if (request.getQualification() != null && !request.getQualification().isBlank()) {
                user.setQualification(request.getQualification().trim());
            }
            if (request.getOrganisation() != null && !request.getOrganisation().isBlank()) {
                user.setOrganisation(request.getOrganisation().trim());
            }
        } else if (role == UserRole.NURSE) {
            if (request.getQualification() != null && !request.getQualification().isBlank()) {
                user.setQualification(request.getQualification().trim());
            }
            if (request.getOrganisation() != null && !request.getOrganisation().isBlank()) {
                user.setOrganisation(request.getOrganisation().trim());
            }
        } else if (role == UserRole.SAFETY_OFFICER || role == UserRole.ASTRONAUT) {
            if (request.getOrganisation() != null && !request.getOrganisation().isBlank()) {
                user.setOrganisation(request.getOrganisation().trim());
            }
        }

        // Security invariant: role, accountStatus, email, registrationNumber,
        // and certificateReference are never modified through self-service profile updates.
        User saved = userRepository.save(user);
        return userMapper.toProfileResponse(saved);
    }

    @Transactional
    public void changePassword(UUID userId, ChangePasswordRequest request) {
        User user = findActiveOrExistingUser(userId);

        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPasswordHash())) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "INVALID_CURRENT_PASSWORD",
                    "Current password is incorrect.",
                    Map.of("currentPassword", "Current password is incorrect.")
            );
        }

        if (!request.getNewPassword().equals(request.getConfirmNewPassword())) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "PASSWORD_MISMATCH",
                    "New password and confirmation do not match.",
                    Map.of("confirmNewPassword", "Passwords do not match.")
            );
        }

        if (passwordEncoder.matches(request.getNewPassword(), user.getPasswordHash())) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "PASSWORD_REUSE",
                    "New password must be different from your current password.",
                    Map.of("newPassword", "New password must differ from your current password.")
            );
        }

        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
    }

    private User findActiveOrExistingUser(UUID userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(
                        HttpStatus.NOT_FOUND,
                        "USER_NOT_FOUND",
                        "Authenticated user account could not be found."
                ));
    }

    private String normalizeNullable(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }
}
