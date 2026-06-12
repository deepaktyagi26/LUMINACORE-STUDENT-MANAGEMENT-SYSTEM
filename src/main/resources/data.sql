-- ============================================================
--   Student Management System — data.sql (ENTITY-MATCHED)
--   Place in: src/main/resources/data.sql
-- ============================================================

-- ============================================================
-- 0. CLEANUP — Har restart par fresh data (FK checks off)
-- ============================================================
SET FOREIGN_KEY_CHECKS = 0;

TRUNCATE TABLE notices;
TRUNCATE TABLE assignment_submissions;
TRUNCATE TABLE assignments;
TRUNCATE TABLE timetable;
TRUNCATE TABLE attendance;
TRUNCATE TABLE marks;
TRUNCATE TABLE exam_types;
TRUNCATE TABLE students;
TRUNCATE TABLE teachers;
TRUNCATE TABLE users;
TRUNCATE TABLE classes;
TRUNCATE TABLE subjects;
TRUNCATE TABLE academic_years;
TRUNCATE TABLE schools;

SET FOREIGN_KEY_CHECKS = 1;


-- ============================================================
-- 1. SCHOOLS
-- ============================================================
INSERT INTO schools (school_id, name, address, phone, email, website, logo_url, created_at, updated_at) VALUES
(1, 'Greenfield Public School', '12 MG Road, Mysuru, Karnataka 570001',
 '0821-2345678', 'info@greenfield.edu.in', 'www.greenfield.edu.in', NULL, NOW(), NOW());

-- ============================================================
-- 2. ACADEMIC YEARS
-- ============================================================
INSERT INTO academic_years (year_id, school_id, label, start_date, end_date, is_current, created_at, updated_at) VALUES
(1, 1, '2024-2025', '2024-06-01', '2025-03-31', 1, NOW(), NOW());

-- ============================================================
-- 3. CLASSES  (table name = "classes" from SchoolClass entity)
-- ============================================================
INSERT INTO classes (class_id, school_id, grade, section, capacity, room_number, created_at, updated_at) VALUES
(1, 1, '8',  'C', 38, 'R-101', NOW(), NOW()),
(2, 1, '9',  'B', 35, 'R-201', NOW(), NOW()),
(3, 1, '10', 'A', 35, 'R-301', NOW(), NOW()),
(4, 1, '11', 'A', 30, 'R-401', NOW(), NOW()),
(5, 1, '12', 'B', 28, 'R-402', NOW(), NOW());

-- ============================================================
-- 4. SUBJECTS
-- subject_type ENUM: theory | practical | both  (SubjectType enum)
-- ============================================================
INSERT INTO subjects (subject_id, school_id, name, code, subject_type, max_theory, max_practical, pass_marks, created_at, updated_at) VALUES
(1, 1, 'Mathematics',      'MATH10', 'theory',    100,  0, 35, NOW(), NOW()),
(2, 1, 'Science',          'SCI10',  'both',       70, 30, 35, NOW(), NOW()),
(3, 1, 'English',          'ENG10',  'theory',    100,  0, 35, NOW(), NOW()),
(4, 1, 'History',          'HIST10', 'theory',    100,  0, 35, NOW(), NOW()),
(5, 1, 'Computer Science', 'CS10',   'both',       70, 30, 35, NOW(), NOW());

-- ============================================================
-- 5. USERS
-- role ENUM: PRINCIPAL | TEACHER | STUDENT
-- gender ENUM: male | female | other
-- password_hash column (not "password") — from User entity
-- Password = "Password@123" (BCrypt)
-- ============================================================

-- Principal
INSERT INTO users (user_id, school_id, role, full_name, email, phone, password_hash,
                   gender, date_of_birth, address, is_active, created_at, updated_at) VALUES
(1, 1, 'PRINCIPAL', 'Dr. Priya Menon', 'principal@greenfield.edu.in', '9876543200',
 '$2a$10$uZAHe7P990b9f2MI.W90qe7f3VTkE3NCFOMKlEo6xzc5/vDmCuY72',
 'female', '1975-04-12', 'Mysuru, Karnataka', 1, NOW(), NOW());

-- Teachers
INSERT INTO users (user_id, school_id, role, full_name, email, phone, password_hash,
                   gender, date_of_birth, address, is_active, created_at, updated_at) VALUES
(2, 1, 'TEACHER', 'Rajan Krishnan',  'rajan@greenfield.edu.in',   '9876500001',
 '$2a$10$uZAHe7P990b9f2MI.W90qe7f3VTkE3NCFOMKlEo6xzc5/vDmCuY72', 'male',   '1985-07-15', 'Mysuru, Karnataka', 1, NOW(), NOW()),
(3, 1, 'TEACHER', 'Leena Pillai',    'leena@greenfield.edu.in',   '9876500002',
 '$2a$10$uZAHe7P990b9f2MI.W90qe7f3VTkE3NCFOMKlEo6xzc5/vDmCuY72', 'female', '1988-03-22', 'Mysuru, Karnataka', 1, NOW(), NOW()),
(4, 1, 'TEACHER', 'Amitabh Das',     'amitabh@greenfield.edu.in', '9876500003',
 '$2a$10$uZAHe7P990b9f2MI.W90qe7f3VTkE3NCFOMKlEo6xzc5/vDmCuY72', 'male',   '1980-11-08', 'Mysuru, Karnataka', 1, NOW(), NOW()),
(5, 1, 'TEACHER', 'Sunita Rao',      'sunita@greenfield.edu.in',  '9876500004',
 '$2a$10$uZAHe7P990b9f2MI.W90qe7f3VTkE3NCFOMKlEo6xzc5/vDmCuY72', 'female', '1990-01-30', 'Mysuru, Karnataka', 1, NOW(), NOW()),
(6, 1, 'TEACHER', 'Vikram Nair',     'vikram@greenfield.edu.in',  '9876500005',
 '$2a$10$uZAHe7P990b9f2MI.W90qe7f3VTkE3NCFOMKlEo6xzc5/vDmCuY72', 'male',   '1992-09-17', 'Mysuru, Karnataka', 1, NOW(), NOW());

-- Students
INSERT INTO users (user_id, school_id, role, full_name, email, phone, password_hash,
                   gender, date_of_birth, address, is_active, created_at, updated_at) VALUES
(7,  1, 'STUDENT', 'Aarav Sharma',  'aarav@greenfield.edu.in',  '9876600001',
 '$2a$10$uZAHe7P990b9f2MI.W90qe7f3VTkE3NCFOMKlEo6xzc5/vDmCuY72', 'male',   '2008-03-12', 'Mysuru, Karnataka', 1, NOW(), NOW()),
(8,  1, 'STUDENT', 'Diya Kapoor',   'diya@greenfield.edu.in',   '9876600002',
 '$2a$10$uZAHe7P990b9f2MI.W90qe7f3VTkE3NCFOMKlEo6xzc5/vDmCuY72', 'female', '2008-07-22', 'Mysuru, Karnataka', 1, NOW(), NOW()),
(9,  1, 'STUDENT', 'Rohan Mehta',   'rohan@greenfield.edu.in',  '9876600003',
 '$2a$10$uZAHe7P990b9f2MI.W90qe7f3VTkE3NCFOMKlEo6xzc5/vDmCuY72', 'male',   '2009-01-05', 'Mysuru, Karnataka', 1, NOW(), NOW()),
(10, 1, 'STUDENT', 'Priya Nair',    'pnair@greenfield.edu.in',  '9876600004',
 '$2a$10$uZAHe7P990b9f2MI.W90qe7f3VTkE3NCFOMKlEo6xzc5/vDmCuY72', 'female', '2007-11-18', 'Mysuru, Karnataka', 1, NOW(), NOW()),
(11, 1, 'STUDENT', 'Karan Singh',   'karan@greenfield.edu.in',  '9876600005',
 '$2a$10$uZAHe7P990b9f2MI.W90qe7f3VTkE3NCFOMKlEo6xzc5/vDmCuY72', 'male',   '2006-05-30', 'Mysuru, Karnataka', 1, NOW(), NOW()),
(12, 1, 'STUDENT', 'Ananya Gupta',  'ananya@greenfield.edu.in', '9876600006',
 '$2a$10$uZAHe7P990b9f2MI.W90qe7f3VTkE3NCFOMKlEo6xzc5/vDmCuY72', 'female', '2010-08-14', 'Mysuru, Karnataka', 1, NOW(), NOW()),
(13, 1, 'STUDENT', 'Arjun Verma',   'arjun@greenfield.edu.in',  '9876600007',
 '$2a$10$uZAHe7P990b9f2MI.W90qe7f3VTkE3NCFOMKlEo6xzc5/vDmCuY72', 'male',   '2008-05-20', 'Mysuru, Karnataka', 1, NOW(), NOW()),
(14, 1, 'STUDENT', 'Sneha Patel',   'sneha@greenfield.edu.in',  '9876600008',
 '$2a$10$uZAHe7P990b9f2MI.W90qe7f3VTkE3NCFOMKlEo6xzc5/vDmCuY72', 'female', '2008-09-11', 'Mysuru, Karnataka', 1, NOW(), NOW()),
(15, 1, 'STUDENT', 'Dev Malhotra',  'dev@greenfield.edu.in',    '9876600009',
 '$2a$10$uZAHe7P990b9f2MI.W90qe7f3VTkE3NCFOMKlEo6xzc5/vDmCuY72', 'male',   '2008-12-03', 'Mysuru, Karnataka', 1, NOW(), NOW()),
(16, 1, 'STUDENT', 'Riya Joshi',    'riya@greenfield.edu.in',   '9876600010',
 '$2a$10$uZAHe7P990b9f2MI.W90qe7f3VTkE3NCFOMKlEo6xzc5/vDmCuY72', 'female', '2008-02-28', 'Mysuru, Karnataka', 1, NOW(), NOW());

-- ============================================================
-- 6. TEACHERS
-- employment_type ENUM: full_time | part_time | contract
-- ============================================================
INSERT INTO teachers (teacher_id, user_id, school_id, employee_code, joining_date, qualification,
                      specialization, experience_yrs, employment_type, salary, created_at, updated_at) VALUES
(1, 2, 1, 'EMP-101', '2019-06-01', 'M.Sc Mathematics',    'Mathematics',      6, 'full_time', 55000.00, NOW(), NOW()),
(2, 3, 1, 'EMP-102', '2021-06-01', 'M.Sc Physics',        'Science',          4, 'full_time', 50000.00, NOW(), NOW()),
(3, 4, 1, 'EMP-103', '2018-06-01', 'M.A English',         'English',          7, 'full_time', 52000.00, NOW(), NOW()),
(4, 5, 1, 'EMP-104', '2020-06-01', 'M.A History',         'History',          5, 'full_time', 48000.00, NOW(), NOW()),
(5, 6, 1, 'EMP-105', '2022-06-01', 'M.Tech CS',           'Computer Science', 3, 'full_time', 60000.00, NOW(), NOW());

-- ============================================================
-- 7. STUDENTS
-- ============================================================
INSERT INTO students (student_id, user_id, school_id, class_id, year_id, roll_number,
                      admission_number, admission_date, blood_group, house,
                      parent_name, parent_phone, parent_email, emergency_contact,
                      medical_notes, transport_route, created_at, updated_at) VALUES
(1,  7,  1, 3, 1, 'S-2024-001', 'ADM-2021-042', '2021-06-01', 'O+',  'Red House',    'Vikram Sharma',   '9123456001', 'vikram@gmail.com',   '9123456001', NULL, 'Route A', NOW(), NOW()),
(2,  8,  1, 3, 1, 'S-2024-002', 'ADM-2021-043', '2021-06-01', 'A+',  'Blue House',   'Rajesh Kapoor',   '9123456002', 'rajesh@gmail.com',   '9123456002', NULL, 'Route B', NOW(), NOW()),
(3,  9,  1, 2, 1, 'S-2024-003', 'ADM-2022-031', '2022-06-01', 'B+',  'Green House',  'Sunil Mehta',     '9123456003', 'sunil@gmail.com',    '9123456003', NULL, 'Route A', NOW(), NOW()),
(4,  10, 1, 4, 1, 'S-2024-004', 'ADM-2020-055', '2020-06-01', 'AB-', 'Red House',    'Mohan Nair',      '9123456004', 'mohan@gmail.com',    '9123456004', NULL, NULL,      NOW(), NOW()),
(5,  11, 1, 5, 1, 'S-2024-005', 'ADM-2019-061', '2019-06-01', 'O-',  'Yellow House', 'Gurpreet Singh',  '9123456005', 'gurpreet@gmail.com', '9123456005', NULL, 'Route C', NOW(), NOW()),
(6,  12, 1, 1, 1, 'S-2024-006', 'ADM-2023-021', '2023-06-01', 'A+',  'Blue House',   'Rakesh Gupta',    '9123456006', 'rakesh@gmail.com',   '9123456006', NULL, 'Route B', NOW(), NOW()),
(7,  13, 1, 3, 1, 'S-2024-007', 'ADM-2021-044', '2021-06-01', 'B-',  'Green House',  'Ramesh Verma',    '9123456007', 'ramesh@gmail.com',   '9123456007', NULL, 'Route A', NOW(), NOW()),
(8,  14, 1, 3, 1, 'S-2024-008', 'ADM-2021-045', '2021-06-01', 'O+',  'Yellow House', 'Suresh Patel',    '9123456008', 'suresh@gmail.com',   '9123456008', NULL, 'Route C', NOW(), NOW()),
(9,  15, 1, 3, 1, 'S-2024-009', 'ADM-2021-046', '2021-06-01', 'A-',  'Red House',    'Dinesh Malhotra', '9123456009', 'dinesh@gmail.com',   '9123456009', NULL, 'Route B', NOW(), NOW()),
(10, 16, 1, 3, 1, 'S-2024-010', 'ADM-2021-047', '2021-06-01', 'AB+', 'Blue House',   'Mahesh Joshi',    '9123456010', 'mahesh@gmail.com',   '9123456010', NULL, NULL,      NOW(), NOW());

-- ============================================================
-- 8. EXAM TYPES
-- term ENUM: term1 | term2 | term3 | annual
-- ============================================================
INSERT INTO exam_types (exam_type_id, school_id, name, weight_percent, year_id, term,
                        exam_start, exam_end, created_at, updated_at) VALUES
(1, 1, 'Unit Test 1',   20.00, 1, 'term1', '2024-08-15', '2024-08-20', NOW(), NOW()),
(2, 1, 'Mid-term Exam', 30.00, 1, 'term1', '2024-09-25', '2024-10-05', NOW(), NOW()),
(3, 1, 'Unit Test 2',   20.00, 1, 'term2', '2024-12-01', '2024-12-06', NOW(), NOW()),
(4, 1, 'Final Exam',    30.00, 1, 'term2', '2025-02-15', '2025-03-01', NOW(), NOW());

-- ============================================================
-- 10. MARKS
-- Marks extends BaseEntity → has created_at, updated_at
-- unique: student_id, subject_id, exam_type_id, year_id
-- ============================================================
INSERT INTO marks (mark_id, student_id, subject_id, exam_type_id, class_id, year_id, teacher_id,
                   theory_marks, practical_marks, max_marks, grade, remarks, is_absent,
                   created_at, updated_at) VALUES
-- Aarav Sharma (student 1) — Mid-term
(1,  1, 1, 2, 3, 1, 1, 85.00, NULL,  100.00, 'A',  NULL, 0, NOW(), NOW()),
(2,  1, 2, 2, 3, 1, 2, 58.00, 24.00, 100.00, 'B+', NULL, 0, NOW(), NOW()),
(3,  1, 3, 2, 3, 1, 3, 81.00, NULL,  100.00, 'A',  NULL, 0, NOW(), NOW()),
(4,  1, 4, 2, 3, 1, 4, 90.00, NULL,  100.00, 'A+', NULL, 0, NOW(), NOW()),
(5,  1, 5, 2, 3, 1, 5, 65.00, 28.00, 100.00, 'A',  NULL, 0, NOW(), NOW()),
-- Diya Kapoor (student 2) — Mid-term
(6,  2, 1, 2, 3, 1, 1, 78.00, NULL,  100.00, 'B+', NULL, 0, NOW(), NOW()),
(7,  2, 2, 2, 3, 1, 2, 62.00, 20.00, 100.00, 'B+', NULL, 0, NOW(), NOW()),
(8,  2, 3, 2, 3, 1, 3, 88.00, NULL,  100.00, 'A',  NULL, 0, NOW(), NOW()),
(9,  2, 4, 2, 3, 1, 4, 74.00, NULL,  100.00, 'B+', NULL, 0, NOW(), NOW()),
(10, 2, 5, 2, 3, 1, 5, 70.00, 25.00, 100.00, 'A',  NULL, 0, NOW(), NOW()),
-- Arjun Verma (student 7) — Mid-term
(11, 7, 1, 2, 3, 1, 1, 92.00, NULL,  100.00, 'A+', NULL, 0, NOW(), NOW()),
(12, 7, 2, 2, 3, 1, 2, 68.00, 27.00, 100.00, 'A',  NULL, 0, NOW(), NOW()),
(13, 7, 3, 2, 3, 1, 3, 85.00, NULL,  100.00, 'A',  NULL, 0, NOW(), NOW()),
(14, 7, 4, 2, 3, 1, 4, 88.00, NULL,  100.00, 'A',  NULL, 0, NOW(), NOW()),
(15, 7, 5, 2, 3, 1, 5, 60.00, 30.00, 100.00, 'A',  NULL, 0, NOW(), NOW()),
-- Aarav — Final Exam
(16, 1, 1, 4, 3, 1, 1, 88.00, NULL,  100.00, 'A',  NULL, 0, NOW(), NOW()),
(17, 1, 2, 4, 3, 1, 2, 60.00, 26.00, 100.00, 'A',  NULL, 0, NOW(), NOW()),
(18, 1, 3, 4, 3, 1, 3, 84.00, NULL,  100.00, 'A',  NULL, 0, NOW(), NOW()),
(19, 1, 4, 4, 3, 1, 4, 92.00, NULL,  100.00, 'A+', NULL, 0, NOW(), NOW()),
(20, 1, 5, 4, 3, 1, 5, 68.00, 29.00, 100.00, 'A',  NULL, 0, NOW(), NOW());

-- ============================================================
-- 11. ATTENDANCE
-- Unique constraint in entity: student_id, att_date, subject_id
-- subject_id is nullable — rows without subject_id are class-level attendance
-- marked_at & updated_at are entity's own fields (not BaseEntity)
-- FIX: subject_id added as NULL to avoid unique constraint violations
-- ============================================================
INSERT INTO attendance (attendance_id, student_id, class_id, subject_id, teacher_id, year_id,
                        att_date, status, remarks, marked_at, updated_at) VALUES
-- Class 10-A — 19 May 2025
(1,  1, 3, NULL, 1, 1, '2025-05-19', 'present', NULL,                  NOW(), NOW()),
(2,  2, 3, NULL, 1, 1, '2025-05-19', 'present', NULL,                  NOW(), NOW()),
(3,  7, 3, NULL, 1, 1, '2025-05-19', 'absent',  'Sick leave',          NOW(), NOW()),
(4,  8, 3, NULL, 1, 1, '2025-05-19', 'present', NULL,                  NOW(), NOW()),
(5,  9, 3, NULL, 1, 1, '2025-05-19', 'late',    'Arrived 15 min late', NOW(), NOW()),
(6,  10,3, NULL, 1, 1, '2025-05-19', 'present', NULL,                  NOW(), NOW()),
-- Class 10-A — 20 May 2025
(7,  1, 3, NULL, 1, 1, '2025-05-20', 'present', NULL,        NOW(), NOW()),
(8,  2, 3, NULL, 1, 1, '2025-05-20', 'present', NULL,        NOW(), NOW()),
(9,  7, 3, NULL, 1, 1, '2025-05-20', 'present', NULL,        NOW(), NOW()),
(10, 8, 3, NULL, 1, 1, '2025-05-20', 'late',    'Bus delay', NOW(), NOW()),
(11, 9, 3, NULL, 1, 1, '2025-05-20', 'present', NULL,        NOW(), NOW()),
(12, 10,3, NULL, 1, 1, '2025-05-20', 'absent',  NULL,        NOW(), NOW()),
-- Class 10-A — 21 May 2025
(13, 1, 3, NULL, 1, 1, '2025-05-21', 'present', NULL,               NOW(), NOW()),
(14, 2, 3, NULL, 1, 1, '2025-05-21', 'absent',  'Family function',  NOW(), NOW()),
(15, 7, 3, NULL, 1, 1, '2025-05-21', 'present', NULL,               NOW(), NOW()),
(16, 8, 3, NULL, 1, 1, '2025-05-21', 'present', NULL,               NOW(), NOW()),
(17, 9, 3, NULL, 1, 1, '2025-05-21', 'present', NULL,               NOW(), NOW()),
(18, 10,3, NULL, 1, 1, '2025-05-21', 'present', NULL,               NOW(), NOW()),
-- Class 9-B
(19, 3, 2, NULL, 2, 1, '2025-05-19', 'present', NULL, NOW(), NOW()),
(20, 3, 2, NULL, 2, 1, '2025-05-20', 'absent',  NULL, NOW(), NOW()),
(21, 3, 2, NULL, 2, 1, '2025-05-21', 'present', NULL, NOW(), NOW());

-- ============================================================
-- 12. TIMETABLE
-- day_of_week ENUM: Monday|Tuesday|Wednesday|Thursday|Friday|Saturday
-- ============================================================
INSERT INTO timetable (slot_id, class_id, subject_id, teacher_id, year_id,
                       day_of_week, period_number, start_time, end_time, room_number,
                       created_at, updated_at) VALUES
(1,  3, 1, 1, 1, 'Monday',    1, '08:00:00', '08:45:00', 'R-301', NOW(), NOW()),
(2,  3, 3, 3, 1, 'Monday',    2, '08:45:00', '09:30:00', 'R-301', NOW(), NOW()),
(3,  3, 4, 4, 1, 'Monday',    3, '09:45:00', '10:30:00', 'R-301', NOW(), NOW()),
(4,  3, 5, 5, 1, 'Monday',    4, '10:30:00', '11:15:00', 'R-301', NOW(), NOW()),
(5,  3, 2, 2, 1, 'Monday',    5, '11:30:00', '12:15:00', 'R-301', NOW(), NOW()),
(6,  3, 2, 2, 1, 'Tuesday',   1, '08:00:00', '08:45:00', 'R-301', NOW(), NOW()),
(7,  3, 1, 1, 1, 'Tuesday',   2, '08:45:00', '09:30:00', 'R-301', NOW(), NOW()),
(8,  3, 3, 3, 1, 'Tuesday',   3, '09:45:00', '10:30:00', 'R-301', NOW(), NOW()),
(9,  3, 5, 5, 1, 'Tuesday',   4, '10:30:00', '11:15:00', 'R-301', NOW(), NOW()),
(10, 3, 4, 4, 1, 'Tuesday',   5, '11:30:00', '12:15:00', 'R-301', NOW(), NOW()),
(11, 3, 3, 3, 1, 'Wednesday', 1, '08:00:00', '08:45:00', 'R-301', NOW(), NOW()),
(12, 3, 2, 2, 1, 'Wednesday', 2, '08:45:00', '09:30:00', 'R-301', NOW(), NOW()),
(13, 3, 1, 1, 1, 'Wednesday', 3, '09:45:00', '10:30:00', 'R-301', NOW(), NOW()),
(14, 3, 4, 4, 1, 'Wednesday', 4, '10:30:00', '11:15:00', 'R-301', NOW(), NOW()),
(15, 3, 5, 5, 1, 'Wednesday', 5, '11:30:00', '12:15:00', 'R-301', NOW(), NOW()),
(16, 3, 4, 4, 1, 'Thursday',  1, '08:00:00', '08:45:00', 'R-301', NOW(), NOW()),
(17, 3, 5, 5, 1, 'Thursday',  2, '08:45:00', '09:30:00', 'R-301', NOW(), NOW()),
(18, 3, 2, 2, 1, 'Thursday',  3, '09:45:00', '10:30:00', 'R-301', NOW(), NOW()),
(19, 3, 1, 1, 1, 'Thursday',  4, '10:30:00', '11:15:00', 'R-301', NOW(), NOW()),
(20, 3, 3, 3, 1, 'Thursday',  5, '11:30:00', '12:15:00', 'R-301', NOW(), NOW()),
(21, 3, 5, 5, 1, 'Friday',    1, '08:00:00', '08:45:00', 'R-301', NOW(), NOW()),
(22, 3, 1, 1, 1, 'Friday',    2, '08:45:00', '09:30:00', 'R-301', NOW(), NOW()),
(23, 3, 4, 4, 1, 'Friday',    3, '09:45:00', '10:30:00', 'R-301', NOW(), NOW()),
(24, 3, 3, 3, 1, 'Friday',    4, '10:30:00', '11:15:00', 'R-301', NOW(), NOW()),
(25, 3, 2, 2, 1, 'Friday',    5, '11:30:00', '12:15:00', 'R-301', NOW(), NOW()),
(26, 3, 1, 1, 1, 'Saturday',  1, '08:00:00', '08:45:00', 'R-301', NOW(), NOW()),
(27, 3, 2, 2, 1, 'Saturday',  2, '08:45:00', '09:30:00', 'R-301', NOW(), NOW()),
(28, 3, 3, 3, 1, 'Saturday',  3, '09:45:00', '10:30:00', 'R-301', NOW(), NOW());

-- ============================================================
-- 13. ASSIGNMENTS
-- status ENUM: active | closed | draft
-- ============================================================
INSERT INTO assignments (assignment_id, teacher_id, class_id, subject_id, year_id, title,
                         description, file_url, due_date, max_marks, is_graded, status,
                         created_at, updated_at) VALUES
(1, 1, 3, 1, 1, 'Quadratic Equations – Problem Set 7',
 'Solve all problems from Chapter 4, Exercise 7. Show full working for each step.',
 NULL, '2025-05-25', 20.00, 1, 'active', NOW(), NOW()),
(2, 2, 2, 2, 1, 'Lab Report: Electrolysis Experiment',
 'Write a complete lab report including hypothesis, procedure, observations and conclusion.',
 NULL, '2025-05-27', 15.00, 1, 'active', NOW(), NOW()),
(3, 3, 3, 3, 1, 'Essay: Climate Change Impact on Agriculture',
 'Write a 500-word essay on the impact of climate change on Indian agriculture.',
 NULL, '2025-05-30', 10.00, 0, 'active', NOW(), NOW()),
(4, 4, 3, 4, 1, 'Map Work: Indian Freedom Movement',
 'Mark all important locations related to the Indian freedom movement on a blank map.',
 NULL, '2025-06-02', 10.00, 0, 'active', NOW(), NOW()),
(5, 5, 3, 5, 1, 'Python Program: Calculator App',
 'Write a Python program to build a simple calculator with +, -, *, / operations.',
 NULL, '2025-06-05', 25.00, 1, 'active', NOW(), NOW());

-- ============================================================
-- 14. ASSIGNMENT SUBMISSIONS
-- status ENUM: pending | submitted | late | graded
-- AssignmentSubmission does NOT extend BaseEntity — no created_at/updated_at
-- ============================================================
INSERT INTO assignment_submissions (submission_id, assignment_id, student_id, file_url,
                                    remarks, marks_obtained, feedback, submitted_at,
                                    graded_at, status) VALUES
(1, 3, 1, NULL, 'Submitted on time',       NULL,  NULL,                                   '2025-05-29 10:30:00', NULL,                  'submitted'),
(2, 3, 2, NULL, 'Submitted early',         NULL,  NULL,                                   '2025-05-28 14:00:00', NULL,                  'submitted'),
(3, 1, 7, NULL, 'Completed all questions', 18.00, 'Good work, minor error in Q5',         '2025-05-24 09:00:00', '2025-05-25 11:00:00', 'graded'),
(4, 5, 1, NULL, 'Program works correctly', 22.00, 'Excellent! Clean and well-commented.', '2025-06-04 16:00:00', '2025-06-05 10:00:00', 'graded');

-- ============================================================
-- 15. NOTICES
-- notice_type ENUM: general | exam | event | holiday | result | urgent
-- audience ENUM: all | students | teachers | parents | class_
-- Notice extends BaseEntity → has created_at, updated_at
-- ============================================================
INSERT INTO notices (notice_id, school_id, created_by, title, body, notice_type, audience,
                     is_published, published_at, expires_at, attachment_url,
                     created_at, updated_at) VALUES
(1, 1, 1, 'Annual Sports Day – 28 May 2025',
 'All students must register for their events by 25 May 2025. Venue: School Ground.',
 'event', 'all', 1, '2025-05-20 09:00:00', NULL, NULL, NOW(), NOW()),
(2, 1, 1, 'Mid-term Exam Schedule Released',
 'Mid-term examinations begin 5 June 2025. Detailed timetable is on the school notice board.',
 'exam', 'students', 1, '2025-05-18 10:00:00', NULL, NULL, NOW(), NOW()),
(3, 1, 1, 'Science Fair Winners Announced',
 'Congratulations to Class 10-A for bagging 1st place in the Inter-School Science Fair 2025!',
 'general', 'all', 1, '2025-05-15 12:00:00', NULL, NULL, NOW(), NOW()),
(4, 1, 2, 'Mathematics Assignment Deadline Extended',
 'The deadline for Problem Set 7 has been extended to 28 May 2025 due to the upcoming sports day.',
 'general', 'students', 1, '2025-05-22 11:00:00', NULL, NULL, NOW(), NOW()),
(5, 1, 1, 'Parent-Teacher Meeting – 10 June 2025',
 'A PTM is scheduled on 10 June 2025 from 10:00 AM to 1:00 PM. All parents are requested to attend.',
 'event', 'all', 1, '2025-05-25 09:00:00', NULL, NULL, NOW(), NOW()),
(6, 1, 1, 'Summer Vacation Notice',
 'School will remain closed from 1 June to 30 June 2025. New session begins 1 July 2025.',
 'holiday', 'all', 1, '2025-05-28 09:00:00', '2025-07-01 00:00:00', NULL, NOW(), NOW());


