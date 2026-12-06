# COMP3123 Assignment 2 – Employee Manager (MERN)

A full-stack employee management app. Users sign up, log in and manage **only their own** employees: list, add, view, update, delete, search by department/position, and upload a profile picture.

- **Backend:** Node.js, Express, MongoDB/Mongoose, JWT, bcryptjs, Helmet, express-rate-limit, express-validator, Multer, CORS, Winston
- **Frontend:** React (Vite), react-router-dom, Axios, React-Bootstrap
- **Deployment:** Docker Compose (MongoDB, mongo-express, backend, frontend)
- **Database name:** `comp3123_assignment2`

## Architecture

```
Browser (React, port 3000)
   │  HTTP + JSON / multipart, header "Authorization: Bearer <jwt>"
   ▼
Backend API (Express, port 8080) ──► MongoDB (service "mongo", internal network only)
   └─ /uploads  (profile pictures on a Docker volume)
```

The frontend never connects to MongoDB. All data goes through the REST API, which checks the JWT and the owner on every request.

```
├── docker-compose.yml
├── .env.example            # mongo-express login (compose)
├── postman/                # Postman collection
├── backend/
│   ├── Dockerfile  .env.example  app.js  server.js
│   ├── src/{config,controllers,middleware,models,routes,services,utils,validators}
│   ├── uploads/            # stored pictures (git-ignored)
│   └── logs/               # app.log, error.log (git-ignored), sample.log
└── frontend/
    ├── Dockerfile  nginx.conf  .env.example
    └── src/{api,components,context,pages,utils}
```

## Installation and running

### Option A – Docker Compose (recommended)

```bash
git clone https://github.com/kamand1377/101586296_comp3123_assignment2_reactjs.git
cd 101586296_comp3123_assignment2_reactjs
cp .env.example .env                    # mongo-express login
cp backend/.env.example backend/.env    # set JWT_SECRET
docker compose up --build
```

| URL | What |
| --- | --- |
| http://localhost:3000 | React app |
| http://localhost:8080/health | Backend health check |
| http://localhost:8081 | mongo-express (login from root `.env`) |

Stop with `Ctrl + C`, or `docker compose down` (add `-v` to also delete the data volumes).

### Option B – Run locally without Docker

```bash
cd backend && npm install && npm run dev        # http://localhost:8080
cd frontend && npm install && npm run dev       # http://localhost:5173
```

Set `MONGODB_URI` in `backend/.env` to a MongoDB Atlas URI ending in `/comp3123_assignment2`.

### API tests

Import `postman/COMP3123_Assignment2.postman_collection.json` into Postman. Run the folders top to bottom; login requests save `tokenA`/`tokenB` automatically. For upload requests, choose an image file in the `profile_picture` row.

## Configuration

**backend/.env**

| Variable | Purpose | Example |
| --- | --- | --- |
| `PORT` | API port | `8080` |
| `MONGODB_URI` | MongoDB connection (Compose overrides it to `mongodb://mongo:27017/comp3123_assignment2`) | Atlas URI |
| `JWT_SECRET` | Signs tokens | long random string |
| `JWT_EXPIRES_IN` | Token lifetime | `1h` |
| `CORS_ORIGIN` | Allowed frontend origins, comma-separated | `http://localhost:5173,http://localhost:3000` |

**frontend/.env:** `VITE_API_URL` – backend address used by the browser (no secrets; it is visible to users).

**.env (root):** `MONGO_EXPRESS_USER`, `MONGO_EXPRESS_PASSWORD` for mongo-express.

None of the real `.env` files are committed.

## API

Base paths: `/api/v1/user`, `/api/v1/emp`. All `/emp` routes need `Authorization: Bearer <jwt>`.

| Method | Endpoint | Success | Notes |
| --- | --- | --- | --- |
| POST | `/api/v1/user/signup` | 201 | username, email, password |
| POST | `/api/v1/user/login` | 200 | username **or** email + password; returns `token` and `user` |
| GET | `/api/v1/emp/employees` | 200 | only the caller's employees |
| POST | `/api/v1/emp/employees` | 201 | `multipart/form-data`, optional `profile_picture` file |
| GET | `/api/v1/emp/employees/search?department=&position=` | 200 | owner-scoped, case-insensitive, partial match; `[]` if none |
| GET | `/api/v1/emp/employees/{eid}` | 200 | 403 if another user's, 404 if not found |
| PUT | `/api/v1/emp/employees/{eid}` | 200 | `multipart/form-data`, optional new picture replaces the old one |
| DELETE | `/api/v1/emp/employees?eid=xxx` | 204 | also deletes the stored picture |
| GET | `/health` | 200 | `{status, database, uptime, timestamp}`; 503 if DB is down |

Employees include `profile_picture`, e.g. `"/uploads/3f2a…c9.jpg"` (or `null`). The image is served at `http://localhost:8080/uploads/<file>`.

Errors always use `{ "success": false, "message": "...", "errors": [{ "field", "message" }] }`.

## Authentication and authorization

1. **Signup** hashes the password with bcrypt before saving.
2. **Login** returns a JWT signed with `JWT_SECRET` (payload: user id, expiry).
3. The frontend stores the token in `localStorage` and an **Axios request interceptor** adds `Authorization: Bearer <token>` to every request.
4. An **Axios response interceptor** catches `401` on authenticated requests, clears the session and redirects to `/login?session=expired`.
5. On the server, the auth middleware verifies the token and sets `req.user.id`. Every employee query includes `user: req.user.id`, so lists and search only return the caller's employees, and opening, editing or deleting another user's employee returns **403**, even by typing its URL.

**Trade-off:** `localStorage` is simple and survives refresh, but JavaScript can read it, so an XSS bug could steal the token. A safer production option is an `httpOnly`, `Secure`, `SameSite` cookie.

## Security

- **Passwords:** bcrypt hash, never returned (`select: false` + `toJSON`).
- **JWT:** 1-hour expiry; missing/invalid/expired → 401.
- **Helmet:** security headers; `crossOriginResourcePolicy: cross-origin` so the React app can display images from `/uploads`.
- **Rate limiting:** login/signup 5 requests per 15 min per IP; all `/api` 100 per 15 min → **429**, shown in the UI.
- **Validation:** express-validator on all body, params and query values; search text is regex-escaped before querying.
- **CORS:** only origins listed in `CORS_ORIGIN` (no wildcard); `Authorization` and `Content-Type` headers allowed.
- **File upload (Multer):** JPEG/PNG/WebP only (400 otherwise), max 2 MB (413), one file, random UUID file names (original name never used), stored outside the code folder and served by `express.static`; files from failed requests are deleted; pictures are deleted with their employee.
- **Secrets:** only in `.env` files that are git-ignored.

## Frontend

| Route | Screen | Access |
| --- | --- | --- |
| `/login`, `/signup` | Login / Signup | Public (logged-in users are sent to `/employees`) |
| `/employees` | List with search | Protected |
| `/employees/add` | Add | Protected |
| `/employees/:id` | Details | Protected |
| `/employees/:id/edit` | Update | Protected |
| `*` | Not Found | Public |

- `src/api/client.js` – shared Axios instance (`baseURL` from `VITE_API_URL`) with interceptors
- `src/context/AuthContext.jsx` – token + user state, persisted in `localStorage`
- `ProtectedRoute` / `PublicOnlyRoute` – route guards using `<Navigate replace>` so Back cannot return to protected pages after logout
- `EmployeeForm` – controlled form, client validation, image type/size check and preview, sends `FormData`
- Search is debounced (400 ms) and calls the backend search API.
- Loading, empty and error states on every data screen; friendly messages for 400, 401, 403, 404, 409, 413, 429, 500 and network errors.

## Logging and health check

Winston writes JSON lines to `backend/logs/app.log` (all) and `backend/logs/error.log` (errors): server start, every request (method, path, status, duration, user id), logins, validation failures, auth and ownership failures, uploads, rate-limit events and errors. Passwords, tokens, request bodies and secrets are never logged. A sample is in `backend/logs/sample.log`.

`GET /health` → `{"status":"ok","database":"connected","uptime":12.3,"timestamp":"..."}`. Docker uses it as the backend health check.

## Test credentials (marking only)

| User | Username | Email | Password |
| --- | --- | --- | --- |
| A | `alice` | `alice@test.com` | `Passw0rd!` |
| B | `bob` | `bob@test.com` | `Passw0rd!` |

## Known limitations

- The JWT is stored in `localStorage` (see trade-off above).
- File type is checked by the MIME type the browser sends; file contents are not inspected.
- The rate-limit counter is in memory, so it resets when the backend restarts.
