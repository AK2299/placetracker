package com.example.placementtracker.applications;

import java.time.LocalDate;

public record JobApplication(
        long id,
        String company,
        String jobTitle,
        ApplicationStatus status,
        LocalDate appliedOn,
        String location,
        String notes
) {
}
