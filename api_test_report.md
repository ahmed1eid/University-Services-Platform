# University Management System API Test Execution Report

- Executed: 2026-11-30T19:16:49.339969+00:00
- Target: `http://localhost:5000` (verified from `backend/.env`; port 3000 was not active)
- PostgreSQL: reachable through the running backend API

## Executive Summary

| Metric | Value |
|---|---:|
| Unique REST endpoints tested | 29 |
| Test cases executed | 52 |
| Passed | 52 |
| Failed | 0 |
| Pass rate | 100.00% |
| Total execution time | 123.605s |

## Results Matrix

| Module | Method | Endpoint | Test Case | Expected Status | Actual Status | Result |
|---|---|---|---|---:|---:|---|
| Departments | `POST` | `/api/departments` | Happy Path | 201 | 201 | PASS |
| Departments | `POST` | `/api/departments` | Duplicate code - Validation | 409 | 409 | PASS |
| Departments | `GET` | `/api/departments` | Happy Path - list | 200 | 200 | PASS |
| Departments | `GET` | `/api/departments?code=` | Filter by code - Happy Path | 200 | 200 | PASS |
| Departments | `GET` | `/api/departments/:id` | Happy Path | 200 | 200 | PASS |
| Departments | `PATCH` | `/api/departments/:id` | Happy Path | 200 | 200 | PASS |
| Doctors | `POST` | `/api/doctors` | Happy Path | 201 | 201 | PASS |
| Doctors | `POST` | `/api/doctors` | Duplicate email - Validation | 409 | 409 | PASS |
| Doctors | `GET` | `/api/doctors` | Happy Path - list | 200 | 200 | PASS |
| Doctors | `GET` | `/api/doctors?departmentId=` | Filter by department - Happy Path | 200 | 200 | PASS |
| Doctors | `GET` | `/api/doctors/:id` | Happy Path | 200 | 200 | PASS |
| Doctors | `PATCH` | `/api/doctors/:id` | Happy Path | 200 | 200 | PASS |
| Courses | `POST` | `/api/courses` | Happy Path | 201 | 201 | PASS |
| Courses | `POST` | `/api/courses` | Duplicate code - Validation | 409 | 409 | PASS |
| Courses | `GET` | `/api/courses` | Happy Path - list | 200 | 200 | PASS |
| Courses | `GET` | `/api/courses?departmentId=&level=&doctorId=` | Combined filters - Happy Path | 200 | 200 | PASS |
| Courses | `GET` | `/api/courses/:id` | Happy Path | 200 | 200 | PASS |
| Courses | `PATCH` | `/api/courses/:id` | Happy Path | 200 | 200 | PASS |
| Teaching Assistants | `POST` | `/api/teaching-assistants` | Happy Path | 201 | 201 | PASS |
| Teaching Assistants | `POST` | `/api/teaching-assistants` | Duplicate email - Validation | 409 | 409 | PASS |
| Teaching Assistants | `GET` | `/api/teaching-assistants` | Happy Path - list | 200 | 200 | PASS |
| Teaching Assistants | `GET` | `/api/teaching-assistants?courseId=` | Filter by course - Happy Path | 200 | 200 | PASS |
| Teaching Assistants | `GET` | `/api/teaching-assistants/:id` | Happy Path | 200 | 200 | PASS |
| Teaching Assistants | `PATCH` | `/api/teaching-assistants/:id` | Happy Path | 200 | 200 | PASS |
| Students | `POST` | `/api/students` | Happy Path | 201 | 201 | PASS |
| Students | `POST` | `/api/students` | GPA below 0.00 - Edge Case | 400/422 | 400 | PASS |
| Students | `POST` | `/api/students` | GPA above 4.00 - Edge Case | 400/422 | 400 | PASS |
| Students | `POST` | `/api/students` | GPA boundary 0.00 - Boundary | 201 | 201 | PASS |
| Students | `POST` | `/api/students` | GPA boundary 4.00 - Boundary | 201 | 201 | PASS |
| Students | `POST` | `/api/students` | Duplicate student_code - Validation | 409 | 409 | PASS |
| Students | `POST` | `/api/students` | Duplicate email - Validation | 409 | 409 | PASS |
| Students | `GET` | `/api/students` | Happy Path - list | 200 | 200 | PASS |
| Students | `GET` | `/api/students?departmentId=&level=&search=` | Combined filters/search - Happy Path | 200 | 200 | PASS |
| Students | `GET` | `/api/students/:id` | Happy Path | 200 | 200 | PASS |
| Students | `PATCH` | `/api/students/:id` | Happy Path | 200 | 200 | PASS |
| Enrollments | `POST` | `/api/enrollments` | Happy Path | 201 | 201 | PASS |
| Enrollments | `GET` | `/api/students/:studentId/courses` | Happy Path | 200 | 200 | PASS |
| Enrollments | `GET` | `/api/courses/:courseId/students` | Happy Path | 200 | 200 | PASS |
| Enrollments | `DELETE` | `/api/enrollments/:studentId/:courseId` | Happy Path | 204 | 204 | PASS |
| Enrollments | `DELETE` | `/api/enrollments/:studentId/:courseId` | Not Found after deletion - Edge Case | 404 | 404 | PASS |
| Enrollments | `POST` | `/api/enrollments` | Setup for cascade integrity | 201 | 201 | PASS |
| Courses | `DELETE` | `/api/courses/:id` | ON DELETE CASCADE - enrollment and course deletion | 204 | 204 | PASS |
| Enrollments | `GET` | `/api/students/:studentId/courses` | Verify enrollment removed after course DELETE | 200 | 200 | PASS |
| Teaching Assistants | `GET` | `/api/teaching-assistants/:id` | Verify TA course_id set null after course DELETE | 200 | 200 | PASS |
| Departments | `DELETE setup` | `/api/departments` | Create department for integrity test | 201 | 201 | PASS |
| Doctors | `DELETE setup` | `/api/doctors` | Create doctor for set-null test | 201 | 201 | PASS |
| Students | `DELETE setup` | `/api/students` | Create student for set-null test | 201 | 201 | PASS |
| Courses | `DELETE setup` | `/api/courses` | Create course for cascade test | 201 | 201 | PASS |
| Departments | `DELETE` | `/api/departments/:id` | ON DELETE CASCADE course + SET NULL doctor/student | 204 | 204 | PASS |
| Doctors | `GET` | `/api/doctors/:id` | Verify doctor department_id set null | 200 | 200 | PASS |
| Students | `GET` | `/api/students/:id` | Verify student department_id set null | 200 | 200 | PASS |
| Courses | `GET` | `/api/courses/:id` | Verify integrity-test course cascaded on department DELETE | 404 | 404 | PASS |

## Business Logic & Constraint Audit

- **GPA validation:** PASS - validated -0.01 and 4.01 rejection, plus boundaries 0.00 and 4.00 acceptance.
- **Unique constraints:** PASS - department code, course code, doctor email, TA email, student code, and student email duplicate requests returned 409 where tested.
- **Referential integrity:** PASS - course DELETE removes enrollments and nullifies TA course references; department DELETE nullifies doctor/student department references and cascades course deletion.

## Failure Diagnostics & Fixes

No failures occurred.
