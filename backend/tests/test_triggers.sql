-- Trigger tests use temporary fixture rows and roll back all data changes.
-- MySQL may still consume AUTO_INCREMENT values when a transaction rolls back.

USE eventease;

DROP TEMPORARY TABLE IF EXISTS trigger_test_results;
CREATE TEMPORARY TABLE trigger_test_results (
  test_id INT AUTO_INCREMENT PRIMARY KEY,
  test_name VARCHAR(120) NOT NULL,
  passed BOOLEAN NOT NULL,
  details VARCHAR(255) NOT NULL
) ENGINE=MEMORY;

DROP PROCEDURE IF EXISTS eventease_test_triggers;

DELIMITER //

CREATE PROCEDURE eventease_test_triggers()
BEGIN
  DECLARE v_errno INT DEFAULT 0;
  DECLARE v_pass BOOLEAN DEFAULT FALSE;
  DECLARE v_capacity_rejected BOOLEAN DEFAULT FALSE;
  DECLARE v_event_id INT DEFAULT NULL;
  DECLARE v_student_id INT DEFAULT NULL;
  DECLARE v_second_student_id INT DEFAULT NULL;
  DECLARE v_admin_id INT DEFAULT NULL;
  DECLARE v_registration_id INT DEFAULT NULL;
  DECLARE v_filler_registration_id INT DEFAULT NULL;
  DECLARE v_full_event_id INT DEFAULT NULL;
  DECLARE v_full_student_id INT DEFAULT NULL;
  DECLARE v_draft_event_id INT DEFAULT NULL;
  DECLARE v_draft_student_id INT DEFAULT NULL;
  DECLARE v_duplicate_event_id INT DEFAULT NULL;
  DECLARE v_duplicate_student_id INT DEFAULT NULL;
  DECLARE v_absent_registration_id INT DEFAULT NULL;
  DECLARE v_other_student_id INT DEFAULT NULL;
  DECLARE v_other_event_id INT DEFAULT NULL;
  DECLARE v_count_before INT DEFAULT NULL;
  DECLARE v_count_after INT DEFAULT NULL;
  DECLARE v_count_baseline INT DEFAULT NULL;
  DECLARE v_event_count INT DEFAULT 0;
  DECLARE v_mismatch_count INT DEFAULT 0;
  DECLARE v_feedback_count INT DEFAULT 0;

  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;

  START TRANSACTION;

  SET v_event_id = (
    SELECT e.event_id
    FROM events e
    WHERE e.status = 'published'
      AND e.registered_count < e.max_capacity
      AND (
        SELECT COUNT(*)
        FROM students s
        WHERE NOT EXISTS (
          SELECT 1
          FROM registrations r
          WHERE r.student_id = s.student_id
            AND r.event_id = e.event_id
        )
      ) >= 2
    ORDER BY e.starts_at DESC, e.event_id
    LIMIT 1
  );
  SET v_student_id = (
    SELECT s.student_id
    FROM students s
    WHERE NOT EXISTS (
      SELECT 1
      FROM registrations r
      WHERE r.student_id = s.student_id
        AND r.event_id = v_event_id
    )
    ORDER BY s.student_id
    LIMIT 1
  );
  SET v_second_student_id = (
    SELECT s.student_id
    FROM students s
    WHERE s.student_id <> v_student_id
      AND NOT EXISTS (
        SELECT 1
        FROM registrations r
        WHERE r.student_id = s.student_id
          AND r.event_id = v_event_id
      )
    ORDER BY s.student_id
    LIMIT 1
  );
  SET v_admin_id = (SELECT MIN(admin_id) FROM admins);

  -- A new confirmed registration must reserve exactly one seat.
  SET v_errno = 0;
  SET v_registration_id = NULL;
  SET v_count_before = (
    SELECT registered_count FROM events WHERE event_id = v_event_id
  );
  IF v_event_id IS NOT NULL AND v_student_id IS NOT NULL THEN
    BEGIN
      DECLARE CONTINUE HANDLER FOR SQLEXCEPTION
      BEGIN
        GET DIAGNOSTICS CONDITION 1 v_errno = MYSQL_ERRNO;
      END;
      INSERT INTO registrations (student_id, event_id, status)
      VALUES (v_student_id, v_event_id, 'confirmed');
    END;
    IF v_errno = 0 THEN
      SET v_registration_id = LAST_INSERT_ID();
    END IF;
  END IF;
  SET v_count_after = (
    SELECT registered_count FROM events WHERE event_id = v_event_id
  );
  SET v_pass = v_errno = 0
    AND v_registration_id IS NOT NULL
    AND v_count_after = v_count_before + 1
    AND EXISTS (
      SELECT 1
      FROM registrations
      WHERE registration_id = v_registration_id
        AND status = 'confirmed'
    );
  INSERT INTO trigger_test_results (test_name, passed, details)
  VALUES (
    'Successful registration reserves a seat',
    v_pass,
    IF(v_pass, 'Confirmed registration inserted and counter incremented once',
       CONCAT('Expected success; MySQL errno=', v_errno))
  );

  -- Full published events must reject an unregistered student.
  SET v_full_event_id = (
    SELECT e.event_id
    FROM events e
    WHERE e.status = 'published'
      AND e.registered_count >= e.max_capacity
    ORDER BY e.event_id
    LIMIT 1
  );
  SET v_full_student_id = (
    SELECT s.student_id
    FROM students s
    WHERE NOT EXISTS (
      SELECT 1
      FROM registrations r
      WHERE r.student_id = s.student_id
        AND r.event_id = v_full_event_id
    )
    ORDER BY s.student_id
    LIMIT 1
  );
  SET v_count_before = (
    SELECT registered_count FROM events WHERE event_id = v_full_event_id
  );
  SET v_errno = 0;
  IF v_full_event_id IS NOT NULL AND v_full_student_id IS NOT NULL THEN
    BEGIN
      DECLARE CONTINUE HANDLER FOR SQLEXCEPTION
      BEGIN
        GET DIAGNOSTICS CONDITION 1 v_errno = MYSQL_ERRNO;
      END;
      INSERT INTO registrations (student_id, event_id, status)
      VALUES (v_full_student_id, v_full_event_id, 'confirmed');
    END;
  END IF;
  SET v_count_after = (
    SELECT registered_count FROM events WHERE event_id = v_full_event_id
  );
  SET v_pass = v_full_event_id IS NOT NULL
    AND v_full_student_id IS NOT NULL
    AND v_errno = 1644
    AND v_count_after = v_count_before
    AND NOT EXISTS (
      SELECT 1
      FROM registrations
      WHERE student_id = v_full_student_id
        AND event_id = v_full_event_id
    );
  INSERT INTO trigger_test_results (test_name, passed, details)
  VALUES (
    'Full event registration is rejected',
    v_pass,
    IF(v_pass, 'Capacity trigger raised SQLSTATE 45000 without changing data',
       CONCAT('Expected trigger errno 1644; got ', COALESCE(v_errno, -1)))
  );

  -- A draft event must reject registrations even when seats are available.
  SET v_draft_event_id = (
    SELECT e.event_id
    FROM events e
    WHERE e.status = 'draft'
    ORDER BY e.event_id
    LIMIT 1
  );
  SET v_draft_student_id = (
    SELECT s.student_id
    FROM students s
    WHERE NOT EXISTS (
      SELECT 1
      FROM registrations r
      WHERE r.student_id = s.student_id
        AND r.event_id = v_draft_event_id
    )
    ORDER BY s.student_id
    LIMIT 1
  );
  SET v_count_before = (
    SELECT registered_count FROM events WHERE event_id = v_draft_event_id
  );
  SET v_errno = 0;
  IF v_draft_event_id IS NOT NULL AND v_draft_student_id IS NOT NULL THEN
    BEGIN
      DECLARE CONTINUE HANDLER FOR SQLEXCEPTION
      BEGIN
        GET DIAGNOSTICS CONDITION 1 v_errno = MYSQL_ERRNO;
      END;
      INSERT INTO registrations (student_id, event_id, status)
      VALUES (v_draft_student_id, v_draft_event_id, 'confirmed');
    END;
  END IF;
  SET v_count_after = (
    SELECT registered_count FROM events WHERE event_id = v_draft_event_id
  );
  SET v_pass = v_draft_event_id IS NOT NULL
    AND v_draft_student_id IS NOT NULL
    AND v_errno = 1644
    AND v_count_after = v_count_before
    AND NOT EXISTS (
      SELECT 1
      FROM registrations
      WHERE student_id = v_draft_student_id
        AND event_id = v_draft_event_id
    );
  INSERT INTO trigger_test_results (test_name, passed, details)
  VALUES (
    'Draft event registration is rejected',
    v_pass,
    IF(v_pass, 'Capacity trigger rejected the unpublished event',
       CONCAT('Expected trigger errno 1644; got ', COALESCE(v_errno, -1)))
  );

  -- Check a duplicate against a published event with spare capacity so the
  -- unique-key error, not the capacity trigger, is the expected failure.
  SET v_duplicate_event_id = (
    SELECT e.event_id
    FROM events e
    JOIN registrations r ON r.event_id = e.event_id
    WHERE e.status = 'published'
      AND e.registered_count < e.max_capacity
      AND r.status = 'confirmed'
    ORDER BY e.event_id, r.registration_id
    LIMIT 1
  );
  SET v_duplicate_student_id = (
    SELECT r.student_id
    FROM registrations r
    WHERE r.event_id = v_duplicate_event_id
      AND r.status = 'confirmed'
    ORDER BY r.registration_id
    LIMIT 1
  );
  SET v_count_before = (
    SELECT registered_count FROM events WHERE event_id = v_duplicate_event_id
  );
  SET v_errno = 0;
  IF v_duplicate_event_id IS NOT NULL
     AND v_duplicate_student_id IS NOT NULL THEN
    BEGIN
      DECLARE CONTINUE HANDLER FOR SQLEXCEPTION
      BEGIN
        GET DIAGNOSTICS CONDITION 1 v_errno = MYSQL_ERRNO;
      END;
      INSERT INTO registrations (student_id, event_id, status)
      VALUES (v_duplicate_student_id, v_duplicate_event_id, 'confirmed');
    END;
  END IF;
  SET v_count_after = (
    SELECT registered_count FROM events WHERE event_id = v_duplicate_event_id
  );
  SET v_pass = v_duplicate_event_id IS NOT NULL
    AND v_duplicate_student_id IS NOT NULL
    AND v_errno = 1062
    AND v_count_after = v_count_before
    AND (
      SELECT COUNT(*)
      FROM registrations
      WHERE student_id = v_duplicate_student_id
        AND event_id = v_duplicate_event_id
    ) = 1;
  INSERT INTO trigger_test_results (test_name, passed, details)
  VALUES (
    'Duplicate registration is rejected',
    v_pass,
    IF(v_pass, 'Unique constraint raised errno 1062 and the trigger increment rolled back',
       CONCAT('Expected duplicate-key errno 1062; got ', COALESCE(v_errno, -1)))
  );

  -- Test feedback without attendance while the transaction-created
  -- registration is confirmed and has no attendance record.
  SET v_errno = 0;
  IF v_registration_id IS NOT NULL THEN
    BEGIN
      DECLARE CONTINUE HANDLER FOR SQLEXCEPTION
      BEGIN
        GET DIAGNOSTICS CONDITION 1 v_errno = MYSQL_ERRNO;
      END;
      INSERT INTO feedback (registration_id, rating, comments)
      VALUES (v_registration_id, 4, 'Test feedback without attendance');
    END;
  END IF;
  SET v_pass = v_registration_id IS NOT NULL
    AND v_errno = 1644
    AND NOT EXISTS (
      SELECT 1 FROM feedback WHERE registration_id = v_registration_id
    );
  INSERT INTO trigger_test_results (test_name, passed, details)
  VALUES (
    'Feedback without attendance is rejected',
    v_pass,
    IF(v_pass, 'Eligibility trigger rejected registration with no attendance row',
       CONCAT('Expected trigger errno 1644; got ', COALESCE(v_errno, -1)))
  );

  -- Confirmed -> cancelled must decrement the counter by exactly one.
  SET v_count_before = (
    SELECT registered_count FROM events WHERE event_id = v_event_id
  );
  SET v_errno = 0;
  IF v_registration_id IS NOT NULL THEN
    BEGIN
      DECLARE CONTINUE HANDLER FOR SQLEXCEPTION
      BEGIN
        GET DIAGNOSTICS CONDITION 1 v_errno = MYSQL_ERRNO;
      END;
      UPDATE registrations
      SET status = 'cancelled'
      WHERE registration_id = v_registration_id
        AND status = 'confirmed';
    END;
  END IF;
  SET v_count_after = (
    SELECT registered_count FROM events WHERE event_id = v_event_id
  );
  SET v_pass = v_registration_id IS NOT NULL
    AND v_errno = 0
    AND v_count_after = v_count_before - 1
    AND EXISTS (
      SELECT 1 FROM registrations
      WHERE registration_id = v_registration_id
        AND status = 'cancelled'
    );
  INSERT INTO trigger_test_results (test_name, passed, details)
  VALUES (
    'Confirmed cancellation decrements counter',
    v_pass,
    IF(v_pass, 'Cancellation changed status and decremented registered_count once',
       CONCAT('Expected counter decrement; MySQL errno=', v_errno))
  );

  -- Cancelled registrations must not receive attendance.
  SET v_errno = 0;
  IF v_registration_id IS NOT NULL AND v_admin_id IS NOT NULL THEN
    BEGIN
      DECLARE CONTINUE HANDLER FOR SQLEXCEPTION
      BEGIN
        GET DIAGNOSTICS CONDITION 1 v_errno = MYSQL_ERRNO;
      END;
      INSERT INTO attendance (registration_id, attendance_status, marked_by)
      VALUES (v_registration_id, 'present', v_admin_id);
    END;
  END IF;
  SET v_pass = v_registration_id IS NOT NULL
    AND v_admin_id IS NOT NULL
    AND v_errno = 1644
    AND NOT EXISTS (
      SELECT 1 FROM attendance WHERE registration_id = v_registration_id
    );
  INSERT INTO trigger_test_results (test_name, passed, details)
  VALUES (
    'Attendance for cancelled registration is rejected',
    v_pass,
    IF(v_pass, 'Attendance trigger raised SQLSTATE 45000',
       CONCAT('Expected trigger errno 1644; got ', COALESCE(v_errno, -1)))
  );

  -- Temporarily make one remaining seat, fill it with a second student, and
  -- prove the cancelled registration cannot reclaim that seat. All changes
  -- are inside this procedure's transaction and are rolled back at the end.
  SET v_count_baseline = (
    SELECT registered_count FROM events WHERE event_id = v_event_id
  );
  SET v_errno = 0;
  IF v_event_id IS NOT NULL AND v_second_student_id IS NOT NULL
     AND v_registration_id IS NOT NULL THEN
    UPDATE events
    SET max_capacity = v_count_baseline + 1
    WHERE event_id = v_event_id;

    BEGIN
      DECLARE CONTINUE HANDLER FOR SQLEXCEPTION
      BEGIN
        GET DIAGNOSTICS CONDITION 1 v_errno = MYSQL_ERRNO;
      END;
      INSERT INTO registrations (student_id, event_id, status)
      VALUES (v_second_student_id, v_event_id, 'confirmed');
    END;
    IF v_errno = 0 THEN
      SET v_filler_registration_id = LAST_INSERT_ID();
    END IF;
  END IF;
  SET v_pass = v_event_id IS NOT NULL
    AND v_second_student_id IS NOT NULL
    AND v_filler_registration_id IS NOT NULL
    AND v_errno = 0
    AND (
      SELECT registered_count FROM events WHERE event_id = v_event_id
    ) = v_count_baseline + 1;
  SET v_capacity_rejected = FALSE;
  IF v_pass THEN
    SET v_errno = 0;
    BEGIN
      DECLARE CONTINUE HANDLER FOR SQLEXCEPTION
      BEGIN
        GET DIAGNOSTICS CONDITION 1 v_errno = MYSQL_ERRNO;
      END;
      UPDATE registrations
      SET status = 'confirmed'
      WHERE registration_id = v_registration_id
        AND status = 'cancelled';
    END;
    SET v_pass = v_errno = 1644
      AND EXISTS (
        SELECT 1 FROM registrations
        WHERE registration_id = v_registration_id
          AND status = 'cancelled'
      )
      AND (
        SELECT registered_count FROM events WHERE event_id = v_event_id
      ) = v_count_baseline + 1;
    SET v_capacity_rejected = v_pass;
  END IF;
  INSERT INTO trigger_test_results (test_name, passed, details)
  VALUES (
    'Re-registration at capacity is rejected',
    v_capacity_rejected,
    IF(v_capacity_rejected,
       'Reactivation raised SQLSTATE 45000 and left the full event unchanged',
       CONCAT('Expected capacity trigger errno 1644; got ',
              COALESCE(v_errno, -1)))
  );

  -- Free the fixture seat, then reactivation must succeed and reserve it.
  SET v_errno = 0;
  IF v_filler_registration_id IS NOT NULL THEN
    BEGIN
      DECLARE CONTINUE HANDLER FOR SQLEXCEPTION
      BEGIN
        GET DIAGNOSTICS CONDITION 1 v_errno = MYSQL_ERRNO;
      END;
      UPDATE registrations
      SET status = 'cancelled'
      WHERE registration_id = v_filler_registration_id
        AND status = 'confirmed';
    END;
  END IF;
  SET v_pass = v_filler_registration_id IS NOT NULL
    AND v_errno = 0
    AND (
      SELECT registered_count FROM events WHERE event_id = v_event_id
    ) = v_count_baseline;

  SET v_errno = 0;
  IF v_pass THEN
    BEGIN
      DECLARE CONTINUE HANDLER FOR SQLEXCEPTION
      BEGIN
        GET DIAGNOSTICS CONDITION 1 v_errno = MYSQL_ERRNO;
      END;
      UPDATE registrations
      SET status = 'confirmed'
      WHERE registration_id = v_registration_id
        AND status = 'cancelled';
    END;
  END IF;
  SET v_pass = v_pass
    AND v_errno = 0
    AND EXISTS (
      SELECT 1 FROM registrations
      WHERE registration_id = v_registration_id
        AND status = 'confirmed'
    )
    AND (
      SELECT registered_count FROM events WHERE event_id = v_event_id
    ) = v_count_baseline + 1;
  INSERT INTO trigger_test_results (test_name, passed, details)
  VALUES (
    'Cancelled registration reactivates when a seat is free',
    v_pass,
    IF(v_pass, 'Reactivation succeeded and reserved exactly one seat',
       CONCAT('Expected successful reactivation; MySQL errno=', v_errno))
  );

  -- Both registration identity columns are immutable.
  SET v_other_student_id = (
    SELECT student_id FROM students
    WHERE student_id <> v_student_id
    ORDER BY student_id
    LIMIT 1
  );
  SET v_errno = 0;
  IF v_registration_id IS NOT NULL AND v_other_student_id IS NOT NULL THEN
    BEGIN
      DECLARE CONTINUE HANDLER FOR SQLEXCEPTION
      BEGIN
        GET DIAGNOSTICS CONDITION 1 v_errno = MYSQL_ERRNO;
      END;
      UPDATE registrations
      SET student_id = v_other_student_id
      WHERE registration_id = v_registration_id;
    END;
  END IF;
  SET v_pass = v_registration_id IS NOT NULL
    AND v_other_student_id IS NOT NULL
    AND v_errno = 1644
    AND EXISTS (
      SELECT 1 FROM registrations
      WHERE registration_id = v_registration_id
        AND student_id = v_student_id
        AND event_id = v_event_id
    );
  INSERT INTO trigger_test_results (test_name, passed, details)
  VALUES (
    'Changing registration student_id is rejected',
    v_pass,
    IF(v_pass, 'Identity trigger rejected the student_id change',
       CONCAT('Expected trigger errno 1644; got ', COALESCE(v_errno, -1)))
  );

  SET v_other_event_id = (
    SELECT event_id FROM events
    WHERE event_id <> v_event_id
    ORDER BY event_id
    LIMIT 1
  );
  SET v_errno = 0;
  IF v_registration_id IS NOT NULL AND v_other_event_id IS NOT NULL THEN
    BEGIN
      DECLARE CONTINUE HANDLER FOR SQLEXCEPTION
      BEGIN
        GET DIAGNOSTICS CONDITION 1 v_errno = MYSQL_ERRNO;
      END;
      UPDATE registrations
      SET event_id = v_other_event_id
      WHERE registration_id = v_registration_id;
    END;
  END IF;
  SET v_pass = v_registration_id IS NOT NULL
    AND v_other_event_id IS NOT NULL
    AND v_errno = 1644
    AND EXISTS (
      SELECT 1 FROM registrations
      WHERE registration_id = v_registration_id
        AND student_id = v_student_id
        AND event_id = v_event_id
    );
  INSERT INTO trigger_test_results (test_name, passed, details)
  VALUES (
    'Changing registration event_id is rejected',
    v_pass,
    IF(v_pass, 'Identity trigger rejected the event_id change',
       CONCAT('Expected trigger errno 1644; got ', COALESCE(v_errno, -1)))
  );

  -- A confirmed registration may receive attendance.
  SET v_errno = 0;
  IF v_registration_id IS NOT NULL AND v_admin_id IS NOT NULL THEN
    BEGIN
      DECLARE CONTINUE HANDLER FOR SQLEXCEPTION
      BEGIN
        GET DIAGNOSTICS CONDITION 1 v_errno = MYSQL_ERRNO;
      END;
      INSERT INTO attendance (registration_id, attendance_status, marked_by)
      VALUES (v_registration_id, 'present', v_admin_id);
    END;
  END IF;
  SET v_pass = v_registration_id IS NOT NULL
    AND v_admin_id IS NOT NULL
    AND v_errno = 0
    AND EXISTS (
      SELECT 1 FROM attendance
      WHERE registration_id = v_registration_id
        AND attendance_status = 'present'
    );
  INSERT INTO trigger_test_results (test_name, passed, details)
  VALUES (
    'Attendance for confirmed registration is accepted',
    v_pass,
    IF(v_pass, 'Present attendance inserted for confirmed registration',
       CONCAT('Expected successful attendance; MySQL errno=', v_errno))
  );

  -- Feedback must fail for an existing absent attendee.
  SET v_absent_registration_id = (
    SELECT r.registration_id
    FROM registrations r
    JOIN attendance a ON a.registration_id = r.registration_id
    WHERE r.status = 'confirmed'
      AND a.attendance_status = 'absent'
      AND NOT EXISTS (
        SELECT 1 FROM feedback f
        WHERE f.registration_id = r.registration_id
      )
    ORDER BY r.registration_id
    LIMIT 1
  );
  SET v_errno = 0;
  IF v_absent_registration_id IS NOT NULL THEN
    BEGIN
      DECLARE CONTINUE HANDLER FOR SQLEXCEPTION
      BEGIN
        GET DIAGNOSTICS CONDITION 1 v_errno = MYSQL_ERRNO;
      END;
      INSERT INTO feedback (registration_id, rating, comments)
      VALUES (v_absent_registration_id, 3, 'Test feedback for absent attendee');
    END;
  END IF;
  SET v_pass = v_absent_registration_id IS NOT NULL
    AND v_errno = 1644
    AND NOT EXISTS (
      SELECT 1 FROM feedback
      WHERE registration_id = v_absent_registration_id
    );
  INSERT INTO trigger_test_results (test_name, passed, details)
  VALUES (
    'Feedback for absent attendee is rejected',
    v_pass,
    IF(v_pass, 'Eligibility trigger rejected absent attendance',
       CONCAT('Expected trigger errno 1644; got ', COALESCE(v_errno, -1)))
  );

  -- Present attendance may submit feedback, but the unique relation allows
  -- only one feedback row for a registration.
  SET v_errno = 0;
  IF v_registration_id IS NOT NULL THEN
    BEGIN
      DECLARE CONTINUE HANDLER FOR SQLEXCEPTION
      BEGIN
        GET DIAGNOSTICS CONDITION 1 v_errno = MYSQL_ERRNO;
      END;
      INSERT INTO feedback (registration_id, rating, comments)
      VALUES (v_registration_id, 5, 'Trigger test: present attendee');
    END;
  END IF;
  SET v_pass = v_registration_id IS NOT NULL
    AND v_errno = 0
    AND EXISTS (
      SELECT 1 FROM feedback
      WHERE registration_id = v_registration_id
        AND rating = 5
    );
  INSERT INTO trigger_test_results (test_name, passed, details)
  VALUES (
    'Feedback for present attendee is accepted',
    v_pass,
    IF(v_pass, 'Feedback inserted for confirmed present attendee',
       CONCAT('Expected successful feedback; MySQL errno=', v_errno))
  );

  SET v_errno = 0;
  IF v_registration_id IS NOT NULL THEN
    BEGIN
      DECLARE CONTINUE HANDLER FOR SQLEXCEPTION
      BEGIN
        GET DIAGNOSTICS CONDITION 1 v_errno = MYSQL_ERRNO;
      END;
      INSERT INTO feedback (registration_id, rating, comments)
      VALUES (v_registration_id, 4, 'Duplicate trigger test feedback');
    END;
  END IF;
  SET v_feedback_count = (
    SELECT COUNT(*) FROM feedback
    WHERE registration_id = v_registration_id
  );
  SET v_pass = v_registration_id IS NOT NULL
    AND v_errno = 1062
    AND v_feedback_count = 1;
  INSERT INTO trigger_test_results (test_name, passed, details)
  VALUES (
    'Duplicate feedback is rejected',
    v_pass,
    IF(v_pass, 'Unique constraint raised errno 1062',
       CONCAT('Expected duplicate-key errno 1062; got ', COALESCE(v_errno, -1)))
  );

  -- The counter must match confirmed registrations for every event.
  SELECT COUNT(*) INTO v_mismatch_count
  FROM events e
  LEFT JOIN (
    SELECT event_id, COUNT(*) AS confirmed_count
    FROM registrations
    WHERE status = 'confirmed'
    GROUP BY event_id
  ) r ON r.event_id = e.event_id
  WHERE e.registered_count <> COALESCE(r.confirmed_count, 0);
  SELECT COUNT(*) INTO v_event_count FROM events;
  SET v_pass = v_event_count > 0 AND v_mismatch_count = 0;
  INSERT INTO trigger_test_results (test_name, passed, details)
  VALUES (
    'registered_count matches confirmed rows for every event',
    v_pass,
    IF(v_pass, 'No counter mismatches found',
       IF(v_event_count = 0, 'No events available to check',
          CONCAT(v_mismatch_count, ' event counter mismatch(es) found')))
  );

  ROLLBACK;
END//

DELIMITER ;

CALL eventease_test_triggers();
DROP PROCEDURE eventease_test_triggers;

SELECT test_name,
       IF(passed, 'PASS', 'FAIL') AS result,
       details
FROM trigger_test_results
ORDER BY test_id;

SELECT IF(SUM(passed = FALSE) = 0, 'ALL TESTS PASSED', 'FAILURES DETECTED')
         AS overall_result,
       SUM(passed = TRUE) AS passed_count,
       SUM(passed = FALSE) AS failed_count,
       COUNT(*) AS total_tests
FROM trigger_test_results;
