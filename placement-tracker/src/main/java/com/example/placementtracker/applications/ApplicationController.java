package com.example.placementtracker.applications;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/applications")
public class ApplicationController {
    private final ApplicationRepository applications;

    public ApplicationController(ApplicationRepository applications) {
        this.applications = applications;
    }

    @GetMapping
    public List<JobApplication> list() {
        return applications.findAll();
    }

    @GetMapping("/{id}")
    public JobApplication get(@PathVariable long id) {
        return applications.findById(id).orElseThrow(this::notFound);
    }

    @PostMapping
    public ResponseEntity<JobApplication> create(@Valid @RequestBody ApplicationRequest request) {
        JobApplication saved = applications.create(request);
        URI location = URI.create("/api/applications/" + saved.id());
        return ResponseEntity.created(location).body(saved);
    }

    @PutMapping("/{id}")
    public JobApplication update(@PathVariable long id, @Valid @RequestBody ApplicationRequest request) {
        return applications.update(id, request).orElseThrow(this::notFound);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable long id) {
        if (!applications.delete(id)) {
            throw notFound();
        }
    }

    private ResponseStatusException notFound() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "This application could not be found.");
    }
}
