USE eventease;

DROP TEMPORARY TABLE IF EXISTS trigger_test_results;
CREATE TEMPORARY TABLE trigger_test_results (
  test_name VARCHAR(100) PRIMARY KEY,
  passed BOOLEAN NOT NULL
);

DELIMITER //

CREATE PROCEDURE run_trigger_tests()
BEGIN
  DECLARE rejected BOOLEAN DEFAULT FALSE;
  DECLARE duplicate_count INT DEFAULT 0;
  DECLARE mismatch_count INT DEFAULT 0;

  -- Full event registration must be rejected.
  SET rejected = FALSE;
  BEGIN
    DECLARE CONTINUE HANDLER FOR SQLEXCEPTION SET rejected = TRUE;
    INSERT INTO registrations (student_id, event_id, status)
    VALUES (5, 4, 'confirmed');
  END;
  INSERT INTO trigger_test_results VALUES ('full event rejected', rejected);

  -- Draft event registration must be rejected.
  SET rejected = FALSE;
  BEGIN
    DECLARE CONTINUE HANDLER FOR SQLEXCEPTION SET rejected = TRUE;
    INSERT INTO registrations (student_id, event_id, status)
    VALUES (5, 7, 'confirmed');
  END;
  INSERT INTO trigger_test_results VALUES ('draft event rejected', rejected);

  -- Duplicate student/event history row must be rejected.
  SET rejected = FALSE;
  BEGIN
    DECLARE CONTINUE HANDLER FOR SQLEXCEPTION SET rejected = TRUE;
    INSERT INTO registrations (student_id, event_id, status)
    VALUES (1, 1, 'confirmed');
  END;
  INSERT INTO trigger_test_results VALUES ('duplicate registration rejected', rejected);

  -- Cancel then re-register an existing row and restore the cancelled state.
  UPDATE registrations SET status = 'confirmed'
  WHERE student_id = 3 AND event_id = 1;
  UPDATE registrations SET status = 'cancelled'
  WHERE student_id = 3 AND event_id = 1;

  INSERT INTO trigger_test_results VALUES (
    'cancel and re-register maintain count',
    (SELECT registered_count = 2 FROM events WHERE event_id = 1)
  );

  -- Student/event identity changes must be rejected.
  SET rejected = FALSE;
  BEGIN
    DECLARE CONTINUE HANDLER FOR SQLEXCEPTION SET rejected = TRUE;
    UPDATE registrations SET student_id = 5
    WHERE registration_id = 1;
  END;
  INSERT INTO trigger_test_results VALUES ('registration identity protected', rejected);

  -- Attendance for a cancelled registration must be rejected.
  SET rejected = FALSE;
  BEGIN
    DECLARE CONTINUE HANDLER FOR SQLEXCEPTION SET rejected = TRUE;
    INSERT INTO attendance (registration_id, attendance_status, marked_by)
    VALUES (3, 'present', 1);
  END;
  INSERT INTO trigger_test_results VALUES ('cancelled attendance rejected', rejected);

  -- Feedback for an absent attendee must be rejected.
  SET rejected = FALSE;
  BEGIN
    DECLARE CONTINUE HANDLER FOR SQLEXCEPTION SET rejected = TRUE;
    INSERT INTO feedback (registration_id, rating, comments)
    VALUES (10, 4, 'Should be rejected');
  END;
  INSERT INTO trigger_test_results VALUES ('absent feedback rejected', rejected);

  -- Feedback from a present attendee is accepted.
  SET rejected = FALSE;
  DELETE FROM feedback
  WHERE registration_id = 11
    AND comments = 'Trigger acceptance test';
  BEGIN
    DECLARE CONTINUE HANDLER FOR SQLEXCEPTION SET rejected = TRUE;
    INSERT INTO feedback (registration_id, rating, comments)
    VALUES (11, 5, 'Trigger acceptance test');
  END;
  INSERT INTO trigger_test_results VALUES ('present feedback accepted',
    NOT rejected AND EXISTS (
      SELECT 1 FROM feedback WHERE registration_id = 11
    )
  );

  SELECT COUNT(*) INTO mismatch_count
  FROM events e
  LEFT JOIN (
    SELECT event_id, COUNT(*) AS confirmed_count
    FROM registrations
    WHERE status = 'confirmed'
    GROUP BY event_id
  ) r ON r.event_id = e.event_id
  WHERE e.registered_count <> COALESCE(r.confirmed_count, 0);

  INSERT INTO trigger_test_results VALUES (
    'registered_count invariant',
    mismatch_count = 0
  );
END//

DELIMITER ;

CALL run_trigger_tests();
DROP PROCEDURE run_trigger_tests;

SELECT test_name, passed FROM trigger_test_results;
