package com.example.placementtracker.applications;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record ApplicationRequest(
        @NotBlank(message = "Enter a company name.")
        @Size(max = 120, message = "Use 120 characters or fewer for the company name.")
        String company,
        @NotBlank(message = "Enter a job title.")
        @Size(max = 160, message = "Use 160 characters or fewer for the job title.")
        String jobTitle,
        @NotNull(message = "Choose a status.")
        ApplicationStatus status,
        LocalDate appliedOn,
        @Size(max = 120, message = "Use 120 characters or fewer for the location.")
        String location,
        @Size(max = 2000, message = "Use 2,000 characters or fewer for notes.")
        String notes
) {
    public ApplicationRequest {
        company = strip(company);
        jobTitle = strip(jobTitle);
        location = strip(location);
        notes = strip(notes);
        if (appliedOn != null && (appliedOn.getYear() < 1000 || appliedOn.getYear() > 9999)) {
            throw new IllegalArgumentException("Application date is outside the MySQL DATE range.");
        }
    }

    private static String strip(String value) {
        return value == null || value.isBlank() ? null : value.strip();
    }
}
