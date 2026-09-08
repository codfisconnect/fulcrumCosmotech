package com.fulcrum.cosmotech.controller;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class TechnologyControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void getAllTechnologies_ShouldReturnList() throws Exception {
        mockMvc.perform(get("/api/technologies")
                .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$.length()").value(6))
                .andExpect(jsonPath("$[0].id").value("tech-diode-master"))
                .andExpect(jsonPath("$[0].slug").value("fulcrum-diode-master-808nm"));
    }

    @Test
    void getTechnologyByIdOrSlug_WhenIdExists_ShouldReturnTechnology() throws Exception {
        mockMvc.perform(get("/api/technologies/tech-diode-master")
                .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value("tech-diode-master"))
                .andExpect(jsonPath("$.name").value("Fulcrum Diode Master 808nm"))
                .andExpect(jsonPath("$.wavelength").value("808nm / 755nm / 1064nm"));
    }

    @Test
    void getTechnologyByIdOrSlug_WhenSlugExists_ShouldReturnTechnology() throws Exception {
        mockMvc.perform(get("/api/technologies/fulcrum-diode-master-808nm")
                .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value("tech-diode-master"))
                .andExpect(jsonPath("$.name").value("Fulcrum Diode Master 808nm"));
    }

    @Test
    void getTechnologyByIdOrSlug_WhenNotFound_ShouldReturn404() throws Exception {
        mockMvc.perform(get("/api/technologies/invalid-device")
                .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.message").value("Technology device not found with ID or slug: invalid-device"));
    }
}
