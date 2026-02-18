# CloudKit Schema: Task Manager Application

**Feature Branch**: `001-task-manager-app`
**Date**: 2026-02-18
**Container**: `iCloud.com.taskmanager` (placeholder — set actual container ID in Xcode)

## Record Types

These map 1:1 to Core Data entities via `NSPersistentCloudKitContainer`. Core Data manages the schema automatically, but this documents the expected CloudKit record structure.

### CD_TMTask

| Field | Type | Notes |
| ----- | ---- | ----- |
| CD_title | String | Task title |
| CD_taskDescription | String | Markdown description |
| CD_itemType | Int64 | 0 = task, 1 = note |
| CD_isCompleted | Int64 | 0/1 |
| CD_completedAt | Date/Time | |
| CD_priority | Int64 | 1-4 |
| CD_dueDate | Date/Time | |
| CD_hasTime | Int64 | 0/1 |
| CD_deadline | Date/Time | |
| CD_recurrenceRule | String | JSON |
| CD_recurrenceEndType | Int64 | 0/1/2 |
| CD_recurrenceEndValue | String | |
| CD_isPinned | Int64 | 0/1 |
| CD_sortOrder | Double | |
| CD_createdAt | Date/Time | |
| CD_modifiedAt | Date/Time | |
| CD_creatorID | String | |
| CD_project | Reference | → CD_TMProject |
| CD_section | Reference | → CD_TMSection |
| CD_parentTask | Reference | → CD_TMTask (self-reference for sub-tasks) |

### CD_TMProject

| Field | Type | Notes |
| ----- | ---- | ----- |
| CD_name | String | |
| CD_colorHex | String | |
| CD_icon | String | |
| CD_iconType | Int64 | 0/1 |
| CD_viewMode | Int64 | 0/1 |
| CD_isArchived | Int64 | 0/1 |
| CD_isInbox | Int64 | 0/1 |
| CD_isShared | Int64 | 0/1 |
| CD_sortOrder | Double | |
| CD_createdAt | Date/Time | |
| CD_modifiedAt | Date/Time | |
| CD_parentProject | Reference | → CD_TMProject (self-reference for sub-projects) |

### CD_TMSection

| Field | Type | Notes |
| ----- | ---- | ----- |
| CD_name | String | |
| CD_sortOrder | Double | |
| CD_createdAt | Date/Time | |
| CD_project | Reference | → CD_TMProject |

### CD_TMLabel

| Field | Type | Notes |
| ----- | ---- | ----- |
| CD_name | String | |
| CD_colorHex | String | |
| CD_isPublic | Int64 | 0/1 |
| CD_sortOrder | Double | |
| CD_ownerID | String | |
| CD_createdAt | Date/Time | |

### CD_TMTaskLabel

| Field | Type | Notes |
| ----- | ---- | ----- |
| CD_task | Reference | → CD_TMTask |
| CD_label | Reference | → CD_TMLabel |

### CD_TMReminder

| Field | Type | Notes |
| ----- | ---- | ----- |
| CD_reminderType | Int64 | 0 = absolute, 1 = relative |
| CD_absoluteTime | Date/Time | |
| CD_relativeOffset | Int64 | Seconds |
| CD_isFired | Int64 | 0/1 |
| CD_task | Reference | → CD_TMTask |

### CD_TMAttachment

| Field | Type | Notes |
| ----- | ---- | ----- |
| CD_name | String | |
| CD_attachmentType | Int64 | 0 = file, 1 = link |
| CD_url | String | |
| CD_fileData | Asset | CKAsset for file storage |
| CD_createdAt | Date/Time | |
| CD_task | Reference | → CD_TMTask |

### CD_TMComment

| Field | Type | Notes |
| ----- | ---- | ----- |
| CD_content | String | |
| CD_authorID | String | |
| CD_authorName | String | |
| CD_createdAt | Date/Time | |
| CD_task | Reference | → CD_TMTask |

### CD_TMTaskHistory

| Field | Type | Notes |
| ----- | ---- | ----- |
| CD_fieldChanged | String | |
| CD_oldValue | String | |
| CD_newValue | String | |
| CD_changedByID | String | |
| CD_changedByName | String | |
| CD_createdAt | Date/Time | |
| CD_task | Reference | → CD_TMTask |

### CD_TMProjectMembership

| Field | Type | Notes |
| ----- | ---- | ----- |
| CD_userID | String | |
| CD_userEmail | String | |
| CD_displayName | String | |
| CD_role | Int64 | 0 = owner, 1 = editor, 2 = viewer |
| CD_invitationStatus | Int64 | 0 = pending, 1 = accepted, 2 = declined |
| CD_joinedAt | Date/Time | |
| CD_project | Reference | → CD_TMProject |

### CD_TMActivity

| Field | Type | Notes |
| ----- | ---- | ----- |
| CD_actionType | String | |
| CD_actorID | String | |
| CD_actorName | String | |
| CD_targetType | String | |
| CD_targetID | String | |
| CD_targetTitle | String | |
| CD_details | String | |
| CD_createdAt | Date/Time | |
| CD_project | Reference | → CD_TMProject |

### CD_TMUserSettings

| Field | Type | Notes |
| ----- | ---- | ----- |
| CD_theme | Int64 | 0-3 |
| CD_fontScale | Double | |
| CD_isSlimMode | Int64 | 0/1 |
| CD_homeView | String | |
| CD_clockFormat | Int64 | 0/1 |
| CD_startOfWeek | Int64 | 0-6 |
| CD_defaultPriority | Int64 | 1-4 |
| CD_completionDelay | Int64 | 0/1 |
| CD_completionSound | Int64 | 0/1 |
| CD_underlineCompleted | Int64 | 0/1 |
| CD_showDescriptionPreview | Int64 | 0/1 |
| CD_smartDateParsing | Int64 | 0/1 |
| CD_markdownEnabled | Int64 | 0/1 |
| CD_spellCheckEnabled | Int64 | 0/1 |
| CD_sidebarViews | String | JSON array |
| CD_quickAddRememberProject | Int64 | 0/1 |
| CD_quickAddKeepAdding | Int64 | 0/1 |
| CD_quickAddKeepProperties | Int64 | 0/1 |
| CD_newTaskPosition | Int64 | 0/1 |

### CD_TMNotification

| Field | Type | Notes |
| ----- | ---- | ----- |
| CD_notificationType | String | |
| CD_isRead | Int64 | 0/1 |
| CD_actorID | String | |
| CD_actorName | String | |
| CD_targetType | String | |
| CD_targetID | String | |
| CD_message | String | |
| CD_createdAt | Date/Time | |

## Zone Configuration

| Zone | Database | Purpose |
| ---- | -------- | ------- |
| `com.apple.coredata.cloudkit.zone` | Private | Default Core Data CloudKit zone for personal data |
| `SharedProject-{UUID}` | Private (owner) / Shared (participants) | One zone per shared project, managed via CKShare |

## Subscription Configuration

| Subscription | Type | Database | Purpose |
| ------------ | ---- | -------- | ------- |
| `private-db-changes` | CKDatabaseSubscription | Private | Detect any change to personal data |
| `shared-db-changes` | CKDatabaseSubscription | Shared | Detect changes in shared projects |
| `zone-{projectID}` | CKRecordZoneSubscription | Private/Shared | Per-project change tracking |

## Web API Routes (Next.js)

For email/password web users who access CloudKit via server-to-server API:

| Method | Route | Purpose | Auth |
| ------ | ----- | ------- | ---- |
| POST | `/api/auth/register` | Create email/password account | Public |
| POST | `/api/auth/[...nextauth]` | Sign in (Apple OAuth or credentials) | Public |
| GET | `/api/tasks` | List tasks (with filters) | JWT |
| POST | `/api/tasks` | Create task | JWT |
| PATCH | `/api/tasks/[id]` | Update task | JWT |
| DELETE | `/api/tasks/[id]` | Delete task | JWT |
| GET | `/api/projects` | List projects | JWT |
| POST | `/api/projects` | Create project | JWT |
| PATCH | `/api/projects/[id]` | Update project | JWT |
| DELETE | `/api/projects/[id]` | Delete project | JWT |
| GET | `/api/projects/[id]/tasks` | List tasks in project | JWT |
| GET | `/api/projects/[id]/activity` | Activity feed for project | JWT |
| POST | `/api/projects/[id]/share` | Share project (create invitation) | JWT |
| GET | `/api/labels` | List labels | JWT |
| POST | `/api/labels` | Create label | JWT |
| GET | `/api/search` | Universal search | JWT |
| GET | `/api/notifications` | List in-app notifications | JWT |
| PATCH | `/api/notifications/[id]` | Mark notification read | JWT |
| POST | `/api/push/subscribe` | Register for web push | JWT |

All API routes that interact with CloudKit use the server-to-server API with ECDSA-signed requests against the **public database**, filtering records by the authenticated user's ID.
