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

INSERT INTO students (student_id, full_name, email, password_hash, department, academic_year) VALUES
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
   'Civil', '2023-2027');

INSERT INTO categories (category_id, category_name, description) VALUES
  (1, 'Technology', 'Hackathons, coding contests, and technical workshops'),
  (2, 'Cultural', 'Music, dance, theatre, and cultural festivals'),
  (3, 'Sports', 'Tournaments and fitness activities'),
  (4, 'Career', 'Placements, talks, and professional development');

INSERT INTO venues (venue_id, venue_name, location, capacity) VALUES
  (1, 'Main Auditorium', 'Academic Block A', 300),
  (2, 'Innovation Lab', 'Engineering Block C', 60),
  (3, 'Open Air Theatre', 'Central Campus', 200),
  (4, 'Sports Complex', 'South Campus', 120);

INSERT INTO events
  (event_id, title, description, category_id, venue_id, starts_at, ends_at,
   max_capacity, registered_count, status, created_by) VALUES
  (1, 'AI Hackathon', 'Build an applied AI solution in a one-day team challenge.',
   1, 2, '2027-01-18 09:00:00', '2027-01-18 17:00:00', 3, 0, 'published', 1),
  (2, 'Campus Cultural Night', 'An evening of music, dance, and student theatre.',
   2, 3, '2027-02-08 18:00:00', '2027-02-08 21:30:00', 100, 0, 'published', 1),
  (3, 'Cloud Career Summit', 'Industry talks and resume clinics for placement preparation.',
   4, 1, '2027-03-12 10:00:00', '2027-03-12 16:00:00', 80, 0, 'published', 2),
  (4, 'Robotics Workshop', 'Hands-on introduction to sensors and mobile robots.',
   1, 2, '2027-04-05 09:30:00', '2027-04-05 13:30:00', 2, 0, 'published', 1),
  (5, 'Cricket League Final', 'Inter-department cricket championship final.',
   3, 4, '2026-11-20 15:00:00', '2026-11-20 18:00:00', 120, 0, 'completed', 2),
  (6, 'Web Development Bootcamp', 'Completed coding workshop with project demos.',
   1, 2, '2026-10-10 09:00:00', '2026-10-10 16:00:00', 40, 0, 'completed', 1),
  (7, 'Draft Alumni Panel', 'Planning-only draft event not yet open for registration.',
   4, 1, '2027-05-15 11:00:00', '2027-05-15 13:00:00', 50, 0, 'draft', 2);

INSERT INTO registrations (registration_id, student_id, event_id, status) VALUES
  (1, 1, 1, 'confirmed'),
  (2, 2, 1, 'confirmed'),
  (3, 3, 1, 'cancelled'),
  (4, 1, 2, 'confirmed'),
  (5, 3, 2, 'confirmed'),
  (6, 4, 2, 'confirmed'),
  (7, 1, 4, 'confirmed'),
  (8, 2, 4, 'confirmed'),
  (9, 1, 5, 'confirmed'),
  (10, 2, 5, 'confirmed'),
  (11, 3, 5, 'confirmed'),
  (12, 1, 6, 'confirmed'),
  (13, 4, 6, 'confirmed'),
  (14, 5, 6, 'cancelled');

INSERT INTO attendance (registration_id, attendance_status, marked_by) VALUES
  (9, 'present', 2),
  (10, 'absent', 2),
  (11, 'present', 2),
  (12, 'present', 1),
  (13, 'present', 1);

INSERT INTO feedback (registration_id, rating, comments) VALUES
  (9, 5, 'Excellent final match atmosphere and organisation.'),
  (11, 4, 'Great event, with a few seating delays.'),
  (12, 5, 'Very practical workshop and clear examples.');
