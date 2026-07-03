# Backend Service — Concepts & Notes

---

## Table of Contents
1. [Production-Ready Backend Checklist](#1-production-ready-backend-checklist)
2. [Folder Structure](#2-folder-structure)
3. [Layer Responsibilities](#3-layer-responsibilities)
4. [Morgan vs Winston](#4-morgan-vs-winston)
5. [Custom Error Class — AppError](#5-custom-error-class--apperror)
6. [Response Wrapper — ApiResponse](#6-response-wrapper--apiresponse)
7. [asyncHandler](#7-asynchandler)
8. [Error Middleware vs AppError](#8-error-middleware-vs-apperror)
9. [Where Error Middleware Fits — Full Flow](#9-where-error-middleware-fits--full-flow)
10. [404 — Undefined Routes](#10-404--undefined-routes)
11. [index.js — Wiring Everything](#11-indexjs--wiring-everything)
12. [unhandledRejection vs uncaughtException](#12-unhandledrejection-vs-uncaughtexception)
13. [Fix File Extension Imports](#13-fix-file-extension-imports)
14. [Important Middlewares](#14-important-middlewares)
15. [Cluster, Child Process, Worker Threads](#15-cluster-child-process-worker-threads)
16. [PM2](#16-pm2)
17. [Deployment Strategies & Cost](#17-deployment-strategies--cost)

---

## 1. Production-Ready Backend Checklist

**Foundation**
- Express setup with environment config (`dotenv`)
- Layered folder structure (routes → controller → service → repository)
- Centralized error handling
- Request validation (Zod / Joi)

**Logging**
- Morgan — HTTP request logging (every request in/out)
- Winston — application logic logging (errors, events, warnings)

**Auth**
- Access token (JWT, short-lived ~15min)
- Refresh token (long-lived ~7d, stored in Redis or DB)
- Session management in Redis

**Error Handling**
- Custom `AppError` class (statusCode + message + isOperational)
- `asyncHandler` wrapper to avoid repeated try/catch
- Global error middleware (single exit point for all errors)
- `unhandledRejection` + `uncaughtException` handlers
- 404 route handler for undefined routes

**Database**
- Postgres with Prisma or Sequelize ORM
- Repository pattern — DB logic isolated from business logic
- Migrations

**Caching**
- Redis for refresh tokens, sessions, rate limiting, cached responses

**Security Middlewares**
- `helmet` — secure HTTP headers
- `cors` — cross origin control
- `express-rate-limit` — brute force protection
- `compression` — gzip responses

**Response Standards**
- Consistent success shape via `ApiResponse`
- Consistent error shape via `errorMiddleware`

---

## 2. Folder Structure

```
src/
├── config/             # env, DB, redis, logger config
│   ├── db.js
│   ├── redis.js
│   └── logger.js
│
├── routes/             # route definitions only, maps URL → controller
│   ├── index.js        # root router, mounts all sub-routers
│   ├── auth.routes.js
│   └── user.routes.js
│
├── controllers/        # handles req/res, calls service, sends response
│   ├── auth.controller.js
│   └── user.controller.js
│
├── services/           # business logic, no req/res knowledge
│   ├── auth.service.js
│   └── user.service.js
│
├── repositories/       # DB queries only, no business logic
│   ├── user.repository.js
│   └── token.repository.js
│
├── models/             # Prisma schema or Sequelize model definitions
│
├── middlewares/
│   ├── auth.middleware.js
│   ├── error.middleware.js
│   ├── validate.middleware.js
│   └── rateLimiter.middleware.js
│
├── utils/
│   ├── asyncHandler.js
│   ├── AppError.js
│   ├── ApiResponse.js
│   └── token.utils.js
│
└── index.js            # app bootstrap, process error handlers
```

**What goes where — quick rule:**
- Route knows URL and HTTP method only
- Controller knows req/res — calls service, sends response
- Service knows business rules — no req/res
- Repository knows DB queries — no business logic

---

## 3. Layer Responsibilities

```
Request → Route → Controller → Service → Repository → DB
```

| Layer | Knows About | Does NOT Know About |
|---|---|---|
| Route | URL, HTTP method | business logic |
| Controller | req, res, next | DB, Redis |
| Service | business rules | req/res, DB driver |
| Repository | DB queries | business logic |

This separation means swapping Postgres for MongoDB only requires changing the repository layer.

---

## 4. Morgan vs Winston

| | Morgan | Winston |
|---|---|---|
| What it logs | HTTP requests (method, url, status, response time) | Everything else (errors, DB events, business events) |
| When it runs | Every incoming request automatically | When you explicitly call logger.info/error/warn |
| Think of it as | Nginx access log | Your app's own diary |

**Rule:**
- Morgan → "someone hit GET /users and got 200 in 45ms"
- Winston → "user login failed — invalid password" or "DB connection lost"

They work **together**, not instead of each other.

---

## 5. Custom Error Class — AppError

```js
// utils/AppError.js
class AppError extends Error {
  constructor(message, statusCode) {
    super(message)
    this.statusCode = statusCode
    this.success = false
    this.isOperational = true  // marks this as a known, expected error

    if (Error.captureStackTrace) {
      // strips AppError constructor from stack trace
      // so stack starts from where error was thrown, not inside this class
      Error.captureStackTrace(this, this.constructor)
    }
  }
}

export default AppError
```

**`isOperational = true`** — distinguishes errors you threw intentionally (user not found, invalid input) from unexpected crashes (null reference, DB down). `errorMiddleware` uses this flag to decide how loudly to log.

Usage anywhere:
```js
throw new AppError("User not found", 404)
throw new AppError("Invalid credentials", 401)
throw new AppError("Forbidden", 403)
```

---

## 6. Response Wrapper — ApiResponse

```js
// utils/ApiResponse.js
class ApiResponse {
  constructor(statusCode, message, data = null) {
    this.statusCode = statusCode
    this.success = statusCode < 400
    this.message = message
    this.data = data
  }
}

export default ApiResponse
```

Usage in controller:
```js
res.status(200).json(new ApiResponse(200, "Users fetched", users))
```

Every success response:
```json
{
  "statusCode": 200,
  "success": true,
  "message": "Users fetched",
  "data": [...]
}
```

Every error response (from errorMiddleware):
```json
{
  "success": false,
  "statusCode": 404,
  "message": "User not found"
}
```

---

## 7. asyncHandler

Wraps async controller functions. Catches any thrown error and forwards it to `next(err)` so Express routes it to `errorMiddleware`. Avoids writing try/catch in every controller.

```js
// utils/asyncHandler.js
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next)
}

export default asyncHandler
```

```js
// Without asyncHandler — repeated boilerplate
const getUser = async (req, res, next) => {
  try {
    const user = await UserService.findById(req.params.id)
    res.json(user)
  } catch (err) {
    next(err)
  }
}

// With asyncHandler — clean
const getUser = asyncHandler(async (req, res) => {
  const user = await UserService.findById(req.params.id)
  res.json(new ApiResponse(200, "User fetched", user))
})
```

---

## 8. Error Middleware vs AppError

```
AppError        = the bullet (what you throw — data structure only)
errorMiddleware = the catcher (intercepts and formats the HTTP response)
```

- **AppError** has no idea about `req` or `res`. Just holds `message`, `statusCode`, `isOperational`.
- **errorMiddleware** is an Express middleware (4 params: `err, req, res, next`) that catches everything and converts it to a response.

```js
// middlewares/error.middleware.js
const errorMiddleware = (err, req, res, next) => {
  const statusCode = err.statusCode || 500
  const message = err.message || "Internal Server Error"

  if (!err.isOperational) {
    // unexpected crash — log loudly, this is a bug
    logger.error("UNEXPECTED ERROR", { message: err.message, stack: err.stack })
  }

  res.status(statusCode).json({
    success: false,
    statusCode,
    message,
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  })
}

export default errorMiddleware
```

> Note: Express identifies error middleware ONLY by the 4-argument signature `(err, req, res, next)`. If you write 3 args, Express treats it as a regular middleware.

---

## 9. Where Error Middleware Fits — Full Flow

```
Request
  → authMiddleware        (verifies JWT, attaches req.user)
  → validateMiddleware    (validates req body)
  → controller            (throws AppError or unhandled crash)
  → asyncHandler          (catches it, calls next(err))
  → errorMiddleware       ← only place that sends error response
```

All paths that reach `errorMiddleware`:

| Thrown In | How It Gets There |
|---|---|
| service | asyncHandler → next(err) → errorMiddleware |
| repository | asyncHandler → next(err) → errorMiddleware |
| validate.middleware | next(new AppError(...)) → errorMiddleware |
| auth.middleware | next(new AppError(...)) → errorMiddleware |
| notFound.middleware | next(new AppError(...)) → errorMiddleware |
| unexpected crash | asyncHandler → next(err) → errorMiddleware (logs as critical) |

**Rule: never call `res.json()` for errors anywhere except `errorMiddleware`.**

---

## 10. 404 — Undefined Routes

```js
// middlewares/notFound.middleware.js
import AppError from "../utils/AppError"

const notFoundMiddleware = (req, res, next) => {
  next(new AppError(`Route ${req.method} ${req.originalUrl} not found`, 404))
}

export default notFoundMiddleware
```

Registered **after all routes**, before `errorMiddleware`.

---

## 11. index.js — Wiring Everything

```js
import express from "express"
import morgan from "morgan"
import helmet from "helmet"
import cors from "cors"
import userRoutes from "./routes/user.routes"
import authRoutes from "./routes/auth.routes"
import notFoundMiddleware from "./middlewares/notFound.middleware"
import errorMiddleware from "./middlewares/error.middleware"
import logger from "./config/logger"

const app = express()

// security + parsing middlewares
app.use(helmet())
app.use(cors())
app.use(morgan("dev"))
app.use(express.json())

// routes
app.use("/api/v1/auth", authRoutes)
app.use("/api/v1/users", userRoutes)

// 404 — after all routes
app.use(notFoundMiddleware)

// error handler — absolutely last
app.use(errorMiddleware)

const server = app.listen(PORT, () => logger.info(`Server running on port ${PORT}`))

// last safety nets — should never fire in a well-written app
process.on("unhandledRejection", (err) => {
  logger.error("Unhandled Rejection", err)
  server.close(() => process.exit(1))  // graceful shutdown
})

process.on("uncaughtException", (err) => {
  logger.error("Uncaught Exception", err)
  process.exit(1)  // immediate exit — process state is unreliable
})
```

---

## 12. unhandledRejection vs uncaughtException

| | uncaughtException | unhandledRejection |
|---|---|---|
| Caused by | synchronous throw with no catch | Promise rejection with no .catch() |
| Example | `null.foo`, `JSON.parse("bad")` | async fn nobody awaits |
| Process state after | corrupted / unknown | usually still intact |
| Safe to continue? | NO | NO |
| Action | log + `process.exit(1)` immediately | log + graceful `server.close()` then exit |

**These are last safety nets, not substitutes for proper error handling.**

The fix for "server goes down on errors" is not to suppress `process.exit` — it's to ensure errors never reach these handlers:
- Use `asyncHandler` for async errors
- Use explicit guards (`if (!user) throw new AppError(...)`) for sync errors
- Use TypeScript to catch `undefined.something` at compile time

---

## 13. Fix File Extension Imports

In Node.js ESM (`"type": "module"`), extensions are required. Two practical fixes:

**Option A — Switch to CommonJS**
Remove `"type": "module"` from package.json, use `require()`. No extensions needed.

**Option B — Babel (JS projects)**
```bash
npm install -D @babel/core @babel/node @babel/preset-env
```
```json
// babel.config.json
{ "presets": [["@babel/preset-env", { "targets": { "node": "current" } }]] }
```
```json
// package.json
"dev": "nodemon --exec babel-node src/index.js",
"build": "babel src -d dist",
"start": "node dist/index.js"
```

**Option C — TypeScript (recommended)**
Handles extensions, gives type safety, standard in production Node services.
```bash
npm install -D typescript ts-node tsconfig-paths nodemon
```
```json
// tsconfig.json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "rootDir": "src",
    "outDir": "dist",
    "baseUrl": "src",
    "paths": { "@utils/*": ["utils/*"], "@middlewares/*": ["middlewares/*"] },
    "esModuleInterop": true
  }
}
```
Then imports work cleanly:
```ts
import AppError from "@utils/AppError"
import errorMiddleware from "@middlewares/error.middleware"
```

---

## 14. Important Middlewares

| Middleware | Purpose |
|---|---|
| `authMiddleware` | Verify JWT, attach `req.user`, call next(AppError 401) if invalid |
| `errorMiddleware` | Catch all errors, send consistent error response (4 args) |
| `validateMiddleware` | Validate req body/params against Zod/Joi schema |
| `rateLimiter` | Prevent brute force on auth routes |
| `notFoundMiddleware` | Catch undefined routes → 404 AppError |
| Morgan | Log every HTTP request (not custom middleware, just `app.use(morgan("dev"))`) |

---

## 15. Cluster, Child Process, Worker Threads

### Node.js Internals

```
Your Node.js Process
├── Call Stack          (your JS code — single threaded)
├── Event Loop          (orchestrates async operations)
├── libuv Thread Pool   (4 threads default — handles I/O automatically)
└── V8 Engine           (executes JS)
```

Node is single-threaded for JS but uses a thread pool for I/O (DB, file, network). You don't manage this — it's automatic.

```js
// These do NOT block the event loop — libuv handles on background thread
const hash = await bcrypt.hash(password, 10)
const data = await fs.readFile("file.txt")

// Increase thread pool if doing heavy concurrent crypto/fs
process.env.UV_THREADPOOL_SIZE = 8  // set before anything else in index.js
```

---

### Cluster — Use All CPU Cores

Node uses 1 CPU core by default. Cluster forks multiple processes (one per core), each runs your full app. OS load balances requests between them.

```
Without Cluster                With Cluster (4 core machine)
CPU Core 1: Node process       CPU Core 1: Worker 1
CPU Core 2: idle               CPU Core 2: Worker 2
CPU Core 3: idle               CPU Core 3: Worker 3
CPU Core 4: idle               CPU Core 4: Worker 4
```

Workers share **no memory** — each is a completely separate process. This is why you need **Redis for sessions** — all workers can read shared state from Redis.

> PM2 handles clustering automatically. Prefer PM2 over writing cluster code manually.

---

### Child Process — Run External Programs

Use when you need to run an external program (Python, shell command, ffmpeg, etc.) from Node.

```js
import { exec, spawn, fork } from "child_process"

// exec — run shell command, get output as string (buffered)
exec("ffmpeg -i input.mp4 output.mp4", (err, stdout) => { ... })

// spawn — stream large output in chunks (don't buffer in memory)
const proc = spawn("python3", ["ml_model.py", "--input", data])
proc.stdout.on("data", (chunk) => res.write(chunk))

// fork — spawn another Node.js file with structured message passing
const child = fork("./workers/report-generator.js")
child.send({ userId: 123 })
child.on("message", (result) => res.json(result))
```

**spawn vs fork:**

| | spawn | fork |
|---|---|---|
| Runs | Any executable (Python, bash, ffmpeg) | Node.js files only |
| Communication | stdin/stdout streams (raw bytes) | `.send()` / `.on("message")` (JS objects) |
| Under the hood | Just spawns a process | `spawn("node", ["file.js"])` + message channel |

**Memory:** child process has completely separate memory. Data is **copied** when passed via messages — sending a 50MB array copies 50MB.

---

### Worker Threads — CPU-Intensive JS Work

Use when heavy JS computation would block the event loop (>100ms).

```js
// main.js
import { Worker } from "worker_threads"

const getUser = asyncHandler(async (req, res) => {
  const result = await runInWorker("./workers/csv-parser.js", req.body.data)
  res.json(new ApiResponse(200, "Done", result))
})

function runInWorker(file, data) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(file, { workerData: data })
    worker.on("message", resolve)
    worker.on("error", reject)
  })
}

// workers/csv-parser.js
import { workerData, parentPort } from "worker_threads"
const parsed = workerData.split("\n").map(line => line.split(","))
parentPort.postMessage(parsed)
```

Can share memory via `SharedArrayBuffer` — unlike child process, no copying needed.

---

### Decision Tree

```
Incoming task — which tool?
│
├── I/O? (DB, file, network, redis)
│     → Nothing, libuv handles automatically
│
├── Need more CPU cores for handling requests?
│     → Cluster (just use PM2 instances: "max")
│
├── Run external program? (Python, FFmpeg, shell)
│     → Child Process (spawn / fork)
│
└── Heavy CPU-bound JS? (parsing, processing, bulk transforms)
      → Worker Threads
```

---

### Comparison Table

| Feature | Child Process | Worker Thread |
|---|---|---|
| Isolation | Full (own process) | Partial (same process) |
| Memory sharing | No — copied on send | Yes — SharedArrayBuffer |
| Crash isolation | Yes (parent safe if child crashes) | No (can affect main process) |
| Run external binary | Yes | No (JS only) |
| Overhead | Higher | Lower |

---

## 16. PM2

PM2 is a process manager for Node.js. It handles clustering, auto-restart, logs, and zero-downtime reloads.

```js
// ecosystem.config.js
module.exports = {
  apps: [{
    name: "flow-task",
    script: "dist/index.js",
    instances: "max",       // one per CPU core
    exec_mode: "cluster",   // PM2 handles load balancing
    restart_delay: 100,
    max_restarts: 10,
  }]
}
```

```bash
pm2 start ecosystem.config.js   # start
pm2 list                         # see all processes + status
pm2 logs                         # logs from all instances
pm2 monit                        # live CPU/memory dashboard
pm2 reload flow-task             # zero-downtime rolling restart
```

**What PM2 replaces:**
- Manual cluster code (fork, restart on exit)
- Keeping app alive after crashes
- Log aggregation across instances

**Crash + restart flow:**
```
process.exit(1) called (or crash)
  → PM2 detects exit (~10ms)
  → PM2 restarts that worker (~500ms)
  → Other instances keep serving — no downtime
```

---

## 17. Deployment Strategies & Cost

### Decision Tree

```
Personal project / learning?     → Render or Railway
Need DevOps practice?            → EC2 + PM2 + Nginx
Containerized?                   → Docker + EC2 or ECS
High scale, team, microservices? → Kubernetes (EKS)
```

---

### Render

- Auto-deploy on every GitHub push
- Managed Postgres + Redis add-ons available
- Free tier: spins down after 15min inactivity, ~30s cold start

| Tier | Cost |
|---|---|
| Free web service | $0 |
| Starter (always-on) | $7/mo |
| Postgres (free, 90 days) | $0 |
| Postgres (persistent) | $7/mo |
| Redis (free, 25MB) | $0 |
| **Realistic total** | **$0–21/mo** |

---

### Railway

- Slightly easier setup, usage-based billing

| Tier | Cost |
|---|---|
| Free ($5 credit/month) | $0 |
| Hobby | $5/mo + $10 credit |
| Postgres | ~$0–5/mo |
| Redis | ~$0–2/mo |
| **Realistic total** | **$0–15/mo** |

---

### EC2 (AWS)

Manual setup: Ubuntu + Node + PM2 + Nginx reverse proxy + Certbot SSL.

| Component | Free Tier | After Free Tier |
|---|---|---|
| EC2 t2.micro | Free (12 months) | ~$8.5/mo |
| RDS Postgres t3.micro | Free (12 months) | ~$15/mo |
| ElastiCache Redis | No free tier | ~$12/mo |
| **Realistic total** | **$0 (12 months)** | **~$35–45/mo** |

> Tip: run Postgres and Redis on the same EC2 instance to avoid RDS/ElastiCache costs — fine for personal projects.

---

### Docker + EC2 / ECS

| Option | Cost |
|---|---|
| Docker on EC2 t3.small | ~$15/mo |
| ECS Fargate (0.25 vCPU, 512MB) | ~$9/mo |
| ECR image storage | First 500MB free |

---

### Kubernetes (EKS)

| Component | Cost |
|---|---|
| EKS control plane | $73/mo |
| Worker nodes (t3.medium x2) | ~$60/mo |
| Load balancer | ~$18/mo |
| **Minimum total** | **~$150/mo** |

Overkill for personal projects. Use only for team environments with real traffic.

---

### Cost Summary

```
Strategy          Free Tier        Paid (basic)    Complexity
──────────────────────────────────────────────────────────────
Render            Yes (limited)    $14–21/mo       Very Low
Railway           Yes ($5 credit)  $10–15/mo       Very Low
EC2 (manual)      Yes (12 months)  $35–45/mo       Medium
Docker + EC2      Yes (12 months)  $15–30/mo       Medium
ECS Fargate       No               $25–40/mo       Medium
Kubernetes (EKS)  No               $150+/mo        High
```

**Recommended progression for flow-task:**
1. **Now** → Render free tier (zero friction, focus on building)
2. **Learning DevOps** → EC2 free tier (understand Linux, Nginx, PM2)
3. **Containerizing** → Docker on same EC2 (no extra cost)
4. **Advanced learning** → EKS as a dedicated learning exercise only

---

## 18. Auth Flow — Production Patterns

**Forgot / Reset Password**
- Generate `rawToken` (crypto.randomBytes) → hash it (sha256) → store hash in DB, send raw in email
- Never store raw token in DB — if DB is compromised, attacker can't use it
- Always return same response on `/forgot-password` regardless of whether email exists (prevents email enumeration)
- Token expiry: 15-30 min. Store `resetPasswordExpires` alongside token
- On reset: hash incoming token → query DB by hash + `expiry > now` → update password → null out token fields → invalidate refresh token → force re-login
- `changePassword` (logged-in) → re-issue tokens, keep session alive
- `resetPassword` (forgot flow) → clear tokens, force re-login

**Token Rotation**
- `/rotate-token` must NOT have `isAuthenticated` middleware — access token is expired when this is called
- Look up user by refresh token directly from DB (`findByRefreshToken`)
- Always check `refreshTokenExpires` before issuing new tokens
- Rotate both access + refresh token on every call (refresh token rotation)

**asyncHandler pattern**
- Wrap every async controller — catches thrown errors and forwards to `next(err)`
- Use `throw new AppError(message, statusCode)` in controllers, never `res.status().json()` for errors
- Single exit point for errors = global error middleware

**Security state cleanup**
- On login/rotation: `updateSecurityTokens` — sets new refresh token, resets loginAttempts, lockUntil, resetPasswordToken
- On password reset: `clearSecurityState` — nulls refresh token (invalidates all sessions), resets all security fields, does NOT generate new token
- `updateSecurityTokens` on reset is wrong — generates a new token nobody uses

---

## 19. RBAC — Role-Based Access Control

**What it is:**
User has a Role → Role maps to Permissions → Permission gates a route

```
isAuthenticated → isAuthorized(Permission.TASK_DELETE_ANY) → controller
```

**3 approaches:**

| Approach | How | Best for |
|---|---|---|
| Role-based | `RolePermissions[user.role]` map in code | Fixed roles, small apps |
| Permission-based | `user.permissions[]` stored in DB | Per-user overrides needed |
| DB-driven | roles + role_permissions tables, resolved at runtime | Large SaaS, customer-defined roles |

**This project uses Approach 1** — fixed roles (admin/manager/member), permissions map in `permissions.ts`, fast and simple.

**`_ANY` vs `_OWN` permissions:**
- `TASK_UPDATE_ANY` — can update any task regardless of owner (middleware check)
- `TASK_UPDATE_OWN` — can only update tasks they created (additional controller check: `task.createdBy === req.user._id`)
- Middleware handles role check, controller handles ownership check

**Implementation pattern:**
```ts
const isAuthorized = (...permissions: Permission[]) => (req, res, next) => {
  const userPermissions = RolePermissions[req.user.role];
  const hasAll = permissions.every(p => userPermissions.includes(p));
  if (!hasAll) throw new AppError("Forbidden", 403);
  next();
};

// usage
router.delete('/tasks/:id', isAuthenticated, isAuthorized(Permission.TASK_DELETE_ANY), deleteTask);
```

**For future (Approach 3 — DB-driven):**
- `roles` collection: `{ _id, name, description }`
- `role_permissions` collection: `{ roleId, permission }`
- User stores `roleId`, permissions resolved at login or cached in Redis
- Change permissions without redeploying — used by Linear, Notion, etc.

---

## 20. Singleton Pattern — Services

Use for shared clients (DB connections, email services, Redis) — one instance across the entire app.

```ts
class ResendService {
  private static instance: ResendService | null = null;
  private client: Resend;

  private constructor() {          // private = no new ResendService() outside
    this.client = new Resend(key);
  }

  static getInstance() {
    if (!ResendService.instance) ResendService.instance = new ResendService();
    return ResendService.instance;
  }
}
export default ResendService.getInstance(); // Node module cache = one instance
```

Key rules:
- `static instance` — class-level, not per-object
- `private constructor` — enforced at compile time, nobody else can instantiate
- Export the instance, not the class
- `instance` property on the object (non-static) is NOT a singleton — always true on construction

---

## Open Questions / Things to Clarify

- **`index.js` has a bug** — `logger` is used in `unhandledRejection` and `uncaughtException` handlers but `logger` is not imported. If Winston isn't set up yet, replace with `console.error` temporarily.
- **`server` reference in `unhandledRejection`** — `server` must be assigned from `app.listen()` before the handlers, otherwise `server.close()` will throw. Current code has `app.listen()` after the handlers — move it before.
- **`error.middleware.js` in current `index.js`** — the existing error handler uses `error.status` but AppError sets `error.statusCode`. Pick one and be consistent — recommend `statusCode` to match the class.
- **No `asyncHandler` yet** — without it, any async controller that throws will cause an unhandled rejection instead of being caught by `errorMiddleware`.
- **ES Modules vs CommonJS** — decide early (TypeScript recommended) to avoid the extension import issue throughout the project.
