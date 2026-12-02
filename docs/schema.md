# Database Schema

## 1. Database Overview

The project uses **MongoDB Atlas** with **Mongoose**.

There are 4 main collections:

| Collection | Stores |
|---|---|
| users | User details, email, password hash and role |
| projects | Project name, owner and members |
| tasks | Task details, status, priority and assignees |
| activities | Task history, changes and comments |

Every document has an `_id`. All collections except activities also have `createdAt` and `updatedAt`, which Mongoose manages automatically.

## 2. Important Fields in Each Collection

### Users
- `name`: User's name.
- `email`: Unique email, stored in lowercase.
- `passwordHash`: Password stored as a bcrypt hash.
- `role`: Manager or member (default: member).

### Projects
- `key`: Unique project identifier, like WEB.
- `name`: Project name.
- `description`: Optional project details.
- `owner`: User who owns the project.
- `members`: Users who can access the project.
- `archived`: Whether the project is archived.

### Tasks
- `project`: Project to which the task belongs.
- `title`, `description`: Task details.
- `priority`: Low, medium, high or urgent.
- `priorityRank`: Numeric priority value used for sorting.
- `status`: Backlog, In Progress, In Review, Blocked or Done.
- `blockedBy`: Other tasks that must be completed first.
- `blockedFrom`: Previous status to restore after unblocking.
- `assignees`: Users assigned to the task.
- `createdBy`: User who created it.
- `dueDate`: Task deadline.
- `completedAt`: Time when the task was completed.
- `alertDismissedBy`: Users who dismissed its overdue alert.

### Activities
This collection stores the task timeline.

- `task`: Related task.
- `project`: Related project.
- `actor`: User who performed the action.
- `type`: Created, field change, assigned, unassigned or comment.
- `field`: Field that was changed.
- `from` and `to`: Previous and new values.
- `user`: User who was assigned or unassigned.
- `text`: Comment content.
- `createdAt`: Time of the activity.

**Important:** Activities are append-only, meaning existing history records cannot be updated or deleted.

## 3. Relationships Between Collections

| Relationship | Type |
|---|---|
| Project → Tasks | One-to-many |
| Task → Activities | One-to-many |
| User → Owned Projects | One-to-many |
| Users ↔ Projects | Many-to-many |
| Users ↔ Tasks | Many-to-many |
| Tasks ↔ Tasks (blockers) | Many-to-many |

Relationships are stored using MongoDB ObjectIds.

For example:
- A task stores its project ID.
- A project stores its member IDs.
- A task stores its assignee IDs.

**Why arrays instead of separate join collections?**

The number of project members and task assignees is small. Storing their IDs in arrays makes queries simpler.

For example, finding tasks assigned to a user is one query:

```js
{ assignees: userId }
```

MongoDB can also create indexes on array fields.

## 4. Where Validations Happen

I handle validations at three levels.

### 1. Database level
- Unique email for users.
- Unique project key.

These unique indexes prevent duplicate records, even if two requests happen simultaneously.

Duplicate errors are returned as HTTP 409.

### 2. Mongoose schema level
- Required fields.
- Allowed values for roles, task status and priority.
- Project key format.

### 3. Application level (Services)
- Only valid task status transitions are allowed.
- A task cannot be marked Done while its blockers are unfinished.
- Blockers must belong to the same project.
- Only project members can be assigned to tasks.
- Removing a project member also removes their task assignments.
- Managers can see all projects; members can see their own projects.
- Activity history cannot be edited or deleted.
- Only assignees can dismiss overdue alerts.

**Why application-level validation?**

MongoDB does not provide foreign keys like SQL databases. Therefore, rules that depend on another document must be checked in application code.

I keep these rules inside the services folder so normal and bulk operations follow the same validations.

## 5. Why I Stored Some Data Twice (Denormalization)

Denormalization means storing some information separately to make queries faster or preserve historical data.

| Field | Why I stored it |
|---|---|
| `priorityRank` | Makes priority sorting easier using numbers instead of alphabetical text. |
| `activity.project` | Allows project-based activity queries without looking up the task. |
| Activity `from` and `to` | Preserves old values even if related data changes later. |
| `completedAt` | Makes weekly completed-task dashboard queries faster. |

## 6. What I Would Improve at 100x Scale

The current demo has around 30 tasks and 140 activity records. If the data grows significantly, these are the areas I would improve.

| Problem | Possible improvement |
|---|---|
| Search becomes slow with regex | Use MongoDB Atlas Search. |
| Deep pagination becomes slow | Use cursor-based (keyset) pagination. |
| Dashboard queries become expensive | Add indexes and cache summary data. |
| Managers have many projects | Optimize project filtering. |
| Overdue alert queries become expensive | Optimize the alert query and indexing. |

**What should remain fast?**

- Loading one task's timeline.
- Finding tasks assigned to a user.
- Checking project membership.

These operations already use indexes.

