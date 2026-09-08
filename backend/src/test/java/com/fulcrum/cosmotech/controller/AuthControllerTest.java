package com.fulcrum.cosmotech.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fulcrum.cosmotech.dto.LoginRequest;
import com.fulcrum.cosmotech.dto.RegisterRequest;
import com.fulcrum.cosmotech.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class AuthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ObjectMapper objectMapper;

    @BeforeEach
    void setUp() {
        userRepository.deleteAll();
    }

    @Test
    void registerAndLogin_ShouldSucceed() throws Exception {
        RegisterRequest registerRequest = new RegisterRequest(
                "doctor@fulcrum.com",
                "securepass123",
                "Dr. Rajesh Varma",
                "+91 98765 43210",
                "Aura Medical Aesthetics",
                "CUSTOMER"
        );

        // 1. Register User
        String registerResponseJson = mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(registerRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").exists())
                .andExpect(jsonPath("$.role").value("CUSTOMER"))
                .andExpect(jsonPath("$.user.email").value("doctor@fulcrum.com"))
                .andExpect(jsonPath("$.user.user_metadata.full_name").value("Dr. Rajesh Varma"))
                .andReturn().getResponse().getContentAsString();

        // 2. Login User
        LoginRequest loginRequest = new LoginRequest("doctor@fulcrum.com", "securepass123");

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").exists())
                .andExpect(jsonPath("$.user.email").value("doctor@fulcrum.com"));

        // Extract token
        String token = objectMapper.readTree(registerResponseJson).get("token").asText();

        // 3. Get Profile with valid JWT
        mockMvc.perform(get("/api/auth/profile")
                .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("doctor@fulcrum.com"))
                .andExpect(jsonPath("$.user_metadata.clinic_name").value("Aura Medical Aesthetics"));

        // 4. Get Profile with invalid token
        mockMvc.perform(get("/api/auth/profile")
                .header("Authorization", "Bearer invalidtoken"))
                .andExpect(status().isUnauthorized());
    }
}
