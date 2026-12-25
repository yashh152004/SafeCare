package com.safecarespace.user.controller;

import com.safecarespace.common.dto.MessageResponse;
import com.safecarespace.security.AuthenticatedUserPrincipal;
import com.safecarespace.user.dto.ChangePasswordRequest;
import com.safecarespace.user.dto.UpdateProfileRequest;
import com.safecarespace.user.dto.UserProfileResponse;
import com.safecarespace.user.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/me")
    public ResponseEntity<UserProfileResponse> getMyProfile(
            @AuthenticationPrincipal AuthenticatedUserPrincipal principal
    ) {
        return ResponseEntity.ok(userService.getOwnProfile(principal.getUserId()));
    }

    @PutMapping("/me")
    public ResponseEntity<UserProfileResponse> updateMyProfile(
            @AuthenticationPrincipal AuthenticatedUserPrincipal principal,
            @Valid @RequestBody UpdateProfileRequest request
    ) {
        return ResponseEntity.ok(userService.updateOwnProfile(principal.getUserId(), request));
    }

    @PutMapping("/me/password")
    public ResponseEntity<MessageResponse> changeMyPassword(
            @AuthenticationPrincipal AuthenticatedUserPrincipal principal,
            @Valid @RequestBody ChangePasswordRequest request
    ) {
        userService.changePassword(principal.getUserId(), request);
        return ResponseEntity.ok(new MessageResponse("Password updated successfully."));
    }
}
