package com.slotly.api.parcel;

import java.util.List;
import java.util.UUID;

import com.slotly.api.auth.CurrentUser;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/parcels")
public class ParcelController {

    private final ParcelService parcelService;

    public ParcelController(ParcelService parcelService) {
        this.parcelService = parcelService;
    }

    @GetMapping
    public List<ParcelResponse> list(Authentication authentication) {
        return parcelService.list(CurrentUser.id(authentication));
    }

    @GetMapping("/{id}")
    public ParcelResponse get(@PathVariable UUID id, Authentication authentication) {
        return parcelService.get(id, CurrentUser.id(authentication));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ParcelResponse add(
            @Valid @RequestBody ParcelCreateRequest request,
            Authentication authentication) {
        return parcelService.add(request, CurrentUser.id(authentication));
    }

    @PatchMapping("/{id}")
    public ParcelResponse update(
            @PathVariable UUID id,
            @Valid @RequestBody ParcelUpdateRequest request,
            Authentication authentication) {
        return parcelService.update(id, request, CurrentUser.id(authentication));
    }
}
