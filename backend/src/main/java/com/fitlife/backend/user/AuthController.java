
package com.fitlife.backend.user;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(
    origins = "http://localhost:5173",
    allowCredentials = "true"
)
public class AuthController {

    private final AuthService authService;
    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;

    public AuthController(
            AuthService authService,
            AuthenticationManager authenticationManager,
            UserRepository userRepository) {

        this.authService = authService;
        this.authenticationManager = authenticationManager;
        this.userRepository = userRepository;
    }

    public record SignupRequest(
        @NotBlank String fullName,
        @Email @NotBlank String email,
        @Size(min = 8) String password
    ) {}

    public record LoginRequest(
        @Email @NotBlank String email,
        @NotBlank String password
    ) {}

    public record AuthResponse(
        Long id,
        String fullName,
        String email,
        boolean profileCompleted,
        String message
    ) {}

    @PostMapping("/signup")
    public ResponseEntity<?> signup(
            @Valid @RequestBody SignupRequest request) {

        try {
            User user = authService.signup(
                request.fullName(),
                request.email().trim().toLowerCase(),
                request.password()
            );

            return ResponseEntity.status(HttpStatus.CREATED).body(
                new AuthResponse(
                    user.getId(),
                    user.getFullName(),
                    user.getEmail(),
                    user.isProfileCompleted(),
                    "Account created successfully!"
                )
            );

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(
                java.util.Map.of("message", e.getMessage())
            );
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletRequest httpRequest,
            HttpServletResponse httpResponse) {

        try {
            Authentication authentication =
                authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                        request.email().trim().toLowerCase(),
                        request.password()
                    )
                );

            SecurityContext context =
                SecurityContextHolder.createEmptyContext();

            context.setAuthentication(authentication);
            SecurityContextHolder.setContext(context);

            new HttpSessionSecurityContextRepository()
                .saveContext(context, httpRequest, httpResponse);

            User user = userRepository
                .findByEmail(request.email().trim().toLowerCase())
                .orElseThrow();

            return ResponseEntity.ok(
                new AuthResponse(
                    user.getId(),
                    user.getFullName(),
                    user.getEmail(),
                    user.isProfileCompleted(),
                    "Login successful!"
                )
            );

        } catch (Exception e) {
            SecurityContextHolder.clearContext();

            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(
                java.util.Map.of(
                    "message",
                    "Invalid email or password."
                )
            );
        }
    }

    // Check the currently logged-in user
    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser() {

        Authentication authentication =
            SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null ||
                !authentication.isAuthenticated() ||
                authentication.getPrincipal().equals("anonymousUser")) {

            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(java.util.Map.of("message", "Not logged in"));
        }

        String email = authentication.getName();

        User user = userRepository.findByEmail(email)
            .orElseThrow();

        return ResponseEntity.ok(
            new AuthResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.isProfileCompleted(),
                "Session active"
            )
        );
    }

    // Logout the current user
    @PostMapping("/logout")
    public ResponseEntity<?> logout(
            HttpServletRequest request) {

        SecurityContextHolder.clearContext();

        if (request.getSession(false) != null) {
            request.getSession(false).invalidate();
        }

        return ResponseEntity.ok(
            java.util.Map.of("message", "Logged out successfully")
        );
    }

}
