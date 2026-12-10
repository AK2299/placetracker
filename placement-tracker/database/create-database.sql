-- Replace the password placeholder before running as a MySQL administrator.
CREATE DATABASE IF NOT EXISTS placement_tracker
    CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;

CREATE USER IF NOT EXISTS 'placement_app'@'localhost'
    IDENTIFIED BY 'replace_with_your_password';

GRANT ALL PRIVILEGES ON placement_tracker.* TO 'placement_app'@'localhost';
