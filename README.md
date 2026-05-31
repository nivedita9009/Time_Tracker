<<<<<<< HEAD
# Team Task Tracker (Backend + React Frontend)

Full-stack task tracker with a Node.js API and a React frontend. It includes JWT auth, role-based access control, server-enforced task transitions, MongoDB persistence, Redis caching, and Dockerized setup.

## Quick Start

1. Copy env file:
   - `cp .env.example .env` (or create `.env` manually on Windows)

2. Run full stack:
   - `docker compose up --build`

3. Frontend is available at:
   - `http://localhost:5173`

4. API is available at:
   - `http://localhost:3000`

5. Health check:
   - `GET /health`

6. Swagger UI:
   - `http://localhost:3000/docs`

## Frontend Features

- React + Vite app in `frontend/`
- Login/Register flow connected to backend auth endpoints
- Project creation for `ADMIN` and `MANAGER`
- Task creation form with project/assignee/priority/due date
- Task board with status transition actions (based on allowed server transitions)
- API base URL configured with `VITE_API_URL` (default `http://localhost:3000`)

### Run frontend separately

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

## Endpoints Overview

- `POST /auth/register` - create organization + first user
- `POST /auth/login` - login user
- `POST /auth/refresh` - rotate refresh token and mint new access token
- `GET /users` (ADMIN)
- `POST /users` (ADMIN)
- `GET /projects` (authenticated)
- `POST /projects` (ADMIN, MANAGER)
- `GET /tasks` with pagination and filters
  - query params: `page`, `limit`, `status`, `priority`, `assignee`
- `POST /tasks`
- `PUT /tasks/:id`
- `PATCH /tasks/:id/status`
- `DELETE /tasks/:id` (ADMIN, MANAGER)

## RBAC Model

- `ADMIN`: full access in organization, including user management.
- `MANAGER`: manage projects and tasks, assign team members.
- `MEMBER`: view/update tasks assigned to themselves.

RBAC is enforced at middleware layer (`requireRole`) and not embedded in controllers.

## Task Status Transition Rules

Allowed status transitions are server-enforced:

- `TODO -> IN_PROGRESS`
- `IN_PROGRESS -> IN_REVIEW`
- `IN_REVIEW -> DONE`
- `TODO|IN_PROGRESS|IN_REVIEW -> BLOCKED`
- `BLOCKED -> IN_PROGRESS`

Only task assignee or manager/admin can advance task status.

## Caching Strategy (Redis)

Task listing responses are cached per organization and query signature:

- key pattern:
  `tasks:list:<org>:<requester>:<assignee>:<status>:<priority>:<page>:<limit>`
- TTL: 120 seconds

### Invalidation Strategy

On task write operations (`POST`, `PUT`, `PATCH status`, `DELETE`), all cached task list keys for the organization are invalidated using an org-scoped Redis set (`tasks:orgkeys:<org>`).

## Database Design + Indexing

Main collections:

- `organizations`
- `users`
- `projects`
- `tasks`
- `refresh_tokens`

Important indexes:

- `tasks.status`
- `tasks.assigneeId`
- `tasks.dueDate`
- compound: `tasks.organizationId + tasks.projectId`

### One design decision explained

`tasks` stores both `organizationId` and `projectId`
(even though project already links organization). This denormalization allows direct org-scoped filtering without requiring joins/populates for list queries, improving read performance under heavy filtering.

## Consistent Error Response Shape

All endpoints return errors in this format:

```json
{
  "status": 400,
  "code": "VALIDATION_ERROR",
  "message": "due_date must be a future date"
}
```

## Tests

Run tests:

```bash
npm test
```

Included tests cover two critical flows:

- server-side task transition rule validation
- middleware RBAC enforcement for protected routes

## What I would improve with more time

- Add full OpenAPI schema with request/response examples for every endpoint.
- Add integration tests against MongoDB + Redis using Testcontainers.
- Add analytics endpoint (`overdue count` + `avg completion time`) as optional bonus.
- Add refresh token family tracking and replay detection hardening.

## Submission Artifacts

- Dockerized source code
- README with setup/caching/design notes
- Postman collection: `postman_collection.json`
=======
# Time_Tracker
This is the time task tracker application with three modules, like ADMIN, MEMBER, and MANAGER.
>>>>>>> 483669efa9364696ee72273c93f2f597e954de65
