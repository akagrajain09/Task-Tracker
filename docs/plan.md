# Plan

## How I broke the work into sessions

About 12 hours over four sessions of roughly 3 hours each:

| Session | Focus | Estimate |
|---|---|---|
| 1 | Backend foundation: server, DB, auth + roles, projects, tasks, history | 3h |
| 2 | Backend rules: lifecycle, assignment, list/search, bulk, CSV, dashboard, alerts, seed | 3.5h |
| 3 | React UI for all ten goals | 3.5h |
| 4 | Deploy (Atlas + Render + Vercel) and finish the docs | 2h |

## What order I built in, and why

1. **Backend before frontend.** Most of the ten goals are server-side rules: role enforcement,
   illegal moves rejected by the server, server-side filtering, per-task bulk results, history that
   can't be edited. If the API is right, the UI is a thin layer on top. I can test the API with
   Postman before any screen exists.
2. **Auth and roles first.** Every later endpoint depends on "who is asking, and what may they see".
3. **Projects → tasks → history.** Tasks need a project, and the history log needs a task. I want the
   activity log in place *before* the status/assignment rules, so every later change is recorded from
   day one instead of being bolted on afterwards.
4. **Rules, then read-models.** Lifecycle and assignment first, then the list/dashboard/alerts that
   read the data those rules produce.

## Estimate vs actual

_(filled in at the end of each session)_

## What I cut

_(filled in as it happens)_
