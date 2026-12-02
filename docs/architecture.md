# Architecture

## 1. Project Overview

The application has three main parts:

1. **Frontend (React):** Displays the UI, such as login, dashboard, projects and tasks.
2. **Backend (Node.js + Express):** Handles APIs, authentication, permissions and business logic.
3. **Database (MongoDB):** Stores users, projects, tasks and activity history.

### How they connect

```text
User Browser
     |
 React Frontend (Vercel)
     |
    /api requests
     |
 Express Backend (Render)
     |
 MongoDB Atlas
```

## 2. Backend Structure

The backend is divided into different folders to keep the code organized.

| Folder | Responsibility |
|---|---|
| routes | Defines API endpoints and middleware |
| controllers | Handles requests and sends responses |
| services | Contains business logic and task rules |
| models | Defines MongoDB schemas |
| middleware | Handles authentication and errors |
| utils | Common helper functions like dates, CSV and cookies |

**Important:** Controllers handle requests, while services handle business logic. This keeps the code clean and allows normal and bulk task operations to use the same rules.

## 3. Frontend Structure

| File / Folder | Responsibility |
|---|---|
| api.js | Common function for API requests |
| AuthContext | Maintains logged-in user information |
| useLoad.js | Loads page data and handles old requests |
| pages | Contains application screens |
| components | Reusable UI components like forms, timeline and navigation |

## 4. Frontend and Backend Communication

- The frontend always sends requests using relative `/api/...` URLs.
- During development, Vite forwards these requests to the local backend (`localhost:5000`).
- In production, Vercel forwards API requests to the Render backend.
- Login uses a JWT stored in an **httpOnly cookie**.
- The browser automatically sends the cookie with requests.
- Since requests use the same origin through the proxy, separate CORS configuration is not needed.
- The backend connects to MongoDB using Mongoose and the `MONGODB_URI` environment variable.

Most API responses are JSON. Task export returns a CSV file.

## 5. Deployment

| Component | Platform | Purpose |
|---|---|---|
| Frontend | Vercel | Hosts React build |
| Backend | Render | Runs Express API |
| Database | MongoDB Atlas | Stores application data |

Important environment variables on Render:

- `MONGODB_URI`
- `JWT_SECRET`
- `NODE_ENV`

Secrets are stored in environment variables, not in GitHub.

**Note:** Render's free service can sleep when inactive, so the first request may take longer.

## 6. Example: How a Task Status Changes

Suppose a user clicks **Move to In Review**.

1. **Frontend:** User clicks the status button.
2. **API Request:** React sends a POST request with the new status.
3. **Proxy:** Vercel forwards the request to Render.
4. **Authentication:** Middleware verifies the JWT cookie and loads the user.
5. **Controller:** Checks whether the user can access the task.
6. **Service:** Checks unfinished dependencies and whether the status change is allowed.
7. **Database:** Saves the updated task and adds an activity record.
8. **Response:** Backend returns the updated task or an error message.
9. **Frontend:** Reloads the task and timeline to show the changes.

This ensures that task rules are checked on the backend, not just in the UI.

## 7. Features Not Included and Why

| Feature | Reason |
|---|---|
| WebSockets | Polling every 60 seconds is sufficient for alerts. |
| Drag-and-drop Kanban | Task status buttons already handle the lifecycle. |
| Chart library | Simple charts can be created using CSS. |
| Email notifications | Not required in the project requirements. |
| Refresh tokens | A 7-day JWT is sufficient for this internal tool. |
| Full-text search engine | Regex search is sufficient for the current project size. |
| Automated tests | Manual testing with Postman/curl and both user roles was performed. |
| Password reset and file uploads | Outside the project requirements. |

**Future improvements:** Automated tests, full-text search and real-time updates can be added later.