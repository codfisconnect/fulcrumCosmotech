package com.fulcrum.cosmotech.dto;

public class AuthResponse {
    private String token;
    private UserDto user;
    private String role;

    public AuthResponse() {}

    public AuthResponse(String token, UserDto user, String role) {
        this.token = token;
        this.user = user;
        this.role = role;
    }

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }

    public UserDto getUser() { return user; }
    public void setUser(UserDto user) { this.user = user; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public static AuthResponseBuilder builder() {
        return new AuthResponseBuilder();
    }

    public static class AuthResponseBuilder {
        private String token;
        private UserDto user;
        private String role;

        public AuthResponseBuilder token(String token) { this.token = token; return this; }
        public AuthResponseBuilder user(UserDto user) { this.user = user; return this; }
        public AuthResponseBuilder role(String role) { this.role = role; return this; }

        public AuthResponse build() {
            return new AuthResponse(token, user, role);
        }
    }

    public static class UserDto {
        private String id;
        private String email;
        private UserMetadata user_metadata;

        public UserDto() {}

        public UserDto(String id, String email, UserMetadata userMetadata) {
            this.id = id;
            this.email = email;
            this.user_metadata = userMetadata;
        }

        public String getId() { return id; }
        public void setId(String id) { this.id = id; }

        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }

        public UserMetadata getUser_metadata() { return user_metadata; }
        public void setUser_metadata(UserMetadata userMetadata) { this.user_metadata = userMetadata; }

        public static UserDtoBuilder builder() {
            return new UserDtoBuilder();
        }

        public static class UserDtoBuilder {
            private String id;
            private String email;
            private UserMetadata userMetadata;

            public UserDtoBuilder id(String id) { this.id = id; return this; }
            public UserDtoBuilder email(String email) { this.email = email; return this; }
            public UserDtoBuilder user_metadata(UserMetadata userMetadata) { this.userMetadata = userMetadata; return this; }

            public UserDto build() {
                return new UserDto(id, email, userMetadata);
            }
        }
    }

    public static class UserMetadata {
        private String full_name;
        private String phone;
        private String clinic_name;
        private String role;

        public UserMetadata() {}

        public UserMetadata(String fullName, String phone, String clinicName, String role) {
            this.full_name = fullName;
            this.phone = phone;
            this.clinic_name = clinicName;
            this.role = role;
        }

        public String getFull_name() { return full_name; }
        public void setFull_name(String fullName) { this.full_name = fullName; }

        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }

        public String getClinic_name() { return clinic_name; }
        public void setClinic_name(String clinicName) { this.clinic_name = clinicName; }

        public String getRole() { return role; }
        public void setRole(String role) { this.role = role; }

        public static UserMetadataBuilder builder() {
            return new UserMetadataBuilder();
        }

        public static class UserMetadataBuilder {
            private String fullName;
            private String phone;
            private String clinicName;
            private String role;

            public UserMetadataBuilder full_name(String fullName) { this.fullName = fullName; return this; }
            public UserMetadataBuilder phone(String phone) { this.phone = phone; return this; }
            public UserMetadataBuilder clinic_name(String clinicName) { this.clinicName = clinicName; return this; }
            public UserMetadataBuilder role(String role) { this.role = role; return this; }

            public UserMetadata build() {
                return new UserMetadata(fullName, phone, clinicName, role);
            }
        }
    }
}
