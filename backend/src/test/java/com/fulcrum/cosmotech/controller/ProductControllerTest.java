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
class ProductControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void getAllProducts_ShouldReturnList() throws Exception {
        mockMvc.perform(get("/api/products")
                .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$.length()").value(8))
                .andExpect(jsonPath("$[0].id").value("serum-caffeine"))
                .andExpect(jsonPath("$[0].name").value("Fulcrum Xfoliate L-CAFFEINE-L Serum"));
    }

    @Test
    void getProductById_WhenProductExists_ShouldReturnProduct() throws Exception {
        mockMvc.perform(get("/api/products/serum-caffeine")
                .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value("serum-caffeine"))
                .andExpect(jsonPath("$.name").value("Fulcrum Xfoliate L-CAFFEINE-L Serum"))
                .andExpect(jsonPath("$.price").value(1999))
                .andExpect(jsonPath("$.formattedPrice").value("₹ 1,999"))
                .andExpect(jsonPath("$.inStock").value(true));
    }

    @Test
    void getProductById_WhenProductDoesNotExist_ShouldReturn404AndCustomError() throws Exception {
        mockMvc.perform(get("/api/products/unknown-id")
                .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.error").value("Not Found"))
                .andExpect(jsonPath("$.message").value("Product not found with id: unknown-id"))
                .andExpect(jsonPath("$.timestamp").exists());
    }
}
