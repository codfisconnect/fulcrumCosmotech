package com.fulcrum.cosmotech.dto;

import jakarta.validation.constraints.NotBlank;

public class UserProfileUpdateDto {
    @NotBlank(message = "Full name is required")
    private String fullName;

    private String phone;

    private String clinicName;

    public UserProfileUpdateDto() {}

    public UserProfileUpdateDto(String fullName, String phone, String clinicName) {
        this.fullName = fullName;
        this.phone = phone;
        this.clinicName = clinicName;
    }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getClinicName() { return clinicName; }
    public void setClinicName(String clinicName) { this.clinicName = clinicName; }
}
