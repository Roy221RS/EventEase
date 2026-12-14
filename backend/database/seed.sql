-- Repeatable local demo seed. WARNING: this resets existing sample data by
-- truncating all eight EventEase tables before loading the records below.
-- Run only against a local development database. Triggers remain enabled.

USE eventease;

SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE feedback;
TRUNCATE TABLE attendance;
TRUNCATE TABLE registrations;
TRUNCATE TABLE events;
TRUNCATE TABLE venues;
TRUNCATE TABLE categories;
TRUNCATE TABLE admins;
TRUNCATE TABLE students;
SET FOREIGN_KEY_CHECKS = 1;

INSERT INTO admins (admin_id, full_name, email, password_hash) VALUES
  (1, 'Admin User', 'admin@eventease.edu',
   'scrypt:32768:8:1$ScaugO7Eta6HSNc1$90aad402d4f2b4d890736f642a40ed9d909892325035d8b56efd21f6c3eb70fef51f21cd0d7ee74a324d9520cf47a70a6532f2bef19d0f0a7b59d42425c695eb'),
  (2, 'Faculty Coordinator', 'faculty@eventease.edu',
   'scrypt:32768:8:1$ScaugO7Eta6HSNc1$90aad402d4f2b4d890736f642a40ed9d909892325035d8b56efd21f6c3eb70fef51f21cd0d7ee74a324d9520cf47a70a6532f2bef19d0f0a7b59d42425c695eb');

INSERT INTO students
  (student_id, full_name, email, password_hash, department, academic_year) VALUES
  (1, 'Aarav Sharma', 'aarav@eventease.edu',
   'scrypt:32768:8:1$gcG8PlOr0urnlLKs$affc31198c915094f6cba29e34a359ee2b56ee1134e7cc098ded321fdaaa834732b07a5b0059705589aa3c660b0b7b8bb00eb3faa9e1d054c5eb5b22b9bbc06c',
   'Computer Science', '2024-2028'),
  (2, 'Meera Nair', 'meera@eventease.edu',
   'scrypt:32768:8:1$gcG8PlOr0urnlLKs$affc31198c915094f6cba29e34a359ee2b56ee1134e7cc098ded321fdaaa834732b07a5b0059705589aa3c660b0b7b8bb00eb3faa9e1d054c5eb5b22b9bbc06c',
   'Computer Science', '2024-2028'),
  (3, 'Rohan Das', 'rohan@eventease.edu',
   'scrypt:32768:8:1$gcG8PlOr0urnlLKs$affc31198c915094f6cba29e34a359ee2b56ee1134e7cc098ded321fdaaa834732b07a5b0059705589aa3c660b0b7b8bb00eb3faa9e1d054c5eb5b22b9bbc06c',
   'Mechanical', '2023-2027'),
  (4, 'Priya Patel', 'priya@eventease.edu',
   'scrypt:32768:8:1$gcG8PlOr0urnlLKs$affc31198c915094f6cba29e34a359ee2b56ee1134e7cc098ded321fdaaa834732b07a5b0059705589aa3c660b0b7b8bb00eb3faa9e1d054c5eb5b22b9bbc06c',
   'Electronics', '2024-2028'),
  (5, 'Kabir Singh', 'kabir@eventease.edu',
   'scrypt:32768:8:1$gcG8PlOr0urnlLKs$affc31198c915094f6cba29e34a359ee2b56ee1134e7cc098ded321fdaaa834732b07a5b0059705589aa3c660b0b7b8bb00eb3faa9e1d054c5eb5b22b9bbc06c',
   'Civil', '2023-2027'),
  (6, 'Ananya Iyer', 'ananya@eventease.edu',
   'scrypt:32768:8:1$gcG8PlOr0urnlLKs$affc31198c915094f6cba29e34a359ee2b56ee1134e7cc098ded321fdaaa834732b07a5b0059705589aa3c660b0b7b8bb00eb3faa9e1d054c5eb5b22b9bbc06c',
   'Business', '2024-2028'),
  (7, 'Ishaan Kapoor', 'ishaan@eventease.edu',
   'scrypt:32768:8:1$gcG8PlOr0urnlLKs$affc31198c915094f6cba29e34a359ee2b56ee1134e7cc098ded321fdaaa834732b07a5b0059705589aa3c660b0b7b8bb00eb3faa9e1d054c5eb5b22b9bbc06c',
   'Arts', '2023-2027'),
  (8, 'Sana Qureshi', 'sana@eventease.edu',
   'scrypt:32768:8:1$gcG8PlOr0urnlLKs$affc31198c915094f6cba29e34a359ee2b56ee1134e7cc098ded321fdaaa834732b07a5b0059705589aa3c660b0b7b8bb00eb3faa9e1d054c5eb5b22b9bbc06c',
   'Computer Science', '2023-2027'),
  (9, 'Dev Patel', 'dev@eventease.edu',
   'scrypt:32768:8:1$gcG8PlOr0urnlLKs$affc31198c915094f6cba29e34a359ee2b56ee1134e7cc098ded321fdaaa834732b07a5b0059705589aa3c660b0b7b8bb00eb3faa9e1d054c5eb5b22b9bbc06c',
   'Mechanical', '2024-2028'),
  (10, 'Nisha Menon', 'nisha@eventease.edu',
   'scrypt:32768:8:1$gcG8PlOr0urnlLKs$affc31198c915094f6cba29e34a359ee2b56ee1134e7cc098ded321fdaaa834732b07a5b0059705589aa3c660b0b7b8bb00eb3faa9e1d054c5eb5b22b9bbc06c',
   'Electronics', '2023-2027'),
  (11, 'Vikram Rao', 'vikram@eventease.edu',
   'scrypt:32768:8:1$gcG8PlOr0urnlLKs$affc31198c915094f6cba29e34a359ee2b56ee1134e7cc098ded321fdaaa834732b07a5b0059705589aa3c660b0b7b8bb00eb3faa9e1d054c5eb5b22b9bbc06c',
   'Civil', '2024-2028'),
  (12, 'Leah Fernandez', 'leah@eventease.edu',
   'scrypt:32768:8:1$gcG8PlOr0urnlLKs$affc31198c915094f6cba29e34a359ee2b56ee1134e7cc098ded321fdaaa834732b07a5b0059705589aa3c660b0b7b8bb00eb3faa9e1d054c5eb5b22b9bbc06c',
   'Business', '2023-2027'),
  (13, 'Arjun Bose', 'arjun@eventease.edu',
   'scrypt:32768:8:1$gcG8PlOr0urnlLKs$affc31198c915094f6cba29e34a359ee2b56ee1134e7cc098ded321fdaaa834732b07a5b0059705589aa3c660b0b7b8bb00eb3faa9e1d054c5eb5b22b9bbc06c',
   'Arts', '2024-2028'),
  (14, 'Tara Joshi', 'tara@eventease.edu',
   'scrypt:32768:8:1$gcG8PlOr0urnlLKs$affc31198c915094f6cba29e34a359ee2b56ee1134e7cc098ded321fdaaa834732b07a5b0059705589aa3c660b0b7b8bb00eb3faa9e1d054c5eb5b22b9bbc06c',
   'Computer Science', '2024-2028'),
  (15, 'Omar Haddad', 'omar@eventease.edu',
   'scrypt:32768:8:1$gcG8PlOr0urnlLKs$affc31198c915094f6cba29e34a359ee2b56ee1134e7cc098ded321fdaaa834732b07a5b0059705589aa3c660b0b7b8bb00eb3faa9e1d054c5eb5b22b9bbc06c',
   'Mechanical', '2023-2027');

INSERT INTO categories (category_id, category_name, description) VALUES
  (1, 'Technology', 'Hackathons, coding contests, and technical workshops'),
  (2, 'Cultural', 'Music, dance, theatre, and cultural festivals'),
  (3, 'Sports', 'Tournaments and fitness activities'),
  (4, 'Career', 'Placements, talks, and professional development'),
  (5, 'Wellness', 'Health, sustainability, and personal wellbeing');

INSERT INTO venues (venue_id, venue_name, location, capacity) VALUES
  (1, 'Main Auditorium', 'Academic Block A', 300),
  (2, 'Innovation Lab', 'Engineering Block C', 60),
  (3, 'Open Air Theatre', 'Central Campus', 200),
  (4, 'Sports Complex', 'South Campus', 120),
  (5, 'Seminar Hall', 'Library Annex', 80);

-- Events that will have registration history start as published. Counters are
-- initialized to zero and are maintained by the registration triggers.
INSERT INTO events
  (event_id, title, description, category_id, venue_id, starts_at, ends_at,
   max_capacity, registered_count, status, created_by) VALUES
  (1, 'AI Hackathon', 'Build an applied AI solution in a one-day team challenge.',
   1, 2, '2026-11-15 09:00:00', '2026-11-15 17:00:00', 8, 0, 'published', 1),
  (2, 'Campus Cultural Night', 'An evening of music, dance, and student theatre.',
   2, 3, '2026-10-25 18:00:00', '2026-10-25 21:30:00', 100, 0, 'published', 1),
  (3, 'Cloud Career Summit', 'Industry talks and resume clinics for placement preparation.',
   4, 1, '2026-11-01 10:00:00', '2026-11-01 16:00:00', 80, 0, 'published', 2),
  (4, 'Robotics Workshop', 'Hands-on introduction to sensors and mobile robots.',
   1, 2, '2026-10-05 09:30:00', '2026-10-05 13:30:00', 4, 0, 'published', 1),
  (5, 'Cricket League Final', 'Inter-department cricket championship final.',
   3, 4, '2026-11-20 15:00:00', '2026-11-20 18:00:00', 120, 0, 'published', 2),
  (6, 'Web Development Bootcamp', 'Coding workshop with team project demonstrations.',
   1, 5, '2026-09-10 09:00:00', '2026-09-10 16:00:00', 40, 0, 'published', 1),
  (7, 'Sustainability Fair', 'Student projects and practical campus sustainability ideas.',
   5, 3, '2027-01-20 10:00:00', '2027-01-20 16:00:00', 30, 0, 'published', 2),
  (8, 'Career Resume Clinic', 'One-to-one resume reviews with career advisors.',
   4, 5, '2027-02-11 13:00:00', '2027-02-11 17:00:00', 5, 0, 'published', 1),
  (9, 'Campus Open Mic', 'A student-run evening of poetry, music, and comedy.',
   2, 3, '2027-03-08 18:00:00', '2027-03-08 21:00:00', 40, 0, 'published', 2),
  (10, 'Sunrise Yoga', 'A guided outdoor yoga and mindfulness session.',
   5, 4, '2027-01-10 07:00:00', '2027-01-10 08:30:00', 25, 0, 'published', 1),
  (11, 'Data Visualization Challenge', 'Create clear visual stories from open datasets.',
   1, 2, '2027-04-04 09:00:00', '2027-04-04 15:00:00', 20, 0, 'published', 2),
  (12, 'Draft Alumni Panel', 'Planning-only draft event not yet open for registration.',
   4, 1, '2027-05-15 11:00:00', '2027-05-15 13:00:00', 50, 0, 'draft', 2);

-- Insert confirmed registrations only for published events. Their seat counts
-- are incremented atomically by trg_registration_before_insert.
INSERT INTO registrations (registration_id, student_id, event_id, status) VALUES
  (1, 1, 1, 'confirmed'),
  (2, 2, 1, 'confirmed'),
  (3, 3, 1, 'confirmed'),
  (4, 4, 1, 'confirmed'),
  (5, 1, 2, 'confirmed'),
  (6, 5, 2, 'confirmed'),
  (7, 6, 2, 'confirmed'),
  (8, 7, 2, 'confirmed'),
  (9, 8, 2, 'confirmed'),
  (10, 2, 3, 'confirmed'),
  (11, 9, 3, 'confirmed'),
  (12, 10, 3, 'confirmed'),
  (13, 11, 3, 'confirmed'),
  (14, 1, 4, 'confirmed'),
  (15, 2, 4, 'confirmed'),
  (16, 3, 4, 'confirmed'),
  (17, 4, 4, 'confirmed'),
  (18, 5, 5, 'confirmed'),
  (19, 6, 5, 'confirmed'),
  (20, 7, 5, 'confirmed'),
  (21, 8, 6, 'confirmed'),
  (22, 9, 6, 'confirmed'),
  (23, 10, 6, 'confirmed'),
  (24, 11, 6, 'confirmed'),
  (25, 12, 7, 'confirmed'),
  (26, 13, 7, 'confirmed'),
  (27, 1, 8, 'confirmed'),
  (28, 2, 8, 'confirmed'),
  (29, 3, 8, 'confirmed'),
  (30, 4, 8, 'confirmed'),
  (31, 5, 8, 'confirmed'),
  (32, 14, 10, 'confirmed');

-- Record cancellations through the status-update trigger so each event count
-- stays synchronized with its confirmed registrations.
UPDATE registrations
SET status = 'cancelled'
WHERE registration_id IN (4, 9, 13, 17, 24);

-- Attendance is limited to confirmed registrations from past events.
INSERT INTO attendance (registration_id, attendance_status, marked_by) VALUES
  (1, 'present', 2),
  (2, 'absent', 2),
  (3, 'present', 2),
  (5, 'present', 1),
  (6, 'absent', 1),
  (8, 'present', 1),
  (10, 'present', 2),
  (11, 'absent', 2),
  (12, 'present', 2),
  (14, 'present', 1),
  (15, 'absent', 1),
  (16, 'present', 1),
  (18, 'present', 2),
  (19, 'absent', 2),
  (20, 'present', 2),
  (21, 'present', 1),
  (22, 'absent', 1),
  (23, 'present', 1);

-- Every feedback row references a confirmed registration marked present above.
INSERT INTO feedback (registration_id, rating, comments) VALUES
  (1, 5, 'Excellent challenge and well-organised mentoring.'),
  (3, 4, 'Great event; the final presentations were inspiring.'),
  (5, 5, 'A memorable evening with a wide range of performances.'),
  (8, 4, 'Great performances and a welcoming atmosphere.'),
  (10, 5, 'Useful career advice and practical resume suggestions.'),
  (12, 4, 'Helpful speakers and a well-run session.'),
  (14, 5, 'The robotics exercises were engaging and clear.'),
  (16, 4, 'Good hands-on session with helpful demonstrations.'),
  (18, 5, 'Exciting final and excellent event organisation.'),
  (20, 4, 'Fun competition with a great campus atmosphere.'),
  (21, 5, 'Practical examples made the workshop easy to follow.'),
  (23, 4, 'Useful material and a supportive instructor.');

-- Historical events can be marked completed only after their trigger-validated
-- registrations, attendance, and feedback have been inserted.
UPDATE events
SET status = 'completed'
WHERE event_id IN (1, 2, 3, 4, 5, 6);
