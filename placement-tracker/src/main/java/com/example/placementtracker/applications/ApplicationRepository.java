package com.example.placementtracker.applications;

import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.sql.Types;
import java.time.LocalDate;
import java.util.List;
import java.util.Objects;
import java.util.Optional;

@Repository
public class ApplicationRepository {
    private static final String SELECT_APPLICATIONS = """
            SELECT id, company, job_title, status, applied_on, location, notes
            FROM job_applications
            """;

    private static final RowMapper<JobApplication> APPLICATION_ROW = (row, index) ->
            new JobApplication(
                    row.getLong("id"),
                    row.getString("company"),
                    row.getString("job_title"),
                    ApplicationStatus.valueOf(row.getString("status")),
                    row.getObject("applied_on", LocalDate.class),
                    row.getString("location"),
                    row.getString("notes")
            );

    private final JdbcClient jdbc;

    public ApplicationRepository(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public List<JobApplication> findAll() {
        return jdbc.sql(SELECT_APPLICATIONS + "ORDER BY id DESC")
                .query(APPLICATION_ROW)
                .list();
    }

    public Optional<JobApplication> findById(long id) {
        return jdbc.sql(SELECT_APPLICATIONS + "WHERE id = :id")
                .param("id", id)
                .query(APPLICATION_ROW)
                .optional();
    }

    public JobApplication create(ApplicationRequest request) {
        var generatedId = new GeneratedKeyHolder();
        var insert = jdbc.sql("""
                INSERT INTO job_applications (company, job_title, status, applied_on, location, notes)
                VALUES (:company, :jobTitle, :status, :appliedOn, :location, :notes)
                """);
        bindApplication(insert, request).update(generatedId, "id");
        long id = Objects.requireNonNull(generatedId.getKey()).longValue();
        return new JobApplication(id, request.company(), request.jobTitle(), request.status(),
                request.appliedOn(), request.location(), request.notes());
    }

    @Transactional
    public Optional<JobApplication> update(long id, ApplicationRequest request) {
        var update = jdbc.sql("""
                UPDATE job_applications
                SET company = :company, job_title = :jobTitle, status = :status,
                    applied_on = :appliedOn, location = :location, notes = :notes
                WHERE id = :id
                """);
        bindApplication(update, request).param("id", id).update();
        return findById(id);
    }

    public boolean delete(long id) {
        return jdbc.sql("DELETE FROM job_applications WHERE id = :id")
                .param("id", id)
                .update() == 1;
    }

    private JdbcClient.StatementSpec bindApplication(
            JdbcClient.StatementSpec statement, ApplicationRequest request) {
        return statement
                .param("company", request.company())
                .param("jobTitle", request.jobTitle())
                .param("status", request.status().name())
                .param("appliedOn", request.appliedOn(), Types.DATE)
                .param("location", request.location(), Types.VARCHAR)
                .param("notes", request.notes(), Types.LONGVARCHAR);
    }
}
