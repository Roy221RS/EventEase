-- DESTRUCTIVE: drops all EventEase tables and re-creates an empty database.
-- Intended only for local development; never run against shared/production data.

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS feedback;
DROP TABLE IF EXISTS attendance;
DROP TABLE IF EXISTS registrations;
DROP TABLE IF EXISTS events;
DROP TABLE IF EXISTS venues;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS admins;
DROP TABLE IF EXISTS students;
SET FOREIGN_KEY_CHECKS = 1;
