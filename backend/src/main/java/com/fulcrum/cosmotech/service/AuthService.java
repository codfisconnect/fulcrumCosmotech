package com.fulcrum.cosmotech.service;

import com.fulcrum.cosmotech.dto.AuthResponse;
import com.fulcrum.cosmotech.dto.LoginRequest;
import com.fulcrum.cosmotech.dto.RegisterRequest;
import com.fulcrum.cosmotech.dto.UserProfileUpdateDto;
import com.fulcrum.cosmotech.model.User;
import com.fulcrum.cosmotech.repository.UserRepository;
import com.fulcrum.cosmotech.security.JwtTokenProvider;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;
    private final AuthenticationManager authenticationManager;

    public AuthService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       JwtTokenProvider tokenProvider,
                       AuthenticationManager authenticationManager) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenProvider = tokenProvider;
        this.authenticationManager = authenticationManager;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail().trim().toLowerCase())) {
            throw new IllegalArgumentException("Email address already in use.");
        }

        User user = User.builder()
                .email(request.getEmail().trim().toLowerCase())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName())
                .phone(request.getPhone())
                .clinicName(request.getClinicName())
                .role("CUSTOMER") // Public registration always gets CUSTOMER role
                .build();

        User savedUser = userRepository.save(user);

        String token = tokenProvider.generateToken(savedUser.getEmail(), savedUser.getId(), savedUser.getRole());

        return mapToAuthResponse(token, savedUser);
    }

    @Transactional
    public AuthResponse registerAdmin(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail().trim().toLowerCase())) {
            throw new IllegalArgumentException("Email address already in use.");
        }

        User user = User.builder()
                .email(request.getEmail().trim().toLowerCase())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName())
                .phone(request.getPhone())
                .clinicName(request.getClinicName() != null ? request.getClinicName() : "Fulcrum Cosmotech")
                .role("ADMIN") // Secured admin creation endpoint
                .build();

        User savedUser = userRepository.save(user);

        String token = tokenProvider.generateToken(savedUser.getEmail(), savedUser.getId(), savedUser.getRole());

        return mapToAuthResponse(token, savedUser);
    }

    public AuthResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail().trim().toLowerCase(),
                        request.getPassword()
                )
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);

        User user = userRepository.findByEmail(request.getEmail().trim().toLowerCase())
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));

        // Validate that customer logins are rejected if accessing Admin interface
        if (request.getExpectedRole() != null && request.getExpectedRole().equalsIgnoreCase("admin")) {
            if (!user.getRole().equalsIgnoreCase("ADMIN")) {
                throw new IllegalArgumentException("Unauthorized admin access");
            }
        }

        String token = tokenProvider.generateToken(user.getEmail(), user.getId(), user.getRole());

        return mapToAuthResponse(token, user);
    }

    public AuthResponse.UserDto getCurrentUserProfile(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));
        return mapToUserDto(user);
    }

    @Transactional
    public AuthResponse.UserDto updateUserProfile(String email, UserProfileUpdateDto request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));

        user.setFullName(request.getFullName());
        user.setPhone(request.getPhone());
        user.setClinicName(request.getClinicName());

        User updatedUser = userRepository.save(user);
        return mapToUserDto(updatedUser);
    }

    private AuthResponse mapToAuthResponse(String token, User user) {
        return AuthResponse.builder()
                .token(token)
                .role(user.getRole())
                .user(mapToUserDto(user))
                .build();
    }

    private AuthResponse.UserDto mapToUserDto(User user) {
        return AuthResponse.UserDto.builder()
                .id(user.getId().toString())
                .email(user.getEmail())
                .user_metadata(AuthResponse.UserMetadata.builder()
                        .full_name(user.getFullName())
                        .phone(user.getPhone() != null ? user.getPhone() : "")
                        .clinic_name(user.getClinicName() != null ? user.getClinicName() : "")
                        .role(user.getRole())
                        .build())
                .build();
    }
}
