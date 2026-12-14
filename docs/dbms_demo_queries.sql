USE eventease;

-- 1. Most popular events by confirmed registrations.
SELECT e.event_id, e.title, COUNT(r.registration_id) AS confirmed_registrations
FROM events e
JOIN registrations r ON r.event_id = e.event_id
WHERE r.status = 'confirmed'
GROUP BY e.event_id, e.title
HAVING COUNT(r.registration_id) > 0
ORDER BY confirmed_registrations DESC, e.title;

-- 2. Registrations grouped by department.
SELECT s.department,
       COUNT(*) AS confirmed_registrations
FROM students s
JOIN registrations r ON r.student_id = s.student_id
WHERE r.status = 'confirmed'
GROUP BY s.department
ORDER BY confirmed_registrations DESC, s.department;

-- 3. Attendance percentage for each completed event.
SELECT e.event_id,
       e.title,
       COUNT(r.registration_id) AS confirmed_registrations,
       SUM(CASE WHEN a.attendance_status = 'present' THEN 1 ELSE 0 END) AS present_count,
       ROUND(
         100 * SUM(CASE WHEN a.attendance_status = 'present' THEN 1 ELSE 0 END)
         / NULLIF(COUNT(r.registration_id), 0),
         2
       ) AS attendance_percentage
FROM events e
LEFT JOIN registrations r
  ON r.event_id = e.event_id AND r.status = 'confirmed'
LEFT JOIN attendance a ON a.registration_id = r.registration_id
WHERE e.status = 'completed'
GROUP BY e.event_id, e.title
HAVING COUNT(r.registration_id) > 0;

-- 4. Average feedback rating for each event.
SELECT e.event_id, e.title,
       COUNT(f.feedback_id) AS feedback_count,
       ROUND(AVG(f.rating), 2) AS average_rating
FROM events e
JOIN registrations r ON r.event_id = e.event_id
JOIN feedback f ON f.registration_id = r.registration_id
GROUP BY e.event_id, e.title
HAVING AVG(f.rating) >= 1
ORDER BY average_rating DESC, e.title;

-- 5. Upcoming published events with remaining seats.
SELECT e.event_id, e.title, e.starts_at,
       (e.max_capacity - e.registered_count) AS available_seats
FROM events e
WHERE e.status = 'published'
  AND e.starts_at > NOW()
  AND e.registered_count < e.max_capacity
ORDER BY e.starts_at;

-- 6. Events with no registrations.
SELECT e.event_id, e.title
FROM events e
WHERE NOT EXISTS (
  SELECT 1
  FROM registrations r
  WHERE r.event_id = e.event_id
);

-- 7. Events with registrations above the average event registration count.
SELECT e.event_id, e.title, COUNT(r.registration_id) AS confirmed_registrations
FROM events e
JOIN registrations r
  ON r.event_id = e.event_id AND r.status = 'confirmed'
GROUP BY e.event_id, e.title
HAVING COUNT(r.registration_id) >
  (
    SELECT AVG(event_count)
    FROM (
      SELECT COUNT(*) AS event_count
      FROM registrations
      WHERE status = 'confirmed'
      GROUP BY event_id
    ) counts
  );
