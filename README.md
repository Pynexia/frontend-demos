# Pynexia Frontend Demos

Next.js App Router frontend for the three Pynexia backend projects:

- `01-todo-list-backend` (Express + Mongoose + MongoDB)
- `02-login-system-backend` (Express + Sequelize + PostgreSQL + RS256 JWT)
- `03-crud-application-api` (Express + Sequelize + PostgreSQL)

All three frontends live in this one repository as separate routes, components and detail pages. Browser code never talks to the backend APIs directly. It calls a same-origin Next.js proxy, which forwards requests to the correct backend.

## Structure

```text
app/
  layout.js                 Root layout, providers and metadata
  page.js                   Landing page
  globals.css               Shared design system
  todo/
    page.js                 To-Do list, filters, create form
    [id]/page.js            To-Do detail, edit, status and delete
  login/
    page.js                 Login, register, protected session demo
  crud/
    page.js                 Product inventory, filters, create form
    [id]/page.js            Product detail, PUT replace, PATCH status, delete
  api/backend/[...path]/
    route.js                Same-origin BFF proxy
components/
  AppShell.js
  Navbar.js
  ToastProvider.js
  StatCard.js
  TaskForm.js
  TaskCard.js
  TaskFilters.js
  LoginForm.js
  RegisterForm.js
  SessionPanel.js
  SecurityNotes.js
  ProductForm.js
  ProductCard.js
  ProductFilters.js
lib/
  authContext.js            In-memory auth state only
  clientApi.js              Browser client for the BFF
  backendProxy.js           Proxy, cookie and CSRF logic
```

## Security model

- **No localStorage or sessionStorage.** The browser never stores tokens in web storage.
- **HttpOnly cookies.** Access, refresh and CSRF tokens are set as `HttpOnly`, `SameSite=Strict` cookies by the Next.js server proxy. JavaScript cannot read them.
- **Server-side BFF.** The browser calls `/api/backend/...` on the same origin. The Next.js route handler forwards to `TODO_API_URL`, `AUTH_API_URL` or `CRUD_API_URL`.
- **CSRF protection.**
  - Auth cookies are `SameSite=Strict`.
  - State-changing BFF requests require `X-Requested-With: XMLHttpRequest`.
  - The BFF rejects mismatched `Origin` headers and cross-site `Sec-Fetch-Site` values.
  - The BFF reads the HttpOnly CSRF cookie and sends `X-CSRF-Token` to the auth backend for refresh and logout.
- **XSS protection.**
  - React escapes rendered values.
  - No `dangerouslySetInnerHTML`, no raw HTML injection, no `eval`.
  - Restrictive CSP, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy` and `Permissions-Policy` headers are set in `next.config.mjs`.
- **SSRF and path traversal protection.** The proxy only allows fixed service names and exact API path patterns. Backend base URLs come from environment variables, not request data.
- **No token exposure.** Login, register and refresh responses are sanitized before reaching the browser; `accessToken` and `csrfToken` are removed from the JSON response and stored only in cookies.

## Requirements

Start the three backend stacks first:

- To-Do API: `http://localhost:3000`
- Login API: `http://localhost:3001`
- CRUD API: `http://localhost:3002`

The frontend proxy runs on the server, so backend CORS configuration does not need to allow the browser origin for these demos.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:8080`.

Optional `.env` file:

```bash
TODO_API_URL=http://localhost:3000
AUTH_API_URL=http://localhost:3001
CRUD_API_URL=http://localhost:3002
APP_ORIGIN=http://localhost:8080
COOKIE_SECURE=false
```

Set `COOKIE_SECURE=true` and an HTTPS `APP_ORIGIN` in production.

## Run with Docker

```bash
docker compose up --build -d
```

Open `http://localhost:8080`.

The Compose service uses `host.docker.internal` to reach backends running on the host.

## Production build

```bash
npm run build
npm start
```

Set `APP_ORIGIN` to the public HTTPS origin and serve the app behind TLS so the `Secure` cookie flag is applied.

## Deploy on Vercel

Import `Pynexia/frontend-demos` as a Next.js project. The repository includes `vercel.json` with `npm ci` and `npm run build`.

Add these Environment Variables for Production, Preview and Development as needed:

| Variable | Production example |
| --- | --- |
| `TODO_API_URL` | `https://todo-api.example.com` |
| `AUTH_API_URL` | `https://auth-api.example.com` |
| `CRUD_API_URL` | `https://crud-api.example.com` |
| `APP_ORIGIN` | `https://your-project.vercel.app` |
| `COOKIE_SECURE` | `true` |

Notes:

- The backend URLs must be public HTTPS URLs reachable from Vercel. `localhost` only works for local development.
- Do not set `NEXT_PUBLIC_` variables for backend URLs; the browser never talks to the backends directly.
- Preview deployments are supported because the proxy accepts the current Vercel request origin in addition to `APP_ORIGIN`.
- Cookies are automatically `Secure` on Vercel and remain `HttpOnly` and `SameSite=Strict`.
- The backend auth cookie is not read by the browser. The Next.js proxy reads the HttpOnly cookies and attaches `Authorization` and `X-CSRF-Token` server-side.

## Demo routes

| Route | Backend | Features |
| --- | --- | --- |
| `/todo` | To-Do API | List, search, filter, sort, paginate, create, status update, complete, delete |
| `/todo/[id]` | To-Do API | Detail, edit, status update, complete, delete |
| `/login` | Login API | Register, login, refresh rotation, `/users/me`, logout, logout-all |
| `/crud` | CRUD API | List, search, filter, price range, sort, paginate, create, status patch, delete |
| `/crud/[id]` | CRUD API | Detail, PUT replace, PATCH status, delete |
