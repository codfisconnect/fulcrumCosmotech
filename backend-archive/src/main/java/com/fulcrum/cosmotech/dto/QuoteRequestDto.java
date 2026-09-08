package com.fulcrum.cosmotech.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public class QuoteRequestDto {

    @NotBlank(message = "Full name is required")
    private String fullName;

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;

    @NotBlank(message = "Phone number is required")
    private String phone;

    private String clinicName;

    private String city;

    @NotBlank(message = "Interested device is required")
    private String interestedDevice;

    private String notes;

    public QuoteRequestDto() {}

    public QuoteRequestDto(String fullName, String email, String phone, String clinicName, String city,
                           String interestedDevice, String notes) {
        this.fullName = fullName;
        this.email = email;
        this.phone = phone;
        this.clinicName = clinicName;
        this.city = city;
        this.interestedDevice = interestedDevice;
        this.notes = notes;
    }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getClinicName() { return clinicName; }
    public void setClinicName(String clinicName) { this.clinicName = clinicName; }

    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }

    public String getInterestedDevice() { return interestedDevice; }
    public void setInterestedDevice(String interestedDevice) { this.interestedDevice = interestedDevice; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
