I’ve added Decision 13, keeping Decisions 1–12 unchanged and simplifying the new decision to match the existing format.

# Decisions

### Decision 1 — Use one `/api` URL for frontend and backend

**Chose:** The React app always calls `/api/...`. In development, Vite sends requests to the local backend. In production, Vercel forwards them to the Render backend.

**Rejected:** Calling the Render URL directly from the browser.

**Why:** Both frontend and backend work through one origin. This makes cookie-based login easier and avoids cross-origin cookie problems. It also removes the need for the CORS package.

### Decision 2 — Store JWT in an httpOnly cookie

**Chose:** After login, the server creates a JWT containing the user ID. It expires after 7 days and is stored in an httpOnly cookie. The browser sends it automatically.

**Rejected:** Storing the token in localStorage or using server-side sessions.

**Why:** JavaScript cannot directly read an httpOnly cookie, making it safer than localStorage. Server-side sessions would also need extra storage in MongoDB.

**Trade-off:** A JWT cannot be cancelled before it expires. If someone steals it, it can remain valid for up to 7 days. A token blacklist or shorter expiry with refresh tokens could improve this later.

### Decision 3 — Public registration creates only members

**Chose:** The registration API always creates a member. Manager accounts are created through a seed script.

**Rejected:** Allowing users to select their role during registration.

**Why:** Users should not be able to make themselves managers. The server controls the role and ignores any role sent by the frontend.

### Decision 4 — Archive projects using a flag

**Chose:** Use an `archived` field in the project. Normal lists hide archived projects, while `?archived=true` shows them. If a member tries to access a project they don't belong to, return a 404 error.

**Rejected:** Moving archived projects to separate collections, using a `deletedAt` field, or returning 403 for hidden projects.

**Why:** A single flag makes archiving and restoring simple. Tasks can keep using the same project ID. Returning 404 also prevents users from checking whether another client's project exists.

### Decision 5 — Store comments and activity in one collection

**Chose:** Store all events, including task creation, updates, assignments and comments, in one `activities` collection. The application prevents updates and deletions through model hooks and does not provide edit or delete API routes.

**Rejected:** Creating a separate comments collection or storing all activities inside each task.

**Why:** Comments are also part of the timeline, so one collection makes it easy to show everything in date order. Storing activities inside tasks could make task documents too large.

**Limitation:** This protection works at the application level. Someone with direct database access could still change records. Database-level insert-only permissions would provide stronger protection.

### Decision 6 — Store timeline values as readable text

**Chose:** Store the old and new values as readable text when a change happens. For example, store a blocker task's title instead of its ID.

**Rejected:** Storing only IDs and finding the latest values when displaying the timeline.

**Why:** The timeline should show what was true at the time of the change. If a task is renamed or deleted later, its old history should remain unchanged.

### Decision 7 — Keep task status rules in one place

**Chose:** Store all allowed status changes in `services/taskStatus.js`. Use one function, `transitionError()`, to check whether a status change is allowed. Both normal updates and bulk actions use the same rules. The task API also returns `allowedMoves` for the frontend.

**Rejected:** Allowing normal task updates to change status directly or spreading status rules across different controllers.

**Why:** One common place makes the rules easier to manage and prevents users from bypassing them.

**Additional decisions:**

- Reopening a task changes its status to In Progress, not Backlog.
- Backward status changes, such as In Review to In Progress, are not allowed.
- The Done option is hidden while a blocking task is unfinished.

### Decision 8 — Use regex for task search

**Chose:** Use `?q=` to search task titles and descriptions with a case-insensitive regex. Escape user input so special characters are searched as normal text. Combine search with other filters and use sorting and pagination.

**Rejected:** MongoDB `$text` search and Atlas Search.

**Why:** Users should be able to search partial words. For example, searching `home` should also find `homepage`. `$text` search may not work well for this.

**Additional decision:** Use `_id` as a sorting tie-breaker. This prevents tasks with the same due date from moving between pages unexpectedly.

**Trade-off:** Regex search cannot use an index directly, but it searches only tasks that already match the project filter. Atlas Search would be better for a much larger application but needs extra setup.

### Decision 9 — Process bulk actions one task at a time

**Chose:** The bulk API processes selected tasks one by one. Each task uses the same functions as normal updates. A separate try/catch handles each task, and the response shows successful and failed tasks.

Bulk assignee changes only add or remove one person. They do not replace the full assignee list.

**Rejected:** Using one transaction for all tasks, `updateMany`, or running all tasks in parallel with `Promise.all`.

**Why:**

- One failed task should not stop the entire bulk action.
- `updateMany` could skip status rules, membership checks and activity history.
- Processing tasks one by one keeps dependency checks in the correct order.
- Adding or removing an assignee avoids accidentally removing other assigned people.

**Limit:** A maximum of 100 tasks can be processed at once to keep the number of database queries manageable.

### Decision 10 — Use consistent date calculations for the dashboard

**Chose:** Use UTC for all date calculations.

- A due date is stored as midnight UTC. A task becomes overdue only when its due date is before today's start and it is not Done.
- Use one common function, `overdueFilter()` in `utils/dates.js`, for the task list, dashboard and alerts.
- A week runs from Monday to Sunday.
- The 8-week chart uses MongoDB `$dateTrunc` to group completed tasks by week. Empty weeks are also shown with a value of zero.
- "Due This Week" counts open tasks due from today until Sunday.

**Rejected:** Comparing due dates with the current time, using the viewer's local timezone, or counting the entire Monday-to-Sunday period for "Due This Week".

**Why:** A task due today should not become overdue at the start of that day. Using local time could also show different dashboard numbers to different users.

UTC keeps calculations consistent, although a task becomes overdue at 5:30 AM IST instead of midnight.

Counting only from today in "Due This Week" also prevents overdue tasks from being counted twice.

**Additional decisions:**

- A task with two assignees is counted once for each person in the assignee chart.
- Tasks without an assignee appear in a separate **Unassigned** row.

### Decision 11 — Calculate alerts when needed and store dismissals per user

**Chose:** Do not create a separate `alerts` collection. Alerts are calculated using overdue tasks in active projects that the user can access and has not dismissed.

When a user dismisses an alert, their ID is added to `task.alertDismissedBy`. If the due date changes, this list is cleared so the alert appears again for everyone.

All project members can see overdue task alerts, but only assigned users can dismiss them.

**Rejected:**

- Creating a separate alerts collection using a scheduled job.
- Storing the user and due date together for each dismissal.
- Hiding an alert for everyone when one person dismisses it.

**Why:**

- A separate alerts collection would need a scheduled job to create alerts and keep them updated when tasks are completed, moved or deleted.
- Calculating alerts directly from tasks avoids outdated alert records.
- Clearing the dismissal list whenever the due date changes makes the alert appear again, even if the due date is later changed back to its old value.
- Dismissals are per user. If one person dismisses an alert, other users should still be able to see it.


### Decision 12 — Show only legal status-change buttons on the task page

**Chose:** The task page shows one button for each allowed status change returned by the server in `allowedMoves`. For example, buttons can include "Start Work", "Move to In Review", "Mark Blocked", "Unblock" and "Reopen".

If the Done option is unavailable because a blocking task is unfinished, show a message naming that blocking task.

**Rejected:** Showing a dropdown with every status and disabling illegal options, or using a drag-and-drop board.

**Why:** The interface should only show status changes that are currently allowed. Keeping the rules on the server avoids duplicating them in the frontend, where the two versions could become different. Buttons also make the available actions easier to see.

A drag-and-drop board would need the same `allowedMoves` information for every task card, so it is not needed for this version.


### Decision 13 — Keep task list filters in the URL

**Chose:** Store search, filters, sorting and pagination in the URL as query parameters. For example, `/tasks?status=blocked&sort=dueDate&page=2`. The page reads these parameters and sends them to the task API. The Export CSV link uses the same filters, but does not include the page number.

**Rejected:** Keeping filter values only in React state or a global store.

**Why:** Keeping filters in the URL provides a single source of truth.

- The browser's back button works correctly.
- Managers can share a link to a filtered task list with others.
- CSV exports use the same filters as the tasks currently shown on the screen.
- My Tasks can reuse the same page with `assignee=me` applied automatically.
