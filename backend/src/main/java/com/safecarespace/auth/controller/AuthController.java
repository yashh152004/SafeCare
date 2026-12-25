package com.safecarespace.auth.controller;

import com.safecarespace.auth.dto.LoginRequest;
import com.safecarespace.auth.dto.LoginResponse;
import com.safecarespace.auth.dto.RegisterRequest;
import com.safecarespace.auth.dto.RegisterResponse;
import com.safecarespace.auth.service.AuthService;
import com.safecarespace.common.dto.MessageResponse;
import com.safecarespace.security.AuthCookieService;
import com.safecarespace.security.AuthenticatedUserPrincipal;
import com.safecarespace.user.dto.UserProfileResponse;
import com.safecarespace.user.service.UserService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final UserService userService;
    private final AuthCookieService authCookieService;

    public AuthController(
            AuthService authService,
            UserService userService,
            AuthCookieService authCookieService
    ) {
        this.authService = authService;
        this.userService = userService;
        this.authCookieService = authCookieService;
    }

    @PostMapping(value = "/register", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<RegisterResponse> registerMultipart(
            @Valid @ModelAttribute RegisterRequest request,
            @RequestParam(value = "certificate", required = false) MultipartFile certificate
    ) {
        RegisterResponse response = authService.register(request, certificate);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping(value = "/register", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<RegisterResponse> registerJson(
            @Valid @RequestBody RegisterRequest request
    ) {
        RegisterResponse response = authService.register(request, null);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        AuthService.LoginResult result = authService.login(request);
        ResponseCookie cookie = authCookieService.createAuthCookie(result.jwt());
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .body(result.response());
    }

    @PostMapping("/logout")
    public ResponseEntity<MessageResponse> logout(HttpServletRequest request) {
        authCookieService.extractToken(request).ifPresent(authService::revokeTokenIfValid);
        ResponseCookie clearedCookie = authCookieService.createClearAuthCookie();
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, clearedCookie.toString())
                .body(new MessageResponse("Logged out successfully."));
    }

    @GetMapping("/me")
    public ResponseEntity<UserProfileResponse> me(
            @AuthenticationPrincipal AuthenticatedUserPrincipal principal
    ) {
        return ResponseEntity.ok(userService.getOwnProfile(principal.getUserId()));
    }
}
