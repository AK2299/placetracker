-- Optional sample data. Run once after the application starts.
USE placement_tracker;

INSERT INTO job_applications (company, job_title, status, applied_on, location, notes)
VALUES
    ('Cedarline Systems', 'Graduate Software Engineer', 'OFFER',
     CURRENT_DATE - INTERVAL 18 DAY, 'Chennai', 'Review the offer letter.'),
    ('Aster Grid', 'QA Engineer Trainee', 'REJECTED',
     CURRENT_DATE - INTERVAL 14 DAY, 'Coimbatore', 'Review feedback before the next interview.'),
    ('Fieldstone Labs', 'Data Analyst Intern', 'INTERVIEWING',
     CURRENT_DATE - INTERVAL 8 DAY, 'Bengaluru', 'Practise SQL joins and Python questions.'),
    ('Northbridge Digital', 'Java Developer Trainee', 'APPLIED',
     CURRENT_DATE - INTERVAL 3 DAY, 'Chennai', 'Submitted through the campus placement portal.'),
    ('Clearwater Analytics Studio', 'Business Intelligence Intern', 'SAVED',
     NULL, 'Remote', 'Prepare a tailored résumé.');
