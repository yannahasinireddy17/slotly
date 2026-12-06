package com.slotly.api.profile;

import com.slotly.api.auth.CurrentUser;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {

    private final ProfileService profileService;

    public ProfileController(ProfileService profileService) {
        this.profileService = profileService;
    }

    @GetMapping
    public ProfileResponse get(Authentication authentication) {
        return profileService.get(CurrentUser.id(authentication));
    }

    @PatchMapping
    public ProfileResponse update(
            @Valid @RequestBody ProfileUpdateRequest request,
            Authentication authentication) {
        return profileService.update(CurrentUser.id(authentication), request);
    }
}
