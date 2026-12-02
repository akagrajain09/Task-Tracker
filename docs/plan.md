# Project Development Plan

## 1. Work Schedule

I planned to complete the project in approximately 12 hours across 4 sessions.

| Session | Work | Planned Time |
|---|---|---|
| 1 | Backend setup, database, authentication, projects and tasks | 3 hours |
| 2 | Task rules, assignments, search, bulk actions, CSV, dashboard and alerts | 3.5 hours |
| 3 | React frontend for all features | 3.5 hours |
| 4 | Documentation and deployment | 2 hours |

## 2. Development Order and Why

I followed this order while building the project:

1. **Backend first:** Most requirements involved business logic, such as roles, task status rules, filtering and activity history. I could test APIs using Postman before building the UI.
2. **Authentication first:** Every API needs to know which user is making the request and what they are allowed to do.
3. **Projects → Tasks → Activity History:** Tasks belong to projects, and activity records belong to tasks. I built history early so later changes could be recorded automatically.
4. **Business rules:** Implemented task status changes, assignments and validations before building reports and alerts.
5. **Seed data:** Added sample data to test the application with realistic users, projects and tasks.
6. **Frontend:** Built screens in user flow order: login, projects, project details, task details, task list, dashboard and alerts.

## 3. Planned Time vs Actual Time

| Session | Planned | Actual |
|---|---|---|
| 1 | 3 hours | ~3.5 hours |
| 2 | 3.5 hours | ~4 hours |
| 3 | 3.5 hours | ~4 hours |
| 4 | 2 hours | Documentation done, deployment pending |

Some tasks took longer because of edge cases and debugging.

- **Session 1:** Making activity history append-only required additional database protections because normal Mongoose save hooks do not cover every update/delete operation.
- **Session 2:** Fixed filtering and overdue-date bugs and made sure sample task history matched task status.
- **Session 3:** Tested all major flows as both Manager and Employee. Fixed a bug where deleting a task caused an unnecessary 404 error on reload.

## 4. Features I Skipped

Due to limited time, I skipped some additional features.

| Feature | Reason |
|---|---|
| Automated tests | Used Postman, curl and manual browser testing instead. |
| Kanban board | Existing task status buttons covered the required workflow. |
| Backward status changes | The requirements allowed only specified status transitions. |
| WebSockets | Polling alerts every 60 seconds was sufficient. |
| Advanced search | Regex search was sufficient for the current project size. |
| Refresh tokens | A 7-day JWT cookie was sufficient for this internal application. |
| Email notifications and password reset | Not included in the requirements. |

**Future improvement:** Automated tests would be my first priority if I had more development time.