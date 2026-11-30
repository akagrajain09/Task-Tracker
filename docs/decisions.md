# Decisions

### Decision 1 — Using `/api` Proxy

**Chose:** The frontend uses `/api` URLs. Vite forwards requests to the backend during development, and Vercel forwards them to Render in production.

**Rejected:** Calling the Render backend directly from the browser.

**Why:** It keeps communication on the same origin and makes cookie-based login easier without CORS issues.

### Decision 2 — JWT in httpOnly Cookies

**Chose:** Store the JWT (containing the user ID) in an `httpOnly` cookie with a 7-day expiry.

**Rejected:** Storing the token in `localStorage` or using server-side sessions.

**Why:** JavaScript cannot directly read an `httpOnly` cookie, making it safer than localStorage.

**Trade-off:** A stolen token remains valid until it expires. Token revocation can be added later.

### Decision 3 — Only Members Can Register

**Chose:** Public registration always creates a member account. Manager accounts are created using a seed script.

**Rejected:** Allowing users to select their role during registration.

**Why:** Users should not be able to create manager accounts themselves. The server controls user roles for security.

### Decision 4 — Archive Using a Flag

**Chose:** Use an `archived` field in the project. Archived projects are hidden from normal lists and can be viewed using `?archived=true`.

**Rejected:** Moving archived projects to separate collections or using a separate deletion system.

**Why:** It is simple to manage. Restoring a project only requires changing the flag, and its tasks remain connected.

If a member tries to access a project they are not part of, the server returns a 404 error instead of 403.

**Why:** This prevents members from checking whether other clients' projects exist.

### Decision 5 — One Collection for Activities and Comments

**Chose:** Store all timeline events, including comments, in one `activities` collection. Records cannot be edited or deleted through the application.

**Rejected:** Creating a separate comments collection or storing all activities inside each task.

**Why:** Comments are also part of the timeline, so keeping everything in one collection makes it easier to display in order.

**Limitation:** Direct database access can still change records. Database-level restrictions can improve this later.

### Decision 6 — Store Timeline Values as Text

**Chose:** Store old and new values as readable text when a change happens, such as dates, priority values, and task titles.

**Rejected:** Storing only IDs and finding their values later.

**Why:** This keeps the history accurate even if a task is renamed or deleted later. It also makes the timeline easier to read.

### Decision 7 — Keep Task Status Rules in One Place

**Chose:** Use `services/taskStatus.js` to define allowed status changes. Both single-task and bulk updates use the same rules. The API also sends allowed moves to the frontend.

**Rejected:** Keeping status checks in different controllers or using a separate state-machine library.

**Why:** All status rules stay in one place, making them easier to understand and maintain.

**Additional decisions:**
- Reopening a task moves it to In Progress instead of Backlog.
- Backward status changes, such as In Review to In Progress, are not allowed.
- Done is not shown as an option if a blocking task is unfinished.

### Decision 8 — Simple Text Search Using Regex

**Chose:** Use a case-insensitive regex to search task titles and descriptions. Special characters are escaped, so searches work with exact text. Results are filtered, sorted and paginated.

**Rejected:** Using MongoDB text search or Atlas Search.

**Why:** Regex can find partial words. For example, searching `home` can find `homepage`. It is simple and works well for this project's size.

**Additional decision:** Use `_id` as a tie-breaker when sorting tasks. This keeps pagination consistent and prevents tasks from moving between pages.

### Decision 9 — Bulk Actions Process Tasks One by One

**Chose:** Process selected tasks one at a time using the same functions as normal task updates. The response shows which tasks succeeded and which failed.

**Rejected:** Using one database update for all tasks, running them in parallel, or cancelling the entire batch if one task fails.

**Why:**
- Each task gets its own success or failure result.
- Normal validation and status rules are followed.
- Processing one by one avoids issues with dependent tasks.
- Adding or removing an assignee is safer than replacing the complete assignee list.

**Additional decision:** Bulk actions are limited to 100 tasks to keep processing manageable.