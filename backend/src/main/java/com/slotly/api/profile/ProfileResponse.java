package com.slotly.api.profile;

import java.util.UUID;

import com.slotly.api.domain.UserEntity;

public record ProfileResponse(UUID id, String fullName, String email, String phone, String role) {

    public static ProfileResponse from(UserEntity user) {
        return new ProfileResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getPhone(),
                user.getRole().name());
    }
}
