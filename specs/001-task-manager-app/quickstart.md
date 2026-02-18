# Quickstart: Task Manager Application

**Feature Branch**: `001-task-manager-app`
**Date**: 2026-02-18

## Integration Scenarios

### Scenario 1: User Creates a Task (Native - P1)

**Flow**: User opens app → taps "+" or uses Quick Add → enters task details → task saved locally → syncs to CloudKit

```
1. User triggers task creation (Quick Add shortcut or "+" button)
2. QuickAddViewModel parses input:
   - Title extracted (everything before special tokens)
   - "!1" → priority = 1
   - "@shopping" → label lookup by name
   - "#personal" → project lookup by name
   - "tomorrow" → natural language date parsing → dueDate
3. Core Data creates Task entity in context
4. Task assigned to resolved project (or Inbox if none specified)
5. context.save() → triggers NSPersistentCloudKitContainer sync
6. UI updates via @FetchRequest / NSFetchedResultsController
7. CloudKit sync propagates to other devices (background)
```

### Scenario 2: User Shares a Project (Native - P2)

**Flow**: User selects project → taps "Share" → invites collaborator by email → CKShare created → invitee accepts

```
1. User taps Share on a personal project
2. App creates a custom CKRecordZone: "SharedProject-{projectID}"
3. App moves project + sections + tasks into the new zone
4. App creates CKShare on the zone root record
5. App adds participant via CKUserIdentity.LookupInfo(emailAddress:)
6. Participant role set: .readWrite (editor) or .readOnly (viewer)
7. UICloudSharingController (iOS) / NSSharingServicePicker (macOS) presents share UI
8. Invitee receives share URL (email/iMessage)
9. Invitee opens URL → system handles CKAcceptSharesOperation
10. App calls container.acceptShareInvitations(from:into:completion:)
11. Shared zone appears in invitee's shared database store
12. Project.isShared = true, ProjectMembership records created
```

### Scenario 3: User Signs In on Web (Web - P1)

**Flow (Apple user)**: User clicks "Sign in with Apple" → Apple OAuth → CloudKit JS authenticated → data loads from private DB

```
1. User clicks "Sign in with Apple" on web app
2. Auth.js Apple provider initiates OAuth flow
3. Apple returns id_token (JWT) with user identity
4. Auth.js creates session, sets authMethod = "apple"
5. Client initializes CloudKit JS with container identifier
6. CloudKit JS setUpAuth() → iCloud authentication
7. CloudKit JS queries private database for tasks, projects, labels
8. Data cached in IndexedDB for offline access
9. UI renders from local cache, background sync continues
```

**Flow (Email user)**: User signs up with email/password → JWT issued → API routes proxy to CloudKit S2S

```
1. User enters email/password on sign-up page
2. Auth.js Credentials provider hashes password, stores in server DB
3. JWT issued with authMethod = "email"
4. Client requests data via Next.js API routes: GET /api/tasks
5. API route verifies JWT, extracts userID
6. API route signs CloudKit S2S request (ECDSA)
7. CloudKit S2S queries public database, filters by ownerID = userID
8. Results returned to client, cached in IndexedDB
9. UI renders from local cache
```

### Scenario 4: Real-Time Collaboration Update (Native - P2)

**Flow**: Collaborator completes a task → CloudKit subscription fires → other members' apps fetch changes → UI updates

```
1. Collaborator A marks task complete in shared project
2. Core Data context.save() → NSPersistentCloudKitContainer syncs to CloudKit
3. CloudKit detects change in shared zone
4. CKRecordZoneSubscription fires for all zone participants
5. APNs silent push sent to Collaborator B's devices
6. App receives push in application(_:didReceiveRemoteNotification:)
7. App triggers CKFetchRecordZoneChangesOperation for the changed zone
8. Core Data store merges incoming changes
9. @FetchRequest / NSFetchedResultsController fires UI update
10. Activity entry created: "Collaborator A completed 'Buy groceries'"
11. If Collaborator B has push notifications enabled:
    - UNUserNotificationCenter posts visible notification
```

### Scenario 5: Offline Edit and Sync (Native - P1)

**Flow**: User edits task while offline → changes stored locally → connectivity restored → CloudKit sync

```
1. User edits task title while offline (airplane mode)
2. Core Data saves change to local persistent store
3. NSPersistentCloudKitContainer queues the change
4. UI updates immediately from local store
5. Network connectivity restored
6. NSPersistentCloudKitContainer detects connectivity
7. Queued changes pushed to CloudKit
8. If conflict detected (server record changed):
   - Field-level merge: different fields → both preserved
   - Same field → last-write-wins based on modifiedAt
   - Conflict logged in TaskHistory
9. CloudKit returns updated server record
10. Local store updated with merged result
```

### Scenario 6: Web Push Notification (Web - P3)

**Flow**: Shared project change → server relay → Web Push → browser notification

```
1. Native user completes task in shared project
2. Change syncs to CloudKit
3. Server relay has CKDatabaseSubscription on shared zones
4. CloudKit sends notification to server relay
5. Server relay determines affected web users
6. Server relay sends Web Push via VAPID-signed request
7. Service worker receives push event
8. Service worker displays browser notification:
   "Alice completed 'Review design mockups' in Marketing Project"
9. User clicks notification → web app navigates to task
```

### Scenario 7: Board View Drag and Drop (All Platforms - P3)

**Flow**: User drags task card from one Kanban column to another → task moves between sections

```
1. User drags task card in Board view
2. DnD framework provides source (current section) and destination (target section)
3. ViewModel updates:
   - task.section = targetSection
   - task.sortOrder = calculated position between neighbors
   - task.modifiedAt = now
4. Core Data context.save()
5. UI animates card to new position
6. CloudKit sync propagates section change
7. Activity entry: "User moved 'Task X' from 'To Do' to 'In Progress'"
```

## Development Sequence

1. **Phase 1 - Foundation** (P1 stories): Core Data model, CloudKit container setup, basic task CRUD, Inbox, project management, Quick Add parser
2. **Phase 2 - Scheduling & Views** (P2 stories): Due dates, recurring tasks, labels, priorities, Today/Scheduled/Board views, sub-tasks, collaboration (CKShare)
3. **Phase 3 - Polish & Extras** (P3 stories): Reminders, drag-and-drop, attachments, settings, backups, multi-select, calendar integration, activity feed, comments
4. **Phase 4 - Web Companion**: Next.js app, CloudKit JS integration, Auth.js setup, API routes for email users, PWA/offline, Web Push relay
