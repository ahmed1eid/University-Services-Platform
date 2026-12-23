# University Management System — REST API Endpoints

This document describes all **REST API endpoints** of the University Management System. The endpoints are designed based on the PostgreSQL database schema and the relationships between its tables.

---

## 1. Departments (`/api/departments`)

Manages the academic departments within the university.

| Method | Endpoint | Description | Query / Body Parameters |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/departments` | Retrieve all departments. | `?code=CS` (optional filter) |
| `GET` | `/api/departments/:id` | Retrieve a specific department with its associated doctors and courses. | `id` (Path Parameter) |
| `POST` | `/api/departments` | Create a new department. | `{ "name": "...", "code": "..." }` |
| `PATCH` | `/api/departments/:id` | Update the details of a specific department. | `{ "name"?: "...", "code"?: "..." }` |
| `DELETE` | `/api/departments/:id` | Delete a department. Its courses are automatically deleted, while the department references of doctors and students are set to `NULL`. | `id` (Path Parameter) |

---

## 2. Doctors (`/api/doctors`)

Manages faculty members (doctors) and their department assignments.

| Method | Endpoint | Description | Query / Body Parameters |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/doctors` | Retrieve all doctors. | `?departmentId=1` |
| `GET` | `/api/doctors/:id` | Retrieve a specific doctor's details, department, and assigned courses. | `id` (Path Parameter) |
| `POST` | `/api/doctors` | Add a new doctor. | `{ "full_name": "...", "email": "...", "department_id": 1 }` |
| `PATCH` | `/api/doctors/:id` | Update a doctor's details or change their department. | `{ "full_name"?: "...", "email"?: "...", "department_id"?: 2 \| null }` |
| `DELETE` | `/api/doctors/:id` | Delete a doctor. The `doctor_id` references in their associated courses are set to `NULL`. | `id` (Path Parameter) |

---

## 3. Courses (`/api/courses`)

Manages academic courses and their relationships with departments and doctors.

| Method | Endpoint | Description | Query / Body Parameters |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/courses` | Retrieve all courses. | `?departmentId=1&level=2&doctorId=5` |
| `GET` | `/api/courses/:id` | Retrieve a course's details, including its doctor, teaching assistants, and enrollment count. | `id` (Path Parameter) |
| `POST` | `/api/courses` | Add a new course. | `{ "name": "...", "code": "...", "level": 1, "department_id": 1, "doctor_id": 5 }` |
| `PATCH` | `/api/courses/:id` | Update a course's details or change its assigned doctor. | `{ "name"?: "...", "code"?: "...", "level"?: 2, "doctor_id"?: 6 \| null }` |
| `DELETE` | `/api/courses/:id` | Delete a course. Its student enrollment records are automatically deleted, and its teaching assistants are unlinked from it. | `id` (Path Parameter) |

---

## 4. Teaching Assistants (`/api/teaching-assistants`)

Manages teaching assistants and their course assignments.

| Method | Endpoint | Description | Query / Body Parameters |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/teaching-assistants` | Retrieve all teaching assistants. | `?courseId=10` |
| `GET` | `/api/teaching-assistants/:id` | Retrieve a specific teaching assistant's details and their associated course. | `id` (Path Parameter) |
| `POST` | `/api/teaching-assistants` | Add a new teaching assistant. | `{ "full_name": "...", "email": "...", "course_id": 10 }` |
| `PATCH` | `/api/teaching-assistants/:id` | Update a teaching assistant's details or assign them to another course. | `{ "full_name"?: "...", "email"?: "...", "course_id"?: 12 \| null }` |
| `DELETE` | `/api/teaching-assistants/:id` | Delete a teaching assistant. | `id` (Path Parameter) |

---

## 5. Students (`/api/students`)

Manages student records, academic levels, and Grade Point Average (`GPA`).

| Method | Endpoint | Description | Query / Body Parameters |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/students` | Retrieve all students with filtering and search options. | `?departmentId=1&level=3&search=2023001` |
| `GET` | `/api/students/:id` | Retrieve a complete student profile, including their department and enrolled courses. | `id` (Path Parameter) |
| `POST` | `/api/students` | Register a new student. | `{ "full_name": "...", "student_code": "...", "email": "...", "level": 1, "gpa": 0.00, "total_gpa": 0.00, "department_id": 1 }` |
| `PATCH` | `/api/students/:id` | Update a student's name, personal details, grades, academic level, or department. | `{ "full_name"?: "...", "level"?: 2, "gpa"?: 3.45, "total_gpa"?: 3.30, "department_id"?: 2 \| null }` |
| `DELETE` | `/api/students/:id` | Delete a student. All their course enrollment records are automatically deleted. | `id` (Path Parameter) |

---

## 6. Enrollments / Student Courses (`/api/enrollments`)

Manages student registrations in academic courses (a `Many-to-Many` relationship).

| Method | Endpoint | Description | Query / Body Parameters |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/students/:studentId/courses` | Retrieve all courses a specific student is enrolled in, including the enrollment date of each course. | `studentId` (Path Parameter) |
| `GET` | `/api/courses/:courseId/students` | Retrieve all students enrolled in a specific course. | `courseId` (Path Parameter) |
| `POST` | `/api/enrollments` | Enroll a student in an academic course. | `{ "student_id": 100, "course_id": 10 }` |
| `DELETE` | `/api/enrollments/:studentId/:courseId` | Remove a student's enrollment from a specific course (course withdrawal). | `studentId`, `courseId` (Path Parameters) |

---

## 7. Authentication & Authorization (Sessions + RBAC)

### Authentication and Session Management

- **Sessions:** The system uses `express-session` with session data stored in PostgreSQL through `connect-pg-simple` (table `"session"`). The cookie is named `usp.sid` and is configured with `HttpOnly` and `SameSite=Lax` attributes. The `Secure` attribute is enabled in production. Sessions have an 8-hour lifetime and are automatically renewed when used.
- **CORS:** Requests are accepted only from the origin specified in `CORS_ORIGIN` (for example, `http://localhost:5173`), with `Access-Control-Allow-Credentials: true`.
- **Route Protection:** All `/api` routes require an active session, except `POST /api/auth/login` and `POST /api/auth/logout`. Disabled users (`is_active = false`) immediately lose access, even if they have an active session.
- **Error Format:** Errors follow the format `{ "error": "..." }`. The API returns `401` when a session is missing or expired, and `403` when the user does not have the required permission.
- **Permissions:** Each API operation is associated with a permission code following the `resource:action` format (for example, `students:read`, `students:create`, `students:update`, `students:delete`, `enrollments:read`, `users:create`, `roles:update`, and `permissions:delete`). Roles group permissions together. A user can have multiple roles, and their effective permissions are the union of all permissions assigned to those roles. The system-level `admin` role automatically has all permissions, including any newly added permissions.
- **Password Security:** Passwords are hashed using `bcryptjs`. Passwords must contain at least 8 characters. The login process uses `session.regenerate` to prevent Session Fixation attacks.
- **Default Admin Account:** The default administrator account is created using `npm run seed:auth`. The default email is `admin@university.edu`, and the default password is `Admin@12345`. These values can be customized using the `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `ADMIN_FULL_NAME` environment variables or through the administration interface.

### Authentication Endpoints (`/api/auth`)

| Method | Endpoint | Description | Body / Notes |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Authenticate a user and start a session. | `{ "email": "...", "password": "..." }` — Returns the user's information, including `roles` and `permissions`. |
| `POST` | `/api/auth/logout` | End the current session and clear the session cookie. | Returns `204 No Content`. |
| `GET` | `/api/auth/me` | Retrieve the current authenticated user's information and permissions. | Requires an active session. |

### User Management (`/api/users`) — Requires `users:*` Permissions

| Method | Endpoint | Required Permission | Body |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/users` | `users:read` | — |
| `GET` | `/api/users/:id` | `users:read` | — |
| `POST` | `/api/users` | `users:create` | `{ "full_name": "...", "email": "...", "password": "...", "is_active": true, "role_ids": [2] }` |
| `PATCH` | `/api/users/:id` | `users:update` | Any of: `full_name`, `email`, `password`, `is_active`, `role_ids` |
| `DELETE` | `/api/users/:id` | `users:delete` | — |

**Restrictions:**
- Users cannot deactivate or delete their own accounts.
- The last active administrator cannot be removed, deactivated, or deleted.

### Role Management (`/api/roles`) — Requires `roles:*` Permissions

| Method | Endpoint | Required Permission | Body |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/roles` | `roles:read` | — |
| `GET` | `/api/roles/:id` | `roles:read` | — |
| `POST` | `/api/roles` | `roles:create` | `{ "name": "registrar", "description": "...", "permission_ids": [1, 5, 9] }` |
| `PATCH` | `/api/roles/:id` | `roles:update` | Any of: `name`, `description`, `permission_ids` |
| `DELETE` | `/api/roles/:id` | `roles:delete` | — |

**Restrictions:**
- Role names must contain lowercase English letters, numbers, `_`, or `-`, and must start with a letter.
- The system-level `admin` role cannot be deleted or renamed and always retains all permissions.

### Permission Management (`/api/permissions`) — Requires `permissions:*` Permissions

| Method | Endpoint | Required Permission | Body |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/permissions` | `permissions:read` | Supports `?search=...` |
| `GET` | `/api/permissions/:id` | `permissions:read` | — |
| `POST` | `/api/permissions` | `permissions:create` | `{ "code": "reports:read", "description": "View reports" }` |
| `PATCH` | `/api/permissions/:id` | `permissions:update` | `{ "description": "..." }` |
| `DELETE` | `/api/permissions/:id` | `permissions:delete` | — |

**Restrictions:**
- Permission codes must follow the `resource:action` format and contain lowercase English letters, numbers, and `-`.
- Any newly created permission is automatically assigned to the `admin` role.
- **Default Seeded Permissions (35 permissions):** The system creates `read`, `create`, `update`, and `delete` permissions for each of the following resources: `departments`, `doctors`, `courses`, `teaching-assistants`, `students`, `users`, `roles`, and `permissions`. It also creates `read`, `create`, and `delete` permissions for `enrollments`.

### Frontend Permission Integration

- List pages require the corresponding `<resource>:read` permission.
- The enrollments page requires `enrollments:read`, `students:read`, and `courses:read`.
- The dashboard requires read permissions for the five core resources.
- The student report (`/api/students/:id/courses`) accepts either `students:read` or `enrollments:read`.
- The course report (`/api/courses/:id/students`) accepts either `courses:read` or `enrollments:read`.

---

## Implementation Notes

### Input Validation

- Ensure that `gpa` and `total_gpa` values are within the university's accepted range (for example, from `0.00` to `4.00`).
- Ensure that unique fields are not duplicated:
  - `code` for departments and courses.
  - `email` for individuals.
  - `student_code` for students.
- Return the `409 Conflict` status code when a duplicate value is submitted.

### Referential Integrity

- Deleting a department (`departments`) automatically deletes all its courses through `ON DELETE CASCADE` and sets the department reference to `NULL` for associated doctors and students through `ON DELETE SET NULL`.
- Deleting a course (`courses`) or a student (`students`) automatically deletes their related records from the `student_courses` table.
