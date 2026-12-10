CREATE TABLE job_applications (
    id BIGINT NOT NULL AUTO_INCREMENT,
    company VARCHAR(120) NOT NULL,
    job_title VARCHAR(160) NOT NULL,
    status VARCHAR(16) COLLATE utf8mb4_0900_bin NOT NULL,
    applied_on DATE,
    location VARCHAR(120),
    notes TEXT,
    PRIMARY KEY (id),
    CONSTRAINT chk_application_status
        CHECK (status IN ('SAVED', 'APPLIED', 'INTERVIEWING', 'OFFER', 'REJECTED'))
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;
