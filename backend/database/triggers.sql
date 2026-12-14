USE eventease;

DROP TRIGGER IF EXISTS trg_registration_before_insert;
DROP TRIGGER IF EXISTS trg_registration_before_update;
DROP TRIGGER IF EXISTS trg_attendance_before_insert;
DROP TRIGGER IF EXISTS trg_feedback_before_insert;

DELIMITER //

CREATE TRIGGER trg_registration_before_insert
BEFORE INSERT ON registrations
FOR EACH ROW
BEGIN
  IF NEW.status = 'confirmed' THEN
    UPDATE events
       SET registered_count = registered_count + 1
     WHERE event_id = NEW.event_id
       AND status = 'published'
       AND registered_count < max_capacity;

    IF ROW_COUNT() = 0 THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Registration rejected: event is full or not published';
    END IF;
  END IF;
END//

CREATE TRIGGER trg_registration_before_update
BEFORE UPDATE ON registrations
FOR EACH ROW
BEGIN
  IF NEW.student_id <> OLD.student_id OR NEW.event_id <> OLD.event_id THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Registration student_id and event_id cannot be changed';
  END IF;

  IF OLD.status = 'confirmed' AND NEW.status = 'cancelled' THEN
    UPDATE events
       SET registered_count = registered_count - 1
     WHERE event_id = OLD.event_id
       AND registered_count > 0;

    IF ROW_COUNT() = 0 THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Registration cancellation rejected: invalid seat count';
    END IF;
  ELSEIF OLD.status = 'cancelled' AND NEW.status = 'confirmed' THEN
    UPDATE events
       SET registered_count = registered_count + 1
     WHERE event_id = OLD.event_id
       AND status = 'published'
       AND registered_count < max_capacity;

    IF ROW_COUNT() = 0 THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Re-registration rejected: event is full or not published';
    END IF;
  END IF;
END//

CREATE TRIGGER trg_attendance_before_insert
BEFORE INSERT ON attendance
FOR EACH ROW
BEGIN
  IF NOT EXISTS (
    SELECT 1
      FROM registrations r
     WHERE r.registration_id = NEW.registration_id
       AND r.status = 'confirmed'
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Attendance rejected: registration is not confirmed';
  END IF;
END//

CREATE TRIGGER trg_feedback_before_insert
BEFORE INSERT ON feedback
FOR EACH ROW
BEGIN
  IF NOT EXISTS (
    SELECT 1
      FROM registrations r
      JOIN attendance a ON a.registration_id = r.registration_id
     WHERE r.registration_id = NEW.registration_id
       AND r.status = 'confirmed'
       AND a.attendance_status = 'present'
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Feedback rejected: attendee was not marked present';
  END IF;
END//

DELIMITER ;
