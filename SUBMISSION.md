# Submission

## Links

- **GitHub repository:** https://github.com/akagrajain09/Task-Tracker
- **Live application:** https://client-pink-ten-51.vercel.app

## Notes for the reviewer

- The backend runs on the Render free tier, which sleeps when idle. The first request can take up to a minute.
- All demo accounts use the password `demo1234`.
- Demo dates are relative to the day the seed was run.

## Demo credentials

| Role | Email | Password |
|------|-------|----------|
| Manager | manager@demo.com | demo1234 |
| Member | member@demo.com | demo1234 |

## Stack

| Layer | What you used | Why |
|-------|---------------|-----|
| Frontend | React + Vite + Tailwind CSS | I know it well and it is fast to build with |
| Backend | Node.js + Express | Simple REST API, same language as the frontend |
| Database | MongoDB (Atlas) + Mongoose | Flexible documents, free tier on Atlas |
| Hosting | Vercel (frontend), Render (backend), MongoDB Atlas (database) | Free tiers, easy deploy from GitHub |

## Goal checklist

| # | Goal | Status | Notes |
|---|------|--------|-------|
| 1 | Accounts and roles | Done | Manager and member roles, checked on the server |
| 2 | Projects | Done | Create, edit, archive and restore |
| 3 | Tasks inside projects | Done | Title, description, priority, due date, blockers |
| 4 | Task lifecycle with rules | Done | Server rejects illegal moves; UI shows only legal moves |
| 5 | Assignment | Done | Only project members; removed members are unassigned |
| 6 | Finding things | Done | Server-side search, filters, sorting and pagination |
| 7 | Bulk actions and CSV export | Done | Per-task success/failure report |
| 8 | Dashboard | Done | Headline numbers, status/assignee breakdown, 8-week chart |
| 9 | Task history | Done | Append-only timeline with comments |
| 10 | Overdue alerts | Done | Nav badge; dismissed alert comes back if due date changes |

## How much time did you actually spend?

About 13 hours across 4 sessions. Details are in `docs/plan.md`.

## What would you do next, with another 12 hours?

- Add automated tests for the task status rules, bulk actions and permissions.
- Add a drag-and-drop board view.
- Use Atlas Search instead of regex search.
- Add shorter tokens with refresh tokens.

## What are you least happy with in this codebase, and why?

There are no automated tests. I tested with Postman and in the browser, so a future change could break a rule without anyone noticing.
