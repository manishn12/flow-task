# Flow Task — API & Database Design

---

## Table of Contents
1. [Key Decisions](#1-key-decisions)
2. [Database Modelling](#2-database-modelling)
3. [API Design](#3-api-design)
4. [Response Shape](#4-response-shape)
5. [Implementation Notes](#5-implementation-notes)

---

## 1. Key Decisions

- **Auth**: Done. JWT access token (15min) + refresh token (7d) stored in DB + httpOnly cookies.
- **Task ID format**: `{projectKey}-{taskCount}` e.g. `WRK-4555`. Globally unique across all projects. `taskCount` increments on the project document on every task creation.
- **projectKey**: Auto-generated from project title (e.g. "Work Management" → "WM"). Unique, uppercase, 2-5 chars. Never user-defined.
- **Task routes are flat** (not nested under `/projects/:id/tasks/:taskId`) because taskId is globally unique. `/projects/:id/tasks` is kept only for listing all tasks under a project.
- **Memberships**: Separate `memberships` collection instead of array on project. Better for querying "all projects for a user".
- **Soft delete**: Both projects and tasks use `isArchived: boolean`. All queries default to `isArchived: false`. Hard delete not exposed via API.
- **Rich text (description + comments)**: Stored as Tiptap/ProseMirror JSON (`Schema.Types.Mixed`). Images/videos are uploaded to S3/CDN separately — only the URL is stored inside the document JSON. Phase 2 implementation.
- **Task statuses**: Customizable per project. Stored on the project document. Tasks reference status value from their project's `task_statuses`.
- **Priority**: Customizable levels stored on task. Ordered by `level` (ascending = higher priority). Use `999` instead of `Infinity` for MongoDB compatibility.
- **Reactions**: Array of `{ emoji, userId }` on comment document. Not a separate collection at this scale.
- **Comment editing**: Only `content` field is updatable via `PATCH`. `createdAt !== updatedAt` signals "edited" on UI.
- **`PATCH /projects/:id`** handles all project updates including `task_statuses` — no separate endpoint needed.
- **Assign task**: Kept as a separate endpoint `PATCH /tasks/:id/assign` for explicit `TASK_ASSIGN` permission control.
- **Cascade on project delete**: Soft delete project → tasks remain queryable, filtered by `isArchived`. No hard cascade.

---

## 2. Database Modelling

### Users (existing)
See auth implementation. Key fields: `_id`, `firstName`, `lastName`, `email`, `role`, `profileImageUrl`.

---

### Memberships Collection
Separate collection — better for "get all projects for a user" query.

```
memberships
├── _id
├── projectId: ObjectId → Project
├── userId:    ObjectId → User
├── role:      enum [admin, manager, member]   ← project-level role (can differ from system role)
├── createdAt: Date (timestamps)
└── updatedAt: Date (timestamps)
```

**Indexes:**
- `{ projectId, userId }` — unique composite (user can only be member once per project)
- `{ userId }` — for "get all projects for user" query

---

### Projects Collection

```
projects
├── _id
├── title:         String, required
├── description:   String, optional
├── projectKey:    String, unique, uppercase, auto-generated from title
├── status:        enum [active, archived, completed], default: active
├── taskCount:     Number, default: 0   ← increments on every task creation, used for WRK-4555 ID
├── task_statuses: [
│     {
│       status:    String,
│       bgColor:   String,
│       order:     Number,
│       isDefault: Boolean   ← used as starting status when task is created
│     }
│   ]
│   default: [
│     { status: 'To Do',       bgColor: '#e2e8f0', order: 0, isDefault: true  },
│     { status: 'In Progress', bgColor: '#bfdbfe', order: 1, isDefault: false },
│     { status: 'Testing',     bgColor: '#fef08a', order: 2, isDefault: false },
│     { status: 'Done',        bgColor: '#bbf7d0', order: 3, isDefault: false },
│   ]
├── isArchived:    Boolean, default: false
├── createdBy:     ObjectId → User
├── createdAt:     Date (timestamps)
└── updatedAt:     Date (timestamps)
```

---

### Tasks Collection

```
tasks
├── _id
├── taskId:      String, unique   ← "WRK-4555" format, auto-generated
├── title:       String, required
├── description: Mixed (Tiptap JSON)  ← phase 2 for rich text; plain string for now
│     {
│       type: 'doc',
│       content: [
│         { type: 'paragraph', content: [{ type: 'text', text: '...' }] },
│         { type: 'image', attrs: { src: 'https://cdn.example.com/img.png' } },
│         { type: 'video', attrs: { src: 'https://cdn.example.com/vid.mp4' } },
│       ]
│     }
├── status:      String   ← must match a value from project.task_statuses
├── priority:    {
│     level: Number,   ← 0=Blocker, 1=Major, 2=Minor, 999=None (use 999, not Infinity — MongoDB incompatible)
│     label: String
│   }
├── projectId:   ObjectId → Project
├── assignedTo:  ObjectId → User, optional
├── reviewers:   [ObjectId → User]   ← array, multiple reviewers supported
├── dueDate:     Date, optional
├── isArchived:  Boolean, default: false
├── createdBy:   ObjectId → User
├── createdAt:   Date (timestamps)
└── updatedAt:   Date (timestamps)
```

**Indexes:**
- `{ taskId }` — unique, for `GET /tasks/:taskId`
- `{ projectId }` — for `GET /projects/:id/tasks`
- `{ assignedTo }` — for `GET /tasks` (my tasks)

---

### Comments Collection

```
comments
├── _id
├── content:   Mixed (Tiptap JSON)  ← same structure as task description
├── taskId:    ObjectId → Task
├── userId:    ObjectId → User
├── reactions: [
│     {
│       emoji:  String,
│       userId: ObjectId → User
│     }
│   ]
├── isEdited:  Boolean, default: false   ← set to true on first PATCH, UI shows "edited"
├── createdAt: Date (timestamps)
└── updatedAt: Date (timestamps)
```

**Note on edited indicator:** Using `createdAt !== updatedAt` works but breaks if Mongoose touches `updatedAt` for other reasons. Explicit `isEdited` flag is safer.

**Indexes:**
- `{ taskId }` — for `GET /tasks/:id/comments`

---

## 3. API Design

All routes require `isAuthenticated` unless marked public.
Error responses always flow through global error middleware via `throw new AppError(message, statusCode)`.

---

### Auth Routes (done)
```
POST   /api/v1/auth/sign-up
POST   /api/v1/auth/login
POST   /api/v1/auth/logout          isAuthenticated
POST   /api/v1/auth/rotate-token
GET    /api/v1/auth/me              isAuthenticated
PATCH  /api/v1/auth/change-password isAuthenticated
POST   /api/v1/auth/forgot-password
POST   /api/v1/auth/reset-password
```

---

### Project Routes

```
POST   /api/v1/projects
  Auth: isAuthenticated
  Body: { title, description? }
  Notes: auto-generate projectKey from title, set createdBy, add creator to memberships as admin
  Response: 201 + created project

GET    /api/v1/projects
  Auth: isAuthenticated
  Notes: query memberships by userId → get those projectIds → return projects
  Response: 200 + [projects]

GET    /api/v1/projects/:id
  Auth: isAuthenticated
  Notes: check membership — user must be a member OR system admin
  Response: 200 + project

PATCH  /api/v1/projects/:id
  Auth: isAuthenticated + isAuthorized(PROJECT_UPDATE)
  Body: any subset of { title, description, status, task_statuses }
  Notes: handles task_statuses update too — no separate endpoint needed
  Response: 200 + updated project

DELETE /api/v1/projects/:id
  Auth: isAuthenticated + isAuthorized(PROJECT_DELETE)
  Notes: soft delete — set isArchived: true. Does NOT delete tasks.
  Response: 200 + { message: 'Project archived successfully' }

POST   /api/v1/projects/:id/members
  Auth: isAuthenticated + isAuthorized(PROJECT_MANAGE_MEMBERS)
  Body: { userId, role }
  Notes: create membership document. Check user isn't already a member.
  Response: 201 + membership

DELETE /api/v1/projects/:id/members/:userId
  Auth: isAuthenticated + isAuthorized(PROJECT_MANAGE_MEMBERS)
  Notes: delete membership document. Cannot remove project creator.
  Response: 200 + { message: 'Member removed successfully' }

GET    /api/v1/projects/:id/tasks
  Auth: isAuthenticated
  Notes: check membership. Supports filters: status, assignedTo, priority, dueDate. isArchived=false by default.
  Response: 200 + [tasks] + pagination
```

---

### Task Routes

```
POST   /api/v1/tasks
  Auth: isAuthenticated + isAuthorized(TASK_CREATE)
  Body: { title, projectId, description?, status?, priority?, assignedTo?, reviewers?, dueDate? }
  Notes:
    - increment project.taskCount atomically ($inc)
    - generate taskId = projectKey + '-' + taskCount (e.g. WRK-4555)
    - if no status provided, use project's isDefault status
  Response: 201 + created task

GET    /api/v1/tasks
  Auth: isAuthenticated
  Notes: get all tasks assigned to req.user (my tasks view). isArchived=false by default.
  Response: 200 + [tasks] + pagination

GET    /api/v1/tasks/:taskId
  Auth: isAuthenticated + isAuthorized(TASK_VIEW)
  Notes: taskId is the display ID e.g. "WRK-4555". Check user is member of the task's project.
  Response: 200 + task

PATCH  /api/v1/tasks/:taskId
  Auth: isAuthenticated + isAuthorized(TASK_UPDATE_ANY | TASK_UPDATE_OWN)
  Body: any subset of { title, description, status, priority, reviewers, dueDate }
  Notes:
    - TASK_UPDATE_OWN: check task.createdBy === req.user._id in service
    - status value must exist in project.task_statuses — validate in service
    - assignedTo not updatable here — use /assign endpoint
  Response: 200 + updated task

DELETE /api/v1/tasks/:taskId
  Auth: isAuthenticated + isAuthorized(TASK_DELETE_ANY | TASK_DELETE_OWN)
  Notes:
    - TASK_DELETE_OWN: check task.createdBy === req.user._id in service
    - soft delete — set isArchived: true
  Response: 200 + { message: 'Task archived successfully' }

PATCH  /api/v1/tasks/:taskId/assign
  Auth: isAuthenticated + isAuthorized(TASK_ASSIGN)
  Body: { assignedTo: userId }
  Notes: kept separate for TASK_ASSIGN permission control. Validate user is member of the project.
  Response: 200 + updated task
```

---

### Comment Routes

```
POST   /api/v1/tasks/:taskId/comments
  Auth: isAuthenticated + isAuthorized(COMMENT_CREATE)
  Body: { content }
  Notes: content is Tiptap JSON (Mixed). Set userId from req.user.
  Response: 201 + created comment

GET    /api/v1/tasks/:taskId/comments
  Auth: isAuthenticated
  Notes: paginated. Sorted by createdAt ascending (oldest first).
  Response: 200 + [comments] + pagination

PATCH  /api/v1/tasks/:taskId/comments/:commentId
  Auth: isAuthenticated + isAuthorized(COMMENT_DELETE_OWN)
  Body: { content }
  Notes:
    - ONLY content is updatable. Reject any other fields.
    - Check comment.userId === req.user._id (own comment only)
    - Set isEdited: true on first edit
  Response: 200 + updated comment

DELETE /api/v1/tasks/:taskId/comments/:commentId
  Auth: isAuthenticated + isAuthorized(COMMENT_DELETE_ANY | COMMENT_DELETE_OWN)
  Notes:
    - COMMENT_DELETE_OWN: check comment.userId === req.user._id
    - Hard delete comments (no soft delete — no archive use case for comments)
  Response: 200 + { message: 'Comment deleted successfully' }
```

---

### User Management Routes (admin only)

```
GET    /api/v1/users
  Auth: isAuthenticated + isAuthorized(USER_VIEW_ALL)
  Response: 200 + [users] + pagination

PATCH  /api/v1/users/:id/role
  Auth: isAuthenticated + isAuthorized(USER_UPDATE_ROLE)
  Body: { role }
  Notes: cannot change own role
  Response: 200 + updated user

DELETE /api/v1/users/:id
  Auth: isAuthenticated + isAuthorized(USER_DELETE)
  Notes: soft delete — set isArchived: true. Cannot delete self.
  Response: 200 + { message: 'User deleted successfully' }
```

---

## 4. Response Shape

**Success:**
```json
{
  "message": "Project created successfully",
  "data": { ...resource }
}
```

**Success with pagination:**
```json
{
  "message": "Tasks fetched successfully",
  "data": [...],
  "pagination": {
    "pageNumber": 1,
    "pageSize": 20,
    "totalPages": 5,
    "totalItems": 100
  }
}
```

**Error (global error middleware):**
```json
{
  "message": "Forbidden",
  "data": []
}
```

---

## 5. Implementation Notes

**projectKey auto-generation:**
```ts
// "Work Management" → "WM", "Flow Task" → "FT", "Backend" → "BAC"
const generateProjectKey = (title: string): string => {
  const words = title.trim().toUpperCase().split(/\s+/);
  if (words.length === 1) return words[0].slice(0, 4);
  return words.map(w => w[0]).join('').slice(0, 5);
}
// ensure uniqueness — query DB, append number if taken: "FT", "FT2", "FT3"
```

**taskCount increment (atomic — no race condition):**
```ts
const project = await Project.findByIdAndUpdate(
  projectId,
  { $inc: { taskCount: 1 } },
  { new: true }
);
const taskId = `${project.projectKey}-${project.taskCount}`;
```

**_OWN permission check pattern (in service, not middleware):**
```ts
if (!userPermissions.includes(Permission.TASK_UPDATE_ANY)) {
  if (task.createdBy.toString() !== userId) {
    throw new AppError("Forbidden", 403);
  }
}
```

**Status validation on task update:**
```ts
const project = await Project.findById(task.projectId);
const validStatuses = project.task_statuses.map(s => s.status);
if (!validStatuses.includes(newStatus)) {
  throw new AppError("Invalid status for this project", 400);
}
```

**Infinity → 999 for priority:**
MongoDB does not support `Infinity` as a stored number value. Use `999` for "None" priority level.

**Soft delete query pattern:**
```ts
// always add this filter — never return archived docs by default
Task.find({ projectId, isArchived: false })
```

**Phase 2 items (do not build now):**
- Rich text editor (Tiptap) on frontend
- S3/Cloudflare R2 image/video upload + presigned URLs
- Google OAuth login
- Redis for caching + session management
- Rate limiting on auth routes
