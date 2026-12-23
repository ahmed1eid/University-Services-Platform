# University Services Platform

A full-stack university management platform designed to organize core
academic data and administrative operations in one place. The system
provides a React-based web interface, a RESTful backend, PostgreSQL
persistence, and role-based access control.

> **Repository:**
> [ahmed1eid/University-Services-Platform](https://github.com/ahmed1eid/University-Services-Platform)

------------------------------------------------------------------------

## Table of Contents

-   [Overview](#overview)
-   [Key Features](#key-features)
-   [User Roles](#user-roles)
-   [Technology Stack](#technology-stack)
-   [System Architecture](#system-architecture)
-   [Software Development
    Methodologies](#software-development-methodologies)
-   [Use Case Diagrams](#use-case-diagrams)
-   [Requirements](#requirements)
-   [Project Structure](#project-structure)
-   [Getting Started](#getting-started)
-   [Environment Variables](#environment-variables)
-   [Default Administrator Account](#default-administrator-account)
-   [API Documentation](#api-documentation)
-   [Screenshots](#screenshots)
-   [Testing and Quality](#testing-and-quality)
-   [Security](#security)
-   [Contribution Guidelines](#contribution-guidelines)
-   [License](#license)

## Overview

The **University Services Platform (USP)** is a software engineering
project that supports the management of common university academic
entities and their relationships.

The platform covers:

-   Academic departments.
-   Doctors / faculty members.
-   Courses.
-   Teaching assistants.
-   Students and their academic information.
-   Student course enrollments.
-   Application users, roles, and permissions.

The backend exposes REST API endpoints for managing these resources.
Authentication is session-based, and authorization is handled through
role-based access control (RBAC) with granular permissions.

## Key Features

### Academic Management

-   Create, view, update, and delete academic departments.
-   Manage doctors and associate them with departments.
-   Manage courses and associate them with departments and doctors.
-   Manage teaching assistants and link them to courses.
-   Manage student profiles, academic levels, GPA, and department
    assignments.
-   Enroll students in courses and remove course enrollments.
-   Filter and search supported resource lists using query parameters.

### Authentication and Authorization

-   User login and logout.
-   Current-user profile and permission retrieval.
-   Session-based authentication.
-   Role management.
-   Permission management using `resource:action` permission codes.
-   Assign multiple roles to a user.
-   Calculate effective permissions from the user's assigned roles.
-   Protect API resources according to the authenticated user's
    permissions.

### Data Integrity

-   Relational data storage using PostgreSQL.
-   Foreign-key relationships between academic entities.
-   Defined deletion behavior for dependent records.
-   Validation of unique fields and academic values at the API level.

## Backend Features and Contributions

The backend includes dedicated modules for student records, course enrollments,
and teaching assistant management.

### Student Management

- Create, retrieve, update, and delete student records.
- Retrieve student academic information, including GPA and total GPA.
- Filter student records by department and academic level.
- Search student records using the supported search parameter.
- Validate student identifiers and maintain relationships with departments.

### Course Enrollments

- Enroll a student in a course.
- Remove a student's course enrollment.
- Retrieve the courses associated with a student.
- Retrieve the students enrolled in a course.
- Use the student-course relationship to keep enrollment data organized.

### Teaching Assistant Management

- Create, retrieve, update, and delete teaching assistant records.
- Associate teaching assistants with courses.
- Retrieve teaching assistants using the supported course filter.
- Support the course relationship while allowing an assistant's course
  assignment to be nullable where applicable.

### Backend Structure and Verification

These features are organized in the backend's modular structure, separating
API routes, controllers, repositories, and TypeScript types. Automated
backend tests cover the relevant controllers and data-access logic, and
TypeScript type checking is available through the backend npm scripts.

For exact endpoint paths, request bodies, query parameters, and response
details, see the [REST API Documentation](./university_api_documentation.md).

## User Roles

The application supports configurable roles and permissions. The
following are typical actors/use cases for the platform; exact access is
determined by the permissions assigned to each account.


Backend Features and Contributions

The backend includes dedicated modules for doctor management, course management, department management, role management, and permission management.

Doctor Management

* Create, retrieve, update, and delete doctor records.
* Manage doctor information through dedicated backend operations.
* Organize doctor-related data using the repository and service layers.
* Validate incoming doctor data.
* Support the relationships between doctors and other relevant entities.

Course Management

* Create, retrieve, update, and delete course records.
* Manage course information through dedicated backend operations.
* Organize course-related data and database interactions.
* Validate course data and supported operations.
* Maintain the relationships between courses and other relevant entities.

Department Management

* Create, retrieve, update, and delete department records.
* Manage department information through dedicated backend operations.
* Organize department-related database operations.
* Validate department data.
* Maintain department relationships with other modules.

Role Management

* Manage application roles through dedicated backend operations.
* Create, retrieve, update, and delete role records.
* Organize role-related business logic and database interactions.
* Support role-based access management.

Permission Management

* Manage application permissions.
* Organize permission-related operations.
* Define and maintain permission constants.
* Support permission-based access control.

Shared Backend Utilities

* Implement shared CRUD utilities for reusable database operations.
* Configure the database connection.
* Implement shared error-handling utilities.
* Implement shared HTTP utilities.
* Implement shared validation utilities.
* Provide reusable functionality to reduce code duplication across backend modules.

Authorization and Access Control

* Implement role-based authorization middleware.
* Implement permission-based authorization middleware.
* Define shared permission constants.
* Check user roles and permissions before allowing access to protected routes.

Backend Structure and Verification

These features are organized using a modular backend architecture, separating API routes, controllers, services, repositories, and TypeScript types.

The backend also includes shared utilities for database operations, validation, HTTP handling, and error handling.

Automated tests cover the relevant modules and shared utilities. TypeScript type checking and backend tests are available through the backend npm scripts.

The backend application and server entry points are configured separately to organize application setup and server execution.

For exact endpoint paths, request bodies, query parameters, response details, and supported operations, see the REST API Documentation.

  -----------------------------------------------------------------------
  Actor / Role                        Main Responsibilities
  ----------------------------------- -----------------------------------
  **Administrator**                   Full system administration, user
                                      management, role and permission
                                      configuration, and access to all
                                      supported resources.

  **Registrar / Academic Affairs      Manage student records,
  Staff**                             departments, courses, and
                                      enrollments according to assigned
                                      permissions.

  **Doctor / Faculty Member**         Access academic information made
                                      available to their account by the
                                      configured permissions.

  **Teaching Assistant**              Access relevant course and academic
                                      information according to assigned
                                      permissions.

  **Student**                         Access student-related information
                                      only if the corresponding
                                      student-facing functionality and
                                      permissions are enabled.
  -----------------------------------------------------------------------

> The API documentation confirms the administrator role and configurable
> RBAC model. The other role names above describe possible operational
> actors, not a claim that separate preconfigured role accounts are
> included.

## Technology Stack

The following technologies are identified in the repository's package
manifests and API documentation.

  -----------------------------------------------------------------------
  Layer                   Technology              Purpose
  ----------------------- ----------------------- -----------------------
  Frontend                React 19                Building the user
                                                  interface

  Frontend tooling        Vite 8                  Development server and
                                                  production build

  Frontend quality        Oxlint                  Linting

  Backend                 Node.js                 JavaScript runtime

  Backend framework       Express 5               REST API

  Backend language        TypeScript              Backend implementation
                                                  and type checking

  Database                PostgreSQL              Relational data
                                                  persistence

  Database driver         `pg`                    PostgreSQL connectivity

  Authentication          `express-session`       Session-based
                                                  authentication

  Session storage         `connect-pg-simple`     Persisting sessions in
                                                  PostgreSQL

  Password hashing        `bcryptjs`              Secure password hashing

  Configuration           `dotenv`                Environment variable
                                                  loading

  Backend execution       `tsx`                   Running TypeScript
                                                  during development

  Backend testing         Vitest                  Automated tests

  Version control         Git and GitHub          Source control and
                                                  collaboration
  -----------------------------------------------------------------------

## System Architecture

The application follows a frontend/backend separation:

1.  The user interacts with the React frontend.
2.  The frontend sends HTTP requests to the Express REST API.
3.  Authentication middleware checks the session.
4.  Authorization logic checks the required permission for protected
    operations.
5.  The backend accesses PostgreSQL through the `pg` driver.
6.  The API returns JSON responses to the frontend.

``` mermaid
flowchart TD
    U[User] --> UI[React 19 Frontend]
    UI -->|HTTP / JSON| API[Express 5 REST API]
    API --> AUTH[Session Authentication]
    AUTH --> RBAC[Role-Based Access Control]
    RBAC --> DBL[Backend Data Access]
    DBL --> PG[(PostgreSQL Database)]
    PG --> DBL
    DBL --> API
    API --> UI
```

## Software Development Methodologies

Software development methodologies define how a team plans, builds,
tests, and delivers a software product. Agile and Waterfall are two
common approaches.

### Agile Methodology

Agile is an iterative and incremental approach. Work is divided into
small development cycles, and the team reviews progress regularly.

**How Agile can be applied to this project:**

1.  Create and prioritize a product backlog.
2.  Divide features into iterations or sprints.
3.  Implement a small set of features in each sprint.
4.  Test completed functionality.
5.  Review the sprint outcome and collect feedback.
6.  Refine the backlog and plan the next sprint.

**Example project backlog:**

  Sprint     Example Scope
  ---------- ---------------------------------------------------
  Sprint 1   Requirements, project structure, database design
  Sprint 2   Departments and doctors management
  Sprint 3   Courses and teaching assistants management
  Sprint 4   Student management and enrollments
  Sprint 5   Authentication, roles, and permissions
  Sprint 6   Integration testing, bug fixes, and documentation

**Advantages:**

-   Supports changing requirements.
-   Delivers working features incrementally.
-   Encourages continuous feedback.
-   Helps identify issues earlier.

### Waterfall Methodology

Waterfall is a sequential approach in which each major phase is
completed before the next phase begins.

**How Waterfall can be applied to this project:**

1.  Requirements analysis.
2.  System and database design.
3.  Implementation.
4.  Integration.
5.  Testing.
6.  Deployment and maintenance.

**Advantages:**

-   Clear phases and documentation.
-   Easier to define milestones and formal deliverables.
-   Suitable when requirements are stable and well understood.

### Agile vs. Waterfall

  -----------------------------------------------------------------------
  Aspect                  Agile                   Waterfall
  ----------------------- ----------------------- -----------------------
  Workflow                Iterative               Sequential

  Requirements            Can evolve              Usually defined early

  Delivery                Incremental releases    Commonly delivered
                                                  after major phases

  Feedback                Frequent                Usually concentrated at
                                                  phase reviews

  Testing                 Continuous throughout   Often emphasized after
                          iterations              implementation

  Flexibility             High                    Lower

  Best suited for         Projects with evolving  Projects with stable
                          requirements            requirements
  -----------------------------------------------------------------------

> **Important:** This section documents how both methodologies may be
> used to manage this project. It does not claim that the repository
> itself was developed using a formally documented Agile or Waterfall
> process. Select and describe the methodology that matches your team's
> actual workflow in your project report.

## Use Case Diagrams

The diagrams below describe the main interactions supported by the
documented API. GitHub renders Mermaid diagrams directly in Markdown
files.

### 1. Overall Platform Use Case Diagram

``` mermaid
flowchart LR
    Admin[Administrator]
    Staff[Academic Affairs Staff]
    Doctor[Doctor / Faculty Member]
    TA[Teaching Assistant]
    Student[Student]

    subgraph USP[University Services Platform]
        Login((Log in))
        Logout((Log out))
        Users((Manage Users))
        Roles((Manage Roles))
        Permissions((Manage Permissions))
        Departments((Manage Departments))
        Doctors((Manage Doctors))
        Courses((Manage Courses))
        Assistants((Manage Teaching Assistants))
        Students((Manage Students))
        Enrollments((Manage Enrollments))
        ViewAcademic((View Authorized Academic Data))
    end

    Admin --> Login
    Admin --> Logout
    Admin --> Users
    Admin --> Roles
    Admin --> Permissions
    Admin --> Departments
    Admin --> Doctors
    Admin --> Courses
    Admin --> Assistants
    Admin --> Students
    Admin --> Enrollments

    Staff --> Login
    Staff --> ViewAcademic
    Staff --> Departments
    Staff --> Doctors
    Staff --> Courses
    Staff --> Assistants
    Staff --> Students
    Staff --> Enrollments

    Doctor --> Login
    Doctor --> ViewAcademic
    TA --> Login
    TA --> ViewAcademic
    Student --> Login
    Student --> ViewAcademic
```

> This is a high-level actor/use-case overview. The platform's actual
> authorization is permission-based; each actor can perform only
> operations allowed by their assigned permissions. Student, doctor, and
> teaching-assistant self-service screens should be documented as
> implemented only if they exist in the frontend.

### 2. Authentication and Access Control Use Cases

``` mermaid
flowchart TD
    User[System User]
    Admin[Administrator]

    subgraph AccessControl[Authentication and Authorization]
        Login((Log in))
        Logout((Log out))
        CurrentUser((Get Current User))
        CheckSession((Validate Session))
        CheckPermission((Check Permission))
        ManageUsers((Manage Users))
        ManageRoles((Manage Roles))
        ManagePermissions((Manage Permissions))
    end

    User --> Login
    User --> Logout
    User --> CurrentUser
    Login --> CheckSession
    CurrentUser --> CheckSession
    CheckSession --> CheckPermission

    Admin --> ManageUsers
    Admin --> ManageRoles
    Admin --> ManagePermissions
    ManageUsers --> CheckPermission
    ManageRoles --> CheckPermission
    ManagePermissions --> CheckPermission
```

### 3. Academic Management Use Cases

``` mermaid
flowchart TD
    Staff[Authorized Academic Staff]

    subgraph Academic[Academic Management]
        D((Manage Departments))
        DR((Manage Doctors))
        C((Manage Courses))
        TA((Manage Teaching Assistants))
        S((Manage Students))
        E((Manage Enrollments))
        Filter((Search and Filter Records))
    end

    Staff --> D
    Staff --> DR
    Staff --> C
    Staff --> TA
    Staff --> S
    Staff --> E
    Staff --> Filter

    C -.-> D
    C -.-> DR
    TA -.-> C
    S -.-> D
    E -.-> S
    E -.-> C
```

## Requirements

### Functional Requirements

The system's documented API supports the following functional
requirements:

  -----------------------------------------------------------------------
  ID                                  Requirement
  ----------------------------------- -----------------------------------
  FR-01                               The system shall allow users to log
                                      in and log out.

  FR-02                               The system shall provide the
                                      authenticated user's profile,
                                      roles, and permissions.

  FR-03                               Authorized users shall be able to
                                      create, read, update, and delete
                                      departments.

  FR-04                               Authorized users shall be able to
                                      manage doctors and their department
                                      assignments.

  FR-05                               Authorized users shall be able to
                                      manage courses and their
                                      department/doctor relationships.

  FR-06                               Authorized users shall be able to
                                      manage teaching assistants and
                                      their course relationships.

  FR-07                               Authorized users shall be able to
                                      manage student academic records.

  FR-08                               Authorized users shall be able to
                                      create and remove student course
                                      enrollments.

  FR-09                               Administrators shall be able to
                                      manage application users.

  FR-10                               Administrators shall be able to
                                      create and manage roles.

  FR-11                               Administrators shall be able to
                                      manage granular permissions.

  FR-12                               The API shall reject operations
                                      when the user lacks the required
                                      permission.

  FR-13                               The API shall support documented
                                      filtering and search parameters.
  -----------------------------------------------------------------------

### Non-Functional Requirements

-   **Security:** Passwords must be hashed; protected endpoints must
    require a valid session and the appropriate permission.
-   **Data integrity:** Relational constraints must preserve valid
    relationships between academic records.
-   **Maintainability:** Frontend and backend code are separated into
    independent application folders.
-   **Performance:** API queries and database access should be designed
    to avoid unnecessary work as data grows.
-   **Reliability:** Invalid requests and unauthorized operations should
    return appropriate HTTP error responses.
-   **Usability:** The frontend should provide a clear and consistent
    interface for supported workflows.
-   **Testability:** Backend tests and type checking should be runnable
    through the provided npm scripts.

## Project Structure

The repository is organized into the following main areas:

``` text
University-Services-Platform/
│
├── DB/                             # Database scripts and related files
│
├── backend/
│   ├── src/                        # Backend TypeScript source code
│   ├── .env.example                # Backend environment template
│   ├── package.json                # Backend dependencies and scripts
│   └── ...
│
├── frontend/
│   ├── src/                        # React application source code
│   ├── package.json                # Frontend dependencies and scripts
│   └── ...
│
├── university_api_documentation.md # REST API documentation
└── README.md
```

Some nested files may change as the project evolves. Refer to the
repository for the current structure.

## Getting Started

### Prerequisites

Install the following before running the project:

-   [Node.js](https://nodejs.org/) (use a version compatible with the
    installed Vite and project dependencies).
-   npm (included with Node.js).
-   [PostgreSQL](https://www.postgresql.org/).
-   [Git](https://git-scm.com/).

### 1. Clone the Repository

``` bash
git clone https://github.com/ahmed1eid/University-Services-Platform.git
cd University-Services-Platform
```

### 2. Configure the PostgreSQL Database

1.  Start your PostgreSQL server.
2.  Create a database named `university_services` (or choose another
    name and update `DATABASE_URL`).
3.  Execute the SQL setup scripts available in the `DB/` directory in
    the order required by their dependencies.
4.  Make sure the database schema is ready before starting the backend.

Example using `psql`:

``` bash
createdb university_services
```

If you use a graphical client such as pgAdmin, you can create the
database and run the SQL scripts there.

### 3. Set Up the Backend

Open a terminal in the backend directory:

``` bash
cd backend
npm install
```

Create your local environment file:

**Windows (Command Prompt):**

``` cmd
copy .env.example .env
```

**macOS / Linux:**

``` bash
cp .env.example .env
```

Edit `backend/.env` and provide your PostgreSQL credentials and a strong
session secret. See [Environment Variables](#environment-variables).

Run the backend in development mode:

``` bash
npm run dev
```

The example environment configuration uses port `5000`.

### 4. Seed the Administrator Account

In a second terminal, from the `backend/` directory, run:

``` bash
npm run seed:auth
```

This command creates the initial authentication data and administrator
account using the configured seed values.

### 5. Set Up the Frontend

Open another terminal:

``` bash
cd frontend
npm install
npm run dev
```

Vite's default development URL is usually:

``` text
http://localhost:5173
```

Keep the backend and frontend terminals running while using the
application.

> If the frontend cannot reach the API, check the frontend's API base
> URL configuration and make sure it matches the backend address. Also
> verify that `CORS_ORIGIN` matches the frontend origin.

### 6. Production Build

Frontend production build:

``` bash
cd frontend
npm run build
```

Backend TypeScript build:

``` bash
cd backend
npm run build
npm start
```

Run production services with appropriately configured environment
variables and a production-ready PostgreSQL database.

## Environment Variables

Create `backend/.env` from `backend/.env.example`.

  ---------------------------------------------------------------------------------------------------------------------
  Variable                Description             Example
  ----------------------- ----------------------- ---------------------------------------------------------------------
  `DATABASE_URL`          PostgreSQL connection   `postgresql://postgres:password@localhost:5432/university_services`
                          string                  

  `PORT`                  Backend HTTP port       `5000`

  `HOST`                  Backend bind address    `0.0.0.0`

  `SESSION_SECRET`        Secret used to sign     A long random secret
                          session identifiers     

  `CORS_ORIGIN`           Allowed frontend origin `http://localhost:5173`

  `ADMIN_EMAIL`           Optional initial        `admin@university.edu`
                          administrator email     
                          override                

  `ADMIN_PASSWORD`        Optional initial        Use a strong unique password
                          administrator password  
                          override                

  `ADMIN_FULL_NAME`       Optional initial        `System Administrator`
                          administrator name      
                          override                
  ---------------------------------------------------------------------------------------------------------------------

Example:

``` env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/university_services"
PORT=5000
HOST=0.0.0.0
SESSION_SECRET=REPLACE_WITH_A_LONG_RANDOM_SECRET
CORS_ORIGIN=http://localhost:5173

ADMIN_EMAIL=admin@university.edu
ADMIN_PASSWORD=REPLACE_WITH_A_STRONG_PASSWORD
ADMIN_FULL_NAME=System Administrator
```

Generate a session secret with Node.js:

``` bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

**Important:** Never commit `.env` files, database passwords, session
secrets, or real credentials to GitHub.

## Default Administrator Account

The current API documentation describes the following seed defaults:

  Field      Default
  ---------- ------------------------
  Email      `admin@university.edu`
  Password   `Admin@12345`

The seed script may use `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and
`ADMIN_FULL_NAME` overrides.

**Security notice:** Change the default password immediately after the
first login. For shared, staging, or production environments, set a
strong unique password before running the seed command. Never use
default credentials in production.

## API Documentation

Detailed endpoint documentation is available in:

[`university_api_documentation.md`](./university_api_documentation.md)

### Main API Resources

  ----------------------------------------------------------------------------
  Resource                Base Endpoint                Supported Operations
  ----------------------- ---------------------------- -----------------------
  Departments             `/api/departments`           List, get, create,
                                                       update, delete

  Doctors                 `/api/doctors`               List, get, create,
                                                       update, delete

  Courses                 `/api/courses`               List, get, create,
                                                       update, delete

  Teaching Assistants     `/api/teaching-assistants`   List, get, create,
                                                       update, delete

  Students                `/api/students`              List, get, create,
                                                       update, delete

  Enrollments             `/api/enrollments`           Create and remove
                                                       enrollments; retrieve
                                                       student/course
                                                       relationships

  Authentication          `/api/auth`                  Login, logout, current
                                                       user

  Users                   `/api/users`                 User administration

  Roles                   `/api/roles`                 Role administration

  Permissions             `/api/permissions`           Permission
                                                       administration
  ----------------------------------------------------------------------------

### Example Requests

Login:

``` http
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@university.edu",
  "password": "YOUR_PASSWORD"
}
```

Get the current authenticated user:

``` http
GET /api/auth/me
```

Get departments:

``` http
GET /api/departments
```

Create a department:

``` http
POST /api/departments
Content-Type: application/json

{
  "name": "Computer Science",
  "code": "CS"
}
```

Protected endpoints require a valid session cookie and the relevant
permission. See the API documentation for request bodies, filters,
response behavior, and permission codes.

## Screenshots

Add screenshots of the actual application UI to the repository so
visitors can understand the project quickly.

Recommended directory:

``` text
docs/
└── screenshots/
    ├── dashboard.png
    ├── login.png
    ├── students.png
    ├── departments.png
    ├── courses.png
    ├── enrollments.png
    └── users-and-roles.png
```

After adding the images, replace or keep the following Markdown image
references:

### Dashboard

![University Services Platform
Dashboard](docs/screenshots/dashboard.png)

### Login

![Login Screen](docs/screenshots/login.png)

### Students Management

![Students Management](docs/screenshots/students.png)

### Courses Management

![Courses Management](docs/screenshots/courses.png)

### Users

![Users](docs/screenshots/users.png)

### Roles

![Roles](docs/screenshots/roles.png)

### Permissions

![Permissions](docs/screenshots/permissions.png)


> The image paths above are placeholders. Add your real screenshots
> using the same filenames, or update the paths to match your image
> files. Do not leave broken image links in the published README.

## Testing and Quality

### Backend

Run the backend test suite:

``` bash
cd backend
npm test
```

Run tests in watch mode:

``` bash
npm run test:watch
```

Run test coverage:

``` bash
npm run test:coverage
```

Run TypeScript type checking:

``` bash
npm run typecheck
```

Run the combined verification command:

``` bash
npm run verify
```

### Frontend

Run the frontend linter:

``` bash
cd frontend
npm run lint
```

Run frontend tests:

``` bash
npm test
```

## Security

The API documentation describes the following security mechanisms:

-   Password hashing using `bcryptjs`.
-   Session-based authentication using `express-session`.
-   PostgreSQL-backed session storage using `connect-pg-simple`.
-   HTTP-only session cookies.
-   `SameSite=Lax` cookie configuration.
-   Secure cookies in production.
-   Session regeneration during login to help prevent session fixation.
-   Permission checks for protected API operations.
-   CORS restricted to the configured frontend origin.
-   Disabled accounts are not allowed to continue using an existing
    session.

For production deployment, also use HTTPS, secure secrets, database
least-privilege credentials, regular dependency updates, backups, and
appropriate logging.

## Contribution Guidelines

Contributions and suggestions are welcome.

1.  Fork the repository.

2.  Create a feature branch:

    ``` bash
    git checkout -b feature/your-feature-name
    ```

3.  Make your changes.

4.  Run the relevant tests and quality checks.

5.  Commit your changes with a clear message:

    ``` bash
    git add .
    git commit -m "Add: describe your change"
    ```

6.  Push your branch:

    ``` bash
    git push origin feature/your-feature-name
    ```

7.  Open a Pull Request describing the change.

## License

No license file is currently specified in the repository. Unless a
license is added, all rights remain with the copyright holder and reuse
should not be assumed to be permitted.

------------------------------------------------------------------------

## Author

**Ahmed Eid**

-   GitHub: [@ahmed1eid](https://github.com/ahmed1eid)

**Ahmed Usama Tiba**

-   GitHub: [@ahmedtiba-nu](https://github.com/ahmedtiba-nu)

**Khadja**

-   GitHub: [@khad1jaa](https://github.com/khad1jaa)

**Nada Ayman**

-   GitHub: [@Nadaayman1](https://github.com/Nadaayman1)

**Zeinab Abdelghaffer**

-   GitHub: [@zeinababdelghaffer-creator](https://github.com/zeinababdelghaffer-creator)

-   Project: [University Services
    Platform](https://github.com/ahmed1eid/University-Services-Platform)

------------------------------------------------------------------------

---

### University Services Platform

**Software Engineering Project**

---
