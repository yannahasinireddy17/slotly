package com.slotly.api.slot;

import java.util.List;
import java.util.UUID;

import com.slotly.api.auth.CurrentUser;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/bookings")
public class SlotBookingController {

    private final SlotBookingService bookingService;

    public SlotBookingController(SlotBookingService bookingService) {
        this.bookingService = bookingService;
    }

    @GetMapping
    public List<BookingResponse> list(Authentication authentication) {
        return bookingService.bookings(CurrentUser.id(authentication));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public BookingResponse book(
            @Valid @RequestBody BookingRequest request,
            Authentication authentication) {
        return bookingService.book(CurrentUser.id(authentication), request);
    }

    @PutMapping("/{id}")
    public BookingResponse reschedule(
            @PathVariable UUID id,
            @Valid @RequestBody RescheduleRequest request,
            Authentication authentication) {
        return bookingService.reschedule(CurrentUser.id(authentication), id, request);
    }

    @DeleteMapping("/{id}")
    public BookingResponse cancel(@PathVariable UUID id, Authentication authentication) {
        return bookingService.cancel(CurrentUser.id(authentication), id);
    }
}
