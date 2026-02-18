# Data Model: Task Manager Application

**Feature Branch**: `001-task-manager-app`
**Date**: 2026-02-18

## Overview

The data model is implemented as a Core Data model (`.xcdatamodeld`) that syncs to CloudKit via `NSPersistentCloudKitContainer`. Personal data lives in the CloudKit private database; shared project data lives in CloudKit shared zones via CKShare.

## Entity Relationship Diagram

```
User (CloudKit identity)
 ├── owns ──→ Project* (personal, private DB)
 ├── member of ──→ ProjectMembership* ──→ Project (shared DB)
 ├── owns ──→ Label* (personal or public)
 └── has ──→ UserSettings (1:1)

Project
 ├── contains ──→ Section*
 ├── contains ──→ Task* (directly, no section)
 ├── parent ──→ Project? (sub-project)
 └── has ──→ ProjectMembership* (if shared)

Section
 └── contains ──→ Task*

Task
 ├── has ──→ SubTask* (1 level only, child tasks)
 ├── has ──→ Reminder*
 ├── has ──→ Attachment*
 ├── has ──→ Comment* (shared projects)
 ├── tagged with ──→ Label* (many-to-many via TaskLabel)
 ├── assigned to ──→ User* (shared projects)
 └── has ──→ TaskHistory*

Label ←──→ Task (many-to-many via TaskLabel)
```

## Entities

### Task

The core work item.

| Attribute | Type | Required | Notes |
| --------- | ---- | -------- | ----- |
| id | UUID | Yes | Primary identifier |
| title | String | Yes | Task title (min 1 character) |
| taskDescription | String | No | Markdown-formatted description |
| itemType | Int16 | Yes | 0 = Task (completable), 1 = Note (reference) |
| isCompleted | Bool | Yes | Default: false |
| completedAt | Date | No | Timestamp when completed |
| priority | Int16 | Yes | 1 (high) to 4 (none). Default: 4 |
| dueDate | Date | No | Due date (date only or date+time) |
| hasTime | Bool | Yes | Whether dueDate includes a time component. Default: false |
| deadline | Date | No | Separate deadline, distinct from dueDate |
| recurrenceRule | String | No | JSON-encoded recurrence pattern (see below) |
| recurrenceEndType | Int16 | No | 0 = never, 1 = on date, 2 = after count |
| recurrenceEndValue | String | No | End date (ISO 8601) or occurrence count |
| isPinned | Bool | Yes | Default: false |
| sortOrder | Double | Yes | For manual ordering. Default: 0.0 |
| createdAt | Date | Yes | Auto-set on creation |
| modifiedAt | Date | Yes | Auto-updated on modification |
| creatorID | String | No | CloudKit user record ID of creator |

**Relationships**:
| Relationship | Destination | Type | Delete Rule | Notes |
| ------------ | ----------- | ---- | ----------- | ----- |
| project | Project | To-one | Nullify | Required (defaults to Inbox) |
| section | Section | To-one | Nullify | Optional grouping within project |
| parentTask | Task | To-one | Nullify | If this is a sub-task |
| subTasks | Task | To-many | Cascade | Child tasks (1 level only) |
| labels | TaskLabel | To-many | Cascade | Many-to-many join |
| reminders | Reminder | To-many | Cascade | |
| attachments | Attachment | To-many | Cascade | |
| comments | Comment | To-many | Cascade | |
| history | TaskHistory | To-many | Cascade | Change log entries |

**Recurrence Rule JSON Format**:
```json
{
  "frequency": "daily|weekly|monthly|yearly",
  "interval": 1,
  "daysOfWeek": [1, 3, 5],
  "dayOfMonth": 15
}
```

### Project

Container for organizing tasks.

| Attribute | Type | Required | Notes |
| --------- | ---- | -------- | ----- |
| id | UUID | Yes | Primary identifier |
| name | String | Yes | Project name |
| colorHex | String | Yes | Hex color code (e.g., "#FF5733") |
| icon | String | Yes | Emoji or SF Symbol name |
| iconType | Int16 | Yes | 0 = progress indicator, 1 = emoji |
| viewMode | Int16 | Yes | 0 = list, 1 = board. Default: 0 |
| isArchived | Bool | Yes | Default: false |
| isInbox | Bool | Yes | True for the default Inbox project |
| isShared | Bool | Yes | Default: false |
| sortOrder | Double | Yes | For sidebar ordering |
| createdAt | Date | Yes | |
| modifiedAt | Date | Yes | |

**Relationships**:
| Relationship | Destination | Type | Delete Rule | Notes |
| ------------ | ----------- | ---- | ----------- | ----- |
| tasks | Task | To-many | Cascade | All tasks in this project |
| sections | Section | To-many | Cascade | |
| parentProject | Project | To-one | Nullify | For sub-projects |
| childProjects | Project | To-many | Cascade | Nested sub-projects |
| memberships | ProjectMembership | To-many | Cascade | For shared projects |

### Section

Grouping within a project. Becomes a Kanban column in Board view.

| Attribute | Type | Required | Notes |
| --------- | ---- | -------- | ----- |
| id | UUID | Yes | Primary identifier |
| name | String | Yes | Section name |
| sortOrder | Double | Yes | For ordering within project |
| createdAt | Date | Yes | |

**Relationships**:
| Relationship | Destination | Type | Delete Rule | Notes |
| ------------ | ----------- | ---- | ----------- | ----- |
| project | Project | To-one | Nullify | Parent project (required) |
| tasks | Task | To-many | Nullify | Tasks nullify section ref on delete |

### Label

Tag for categorizing tasks across projects.

| Attribute | Type | Required | Notes |
| --------- | ---- | -------- | ----- |
| id | UUID | Yes | Primary identifier |
| name | String | Yes | Label name |
| colorHex | String | Yes | Hex color code |
| isPublic | Bool | Yes | Default: false. Public = visible in shared projects |
| sortOrder | Double | Yes | For ordering |
| ownerID | String | Yes | CloudKit user record ID of label creator |
| createdAt | Date | Yes | |

**Relationships**:
| Relationship | Destination | Type | Delete Rule | Notes |
| ------------ | ----------- | ---- | ----------- | ----- |
| taskLabels | TaskLabel | To-many | Cascade | Many-to-many join |

### TaskLabel

Join entity for many-to-many Task ↔ Label relationship.

| Attribute | Type | Required | Notes |
| --------- | ---- | -------- | ----- |
| id | UUID | Yes | Primary identifier |

**Relationships**:
| Relationship | Destination | Type | Delete Rule | Notes |
| ------------ | ----------- | ---- | ----------- | ----- |
| task | Task | To-one | Nullify | |
| label | Label | To-one | Nullify | |

### Reminder

Notification trigger for a task.

| Attribute | Type | Required | Notes |
| --------- | ---- | -------- | ----- |
| id | UUID | Yes | Primary identifier |
| reminderType | Int16 | Yes | 0 = absolute, 1 = relative |
| absoluteTime | Date | No | For absolute reminders |
| relativeOffset | Int64 | No | Seconds before due date (negative = before) |
| isFired | Bool | Yes | Whether this reminder has been delivered |

**Relationships**:
| Relationship | Destination | Type | Delete Rule | Notes |
| ------------ | ----------- | ---- | ----------- | ----- |
| task | Task | To-one | Nullify | Parent task |

### Attachment

File or link associated with a task.

| Attribute | Type | Required | Notes |
| --------- | ---- | -------- | ----- |
| id | UUID | Yes | Primary identifier |
| name | String | Yes | Display name |
| attachmentType | Int16 | Yes | 0 = file, 1 = link |
| url | String | No | URL for links |
| fileData | Binary (External) | No | File data stored as CKAsset in CloudKit |
| createdAt | Date | Yes | |

**Relationships**:
| Relationship | Destination | Type | Delete Rule | Notes |
| ------------ | ----------- | ---- | ----------- | ----- |
| task | Task | To-one | Nullify | Parent task |

### Comment

Text note on a task in a shared project.

| Attribute | Type | Required | Notes |
| --------- | ---- | -------- | ----- |
| id | UUID | Yes | Primary identifier |
| content | String | Yes | Comment text |
| authorID | String | Yes | CloudKit user record ID |
| authorName | String | Yes | Display name at time of posting |
| createdAt | Date | Yes | |

**Relationships**:
| Relationship | Destination | Type | Delete Rule | Notes |
| ------------ | ----------- | ---- | ----------- | ----- |
| task | Task | To-one | Nullify | Parent task |

### TaskHistory

Change log entry for a task.

| Attribute | Type | Required | Notes |
| --------- | ---- | -------- | ----- |
| id | UUID | Yes | Primary identifier |
| fieldChanged | String | Yes | Which field changed (title, priority, dueDate, etc.) |
| oldValue | String | No | Previous value (string representation) |
| newValue | String | No | New value (string representation) |
| changedByID | String | Yes | CloudKit user record ID |
| changedByName | String | Yes | Display name at time of change |
| createdAt | Date | Yes | |

**Relationships**:
| Relationship | Destination | Type | Delete Rule | Notes |
| ------------ | ----------- | ---- | ----------- | ----- |
| task | Task | To-one | Nullify | Parent task |

### ProjectMembership

Relationship between a user and a shared project.

| Attribute | Type | Required | Notes |
| --------- | ---- | -------- | ----- |
| id | UUID | Yes | Primary identifier |
| userID | String | Yes | CloudKit user record ID |
| userEmail | String | Yes | Email used for invitation |
| displayName | String | No | User's display name |
| role | Int16 | Yes | 0 = owner, 1 = editor, 2 = viewer |
| invitationStatus | Int16 | Yes | 0 = pending, 1 = accepted, 2 = declined |
| joinedAt | Date | No | When the user accepted the invitation |

**Relationships**:
| Relationship | Destination | Type | Delete Rule | Notes |
| ------------ | ----------- | ---- | ----------- | ----- |
| project | Project | To-one | Nullify | The shared project |

### Activity

Log entry for changes in a shared project.

| Attribute | Type | Required | Notes |
| --------- | ---- | -------- | ----- |
| id | UUID | Yes | Primary identifier |
| actionType | String | Yes | "created", "completed", "assigned", "commented", "moved", "deleted" |
| actorID | String | Yes | CloudKit user record ID |
| actorName | String | Yes | Display name at time of action |
| targetType | String | Yes | "task", "section", "project" |
| targetID | String | Yes | UUID of the affected entity |
| targetTitle | String | No | Title/name of the affected entity (for display) |
| details | String | No | Additional context (e.g., "moved from Section A to Section B") |
| createdAt | Date | Yes | |

**Relationships**:
| Relationship | Destination | Type | Delete Rule | Notes |
| ------------ | ----------- | ---- | ----------- | ----- |
| project | Project | To-one | Nullify | The shared project this activity belongs to |

### UserSettings

Per-user preferences (synced via CloudKit private database).

| Attribute | Type | Required | Notes |
| --------- | ---- | -------- | ----- |
| id | UUID | Yes | Primary identifier |
| theme | Int16 | Yes | 0 = light, 1 = dark, 2 = dark blue, 3 = system. Default: 3 |
| fontScale | Double | Yes | Default: 1.0 |
| isSlimMode | Bool | Yes | Default: false |
| homeView | String | Yes | Default: "inbox" |
| clockFormat | Int16 | Yes | 0 = 12h, 1 = 24h. Default: system |
| startOfWeek | Int16 | Yes | 0 = Sunday through 6 = Saturday. Default: system |
| defaultPriority | Int16 | Yes | Default: 4 (none) |
| completionDelay | Bool | Yes | Default: true (2.5s delay) |
| completionSound | Bool | Yes | Default: true |
| underlineCompleted | Bool | Yes | Default: true |
| showDescriptionPreview | Bool | Yes | Default: false |
| smartDateParsing | Bool | Yes | Default: true |
| markdownEnabled | Bool | Yes | Default: true |
| spellCheckEnabled | Bool | Yes | Default: true |
| sidebarViews | String | Yes | JSON array of visible view IDs in order |
| quickAddRememberProject | Bool | Yes | Default: false |
| quickAddKeepAdding | Bool | Yes | Default: false |
| quickAddKeepProperties | Bool | Yes | Default: false |
| newTaskPosition | Int16 | Yes | 0 = top, 1 = bottom. Default: 1 |

### Notification

In-app notification for a user.

| Attribute | Type | Required | Notes |
| --------- | ---- | -------- | ----- |
| id | UUID | Yes | Primary identifier |
| notificationType | String | Yes | "invitation", "assignment", "completion", "comment", "reminder" |
| isRead | Bool | Yes | Default: false |
| actorID | String | No | Who triggered this notification |
| actorName | String | No | Display name |
| targetType | String | Yes | "task", "project", "comment" |
| targetID | String | Yes | UUID of the related entity |
| message | String | Yes | Human-readable notification text |
| createdAt | Date | Yes | |

## CloudKit Zone Strategy

| Data Category | Database | Zone | Notes |
| ------------- | -------- | ---- | ----- |
| Personal tasks, projects, labels, settings | Private | `PersonalData` (custom zone) | User's iCloud quota |
| Shared project + its tasks, sections | Private (owner) / Shared (participants) | `SharedProject-{projectID}` (custom zone per project) | CKShare on zone |
| Public labels | Private | `PersonalData` | Marked `isPublic`, app-level logic shares visibility |
| Activity feed entries | Private (owner) / Shared (participants) | Same zone as shared project | |
| Notifications | Private | `PersonalData` | In-app notifications |

## Core Data Constraints

Due to CloudKit sync requirements:
- All attributes must be **optional** at the Core Data level (CloudKit limitation). Use application-level validation for required fields.
- No **unique constraints** in CloudKit-synced stores. Uniqueness enforced at the application level using UUIDs.
- No **ordered relationships**. Use `sortOrder: Double` attribute for manual ordering.
- Relationships must be **optional** (CloudKit limitation). The inverse relationship pattern is maintained but not enforced at the store level.
- Use `CKReference` with `.deleteSelf` action for cascading deletes (project → tasks → sub-tasks).
