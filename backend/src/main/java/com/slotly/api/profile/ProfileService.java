package com.slotly.api.profile;

import java.util.UUID;

import com.slotly.api.common.ApiException;
import com.slotly.api.domain.UserEntity;
import com.slotly.api.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProfileService {

    private final UserRepository userRepository;

    public ProfileService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public ProfileResponse get(UUID userId) {
        return ProfileResponse.from(findUser(userId));
    }

    @Transactional
    public ProfileResponse update(UUID userId, ProfileUpdateRequest request) {
        UserEntity user = findUser(userId);
        user.updateProfile(
                request.fullName().trim(),
                user.getEmail(),
                request.phone() == null ? null : request.phone().trim());
        return ProfileResponse.from(user);
    }

    private UserEntity findUser(UUID userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User profile was not found."));
    }
}
