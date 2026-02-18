# Tasks: Task Manager Application

**Input**: Design documents from `/specs/001-task-manager-app/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/cloudkit-schema.md, quickstart.md

**Tests**: Not explicitly requested in the feature specification. Test tasks are omitted. Add test phases if TDD is desired.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story. Native (apple/) tasks come first within each story, followed by web (web/) tasks.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Native Apple app**: `apple/Shared/`, `apple/macOS/`, `apple/iOS/`
- **Web companion**: `web/src/`
- **Server utilities**: `server/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize project structure, Xcode workspace, Next.js app, and shared tooling

- [ ] T001 Create top-level directory structure: `apple/`, `web/`, `server/`, and subdirectories per plan.md project structure
- [ ] T002 Initialize Xcode project with macOS + iOS multiplatform targets in `apple/TaskManager.xcodeproj`
- [ ] T003 [P] Create Core Data model file `apple/Shared/Models/TaskManager.xcdatamodeld` with all entities from data-model.md (Task, Project, Section, Label, TaskLabel, Reminder, Attachment, Comment, TaskHistory, ProjectMembership, Activity, UserSettings, Notification)
- [ ] T004 [P] Initialize Next.js project with TypeScript in `web/` — install dependencies: next, react, react-dom, @types/react, typescript, tailwindcss, @auth/core, zustand, idb, react-markdown, @dnd-kit/core, @dnd-kit/sortable, @serwist/next
- [ ] T005 [P] Initialize server utilities project in `server/` with TypeScript and package.json
- [ ] T006 [P] Create shared constants and type definitions in `apple/Shared/Utilities/Constants.swift` (priority levels, item types, view modes, recurrence frequencies, roles)
- [ ] T007 [P] Create TypeScript type definitions in `web/src/types/models.ts` mirroring Core Data entities (Task, Project, Section, Label, etc.)
- [ ] T008 [P] Configure Tailwind CSS and install shadcn/ui in `web/` — set up `web/src/components/ui/` base components

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [ ] T009 Configure `NSPersistentCloudKitContainer` in `apple/Shared/Services/PersistenceController.swift` with private and shared store descriptions, CloudKit container identifier, and automatic migration
- [ ] T010 [P] Create Core Data entity extensions with computed properties, validation, and convenience initializers in `apple/Shared/Models/` — one file per entity: `TMTask+Extensions.swift`, `TMProject+Extensions.swift`, `TMSection+Extensions.swift`, `TMLabel+Extensions.swift`, `TMTaskLabel+Extensions.swift`
- [ ] T011 [P] Create Core Data entity extensions for remaining entities in `apple/Shared/Models/`: `TMReminder+Extensions.swift`, `TMAttachment+Extensions.swift`, `TMComment+Extensions.swift`, `TMTaskHistory+Extensions.swift`, `TMProjectMembership+Extensions.swift`, `TMActivity+Extensions.swift`, `TMUserSettings+Extensions.swift`, `TMNotification+Extensions.swift`
- [ ] T012 [P] Implement CloudKit sync status tracking service in `apple/Shared/Services/SyncStatusService.swift` — observe NSPersistentCloudKitContainer events, expose sync state (upToDate, syncing, error)
- [ ] T013 [P] Configure Auth.js with Apple and Credentials providers in `web/src/lib/auth.ts` — session strategy, JWT callbacks, Apple OAuth config
- [ ] T014 [P] Implement CloudKit JS wrapper in `web/src/lib/cloudkit.ts` — container setup, authentication, query/save/delete helpers for private database
- [ ] T015 [P] Implement CloudKit server-to-server signing in `web/src/lib/cloudkit-s2s.ts` — ECDSA request signing, public database query/save/delete for email users
- [ ] T016 [P] Create Zustand store skeleton in `web/src/lib/store.ts` — task store, project store, section store, label store, UI store with loading/error states
- [ ] T017 [P] Create base layout components: sidebar, header, main content area in `web/src/components/layout/Sidebar.tsx`, `web/src/components/layout/Header.tsx`, `web/src/components/layout/MainLayout.tsx`
- [ ] T018 [P] Create macOS app entry point in `apple/macOS/MacApp.swift` with WindowGroup and menu commands; create stub `apple/macOS/WindowManagement/WindowStateManager.swift` (save/restore logic implemented in T131)
- [ ] T019 [P] Create iOS app entry point in `apple/iOS/iOSApp.swift` with TabView navigation structure; configure APNs entitlements for silent push (iOS background notifications rely on APNs silent push via T025, not a separate background mode)
- [ ] T020 [P] Create Next.js root layout in `web/src/app/layout.tsx` with auth session provider, theme provider, and `web/src/app/page.tsx` redirect to home view
- [ ] T021 Implement IndexedDB offline cache layer in `web/src/lib/offline-store.ts` using `idb` — store/retrieve tasks, projects, sections, labels; sync queue for pending changes
- [ ] T022 Create API route middleware for JWT verification and CloudKit S2S proxying in `web/src/app/api/middleware.ts`

**Checkpoint**: Foundation ready — Core Data + CloudKit configured, web auth + CloudKit wrappers in place, base UI shells created. User story implementation can now begin.

---

## Phase 3: User Story 9 - Cloud Sync via CloudKit (Priority: P1) 🎯 MVP Foundation

**Goal**: Establish CloudKit as the primary data store with automatic sync across devices. This is placed first because all other P1 stories depend on the persistence layer working end-to-end.

**Independent Test**: Create a task on one device, verify it appears on another device within seconds. Edit offline, reconnect, verify sync.

### Implementation

- [ ] T023 [US9] Implement CloudKit zone setup service in `apple/Shared/Services/CloudKitZoneService.swift` — create PersonalData custom zone on first launch, handle zone creation errors
- [ ] T024 [US9] Implement CloudKit subscription service in `apple/Shared/Services/CloudKitSubscriptionService.swift` — CKDatabaseSubscription for private and shared databases, CKRecordZoneSubscription per project
- [ ] T025 [US9] Implement remote notification handler in `apple/Shared/Services/RemoteNotificationHandler.swift` — receive silent pushes (both macOS and iOS), trigger CKFetchRecordZoneChangesOperation, merge into Core Data
- [ ] T026 [US9] Implement sync status UI component in `apple/Shared/Views/Components/SyncStatusIndicator.swift` — show up-to-date/syncing/error states, bind to SyncStatusService
- [ ] T027 [US9] Implement conflict resolution logging in `apple/Shared/Services/ConflictResolver.swift` — detect field-level merge vs last-write-wins, create TaskHistory entries for conflicts
- [ ] T028 [P] [US9] Create auth pages in `web/src/app/auth/login/page.tsx` and `web/src/app/auth/register/page.tsx` — Sign in with Apple button, email/password form
- [ ] T029 [P] [US9] Implement auth API routes in `web/src/app/api/auth/[...nextauth]/route.ts` — Apple provider + Credentials provider using Auth.js
- [ ] T030 [US9] Implement web sync service in `web/src/lib/sync.ts` — detect auth method (Apple vs email), route to CloudKit JS or S2S API, poll for changes (10-30s interval), merge with IndexedDB cache

**Checkpoint**: CloudKit sync is operational. Tasks created in Core Data sync to CloudKit and back. Web auth works with both Apple and email. Offline changes queue and sync on reconnect.

---

## Phase 4: User Story 16 - User Accounts and Authentication (Priority: P1)

**Goal**: Enable user sign-up, login, profile management, and cross-device data access.

**Independent Test**: Register on web, log in on native, verify data syncs. Update profile, verify changes propagate.

### Implementation

- [ ] T031 [US16] Implement Apple ID sign-in flow in `apple/Shared/Services/AuthenticationService.swift` — ASAuthorizationAppleIDProvider, credential storage in Keychain, session management
- [ ] T032 [US16] Implement user profile view model in `apple/Shared/ViewModels/UserProfileViewModel.swift` — display name, avatar, notification preferences, sign-out
- [ ] T033 [US16] Create user profile view in `apple/Shared/Views/Settings/UserProfileView.swift` — edit display name, avatar picker, notification toggle per event type
- [ ] T034 [US16] Implement first-launch setup in `apple/Shared/Services/OnboardingService.swift` — create default Inbox project, create default labels, create tutorial/onboarding project, create UserSettings entity with defaults
- [ ] T035 [P] [US16] Implement user registration API route in `web/src/app/api/auth/register/route.ts` — hash password, create user record in CloudKit public database, return JWT
- [ ] T036 [P] [US16] Create user profile page in `web/src/app/settings/profile/page.tsx` — display name, avatar, notification preferences
- [ ] T037 [US16] Implement first-launch setup for web in `web/src/lib/onboarding.ts` — create default Inbox, labels, and UserSettings via appropriate CloudKit API (JS or S2S)

**Checkpoint**: Users can sign up, log in, and manage their profiles on all platforms. First-launch onboarding creates default data.

---

## Phase 5: User Story 1 - Core Task Management (Priority: P1) 🎯 MVP

**Goal**: Users can create, edit, complete, and delete tasks with two item types (Task and Note). Tasks live in Inbox by default. Markdown descriptions supported. All field changes tracked in history.

**Independent Test**: Create tasks and notes, edit title/description, mark complete (with undo delay), delete tasks. Verify Notes hide the completion checkbox. Verify change history records modifications. Verify Markdown rendering.

### Implementation

- [ ] T038 [US1] Implement TaskHistoryService in `apple/Shared/Services/TaskHistoryService.swift` — on any task save, compare changed fields (title, description, priority, dueDate, labels, project, section, completion status) against previous values and create TaskHistory entries with oldValue/newValue (FR-008)
- [ ] T039 [US1] Implement TaskListViewModel in `apple/Shared/ViewModels/TaskListViewModel.swift` — @FetchRequest for tasks, sorting, filtering by project/section, completion toggle with configurable delay, delete with undo
- [ ] T040 [US1] Implement TaskEditorViewModel in `apple/Shared/ViewModels/TaskEditorViewModel.swift` — create/edit task, validate title required, save to Core Data, call TaskHistoryService to track changes; support item type toggle (Task vs Note — Notes hide the completion checkbox and are non-completable per FR-002)
- [ ] T041 [US1] Create task list view in `apple/Shared/Views/Tasks/TaskListView.swift` — display tasks with completion checkbox (hidden for Notes), title, priority flag, due date, label chips, attachment count
- [ ] T042 [US1] Create task row component in `apple/Shared/Views/Tasks/TaskRowView.swift` — compact single-line task display with checkbox (conditional on itemType), title, metadata indicators
- [ ] T043 [US1] Create inline task editor in `apple/Shared/Views/Tasks/TaskEditorView.swift` — expandable editor with title, item type picker (Task/Note), Markdown description, priority picker, date picker, label selector, project/section selector
- [ ] T044 [US1] Implement Markdown rendering in `apple/Shared/Views/Components/MarkdownView.swift` — render bold, italic, links, lists, code blocks in task descriptions
- [ ] T045 [US1] Implement completion sound playback in `apple/Shared/Services/AudioService.swift` — play configurable audio tone on task completion
- [ ] T046 [US1] Create Inbox view in `apple/Shared/Views/Views/InboxView.swift` — show tasks where project.isInbox == true, sorted by sortOrder
- [ ] T047 [P] [US1] Implement task Zustand store actions in `web/src/lib/store.ts` — CRUD operations, optimistic updates, sync with CloudKit
- [ ] T048 [P] [US1] Implement tasks API routes in `web/src/app/api/tasks/route.ts` (GET, POST) and `web/src/app/api/tasks/[id]/route.ts` (PATCH, DELETE) — CloudKit S2S proxy for email users
- [ ] T049 [US1] Create task list component in `web/src/components/tasks/TaskList.tsx` — render task rows with completion checkbox (hidden for Notes), inline editing
- [ ] T050 [US1] Create task row component in `web/src/components/tasks/TaskRow.tsx` — checkbox (conditional on itemType), title, priority flag, due date, labels, attachment count
- [ ] T051 [US1] Create task editor component in `web/src/components/tasks/TaskEditor.tsx` — expandable inline editor with all task fields including item type toggle (Task/Note), Markdown editor using react-markdown
- [ ] T052 [US1] Create Inbox page in `web/src/app/inbox/page.tsx` — fetch and display inbox tasks, task creation button

**Checkpoint**: Core task CRUD works on all platforms. Task and Note item types distinguished. Change history tracked. Markdown renders. Completion delay and sound work. Tasks sync via CloudKit.

---

## Phase 6: User Story 2 - Projects and Sections (Priority: P1)

**Goal**: Users can create projects with colors/icons, add sections, nest sub-projects, move tasks between projects/sections, archive projects.

**Independent Test**: Create projects, add sections, create tasks within them, move tasks, archive/unarchive projects.

### Implementation

- [ ] T053 [US2] Implement ProjectListViewModel in `apple/Shared/ViewModels/ProjectListViewModel.swift` — @FetchRequest for projects, create/edit/delete/archive, progress calculation, reordering
- [ ] T054 [US2] Implement SectionViewModel in `apple/Shared/ViewModels/SectionViewModel.swift` — create/edit/delete sections within a project, reordering
- [ ] T055 [US2] Create sidebar project list in `apple/Shared/Views/Projects/SidebarProjectListView.swift` — hierarchical project tree with sub-projects, color dots, progress indicators, drag-to-reorder
- [ ] T056 [US2] Create project detail view in `apple/Shared/Views/Projects/ProjectDetailView.swift` — list of sections with tasks, section headers, add section button
- [ ] T057 [US2] Create project editor sheet in `apple/Shared/Views/Projects/ProjectEditorView.swift` — name, color picker, icon picker (progress indicator or emoji), parent project selector
- [ ] T058 [US2] Implement task move service in `apple/Shared/Services/TaskMoveService.swift` — move task between projects/sections, update sortOrder, create Activity entry
- [ ] T059 [P] [US2] Implement projects API routes in `web/src/app/api/projects/route.ts` (GET, POST) and `web/src/app/api/projects/[id]/route.ts` (PATCH, DELETE)
- [ ] T060 [P] [US2] Implement project tasks API route in `web/src/app/api/projects/[id]/tasks/route.ts` (GET)
- [ ] T061 [US2] Create sidebar project list component in `web/src/components/projects/ProjectSidebar.tsx` — hierarchical tree, color indicators, progress bars
- [ ] T062 [US2] Create project detail page in `web/src/app/project/[id]/page.tsx` — sections with task lists, section management
- [ ] T063 [US2] Create project editor dialog in `web/src/components/projects/ProjectEditor.tsx` — name, color picker, icon picker, parent selector

**Checkpoint**: Projects and sections fully functional. Tasks organized into projects. Sidebar shows project hierarchy.

---

## Phase 7: User Story 3 - Quick Add and Quick Find (Priority: P1)

**Goal**: Rapid task capture via keyboard shortcut with natural language parsing. Universal search across all entities.

**Independent Test**: Open Quick Add, type "Buy groceries tomorrow !1 @shopping #personal", verify parsing. Use Quick Find to locate tasks by name.

### Implementation

- [ ] T064 [US3] Implement Quick Add parser in `apple/Shared/Services/QuickAddParser.swift` — parse title, `!N` priority, `@label` lookup, `#project` lookup, natural language date (tomorrow, next Monday, in 3 days)
- [ ] T065 [US3] Implement QuickAddViewModel in `apple/Shared/ViewModels/QuickAddViewModel.swift` — parse input, resolve labels/projects, create task, "keep adding" mode, remember last project option
- [ ] T066 [US3] Create Quick Add overlay in `apple/Shared/Views/Quick/QuickAddView.swift` — text field with live parsing preview, keyboard shortcut trigger, keep-adding toggle
- [ ] T067 [US3] Implement search service in `apple/Shared/Services/SearchService.swift` — full-text search across tasks, projects, sections, labels using NSPredicate; results grouped by type
- [ ] T068 [US3] Implement QuickFindViewModel in `apple/Shared/ViewModels/QuickFindViewModel.swift` — debounced search, result grouping, keyboard navigation
- [ ] T069 [US3] Create Quick Find overlay in `apple/Shared/Views/Quick/QuickFindView.swift` — search field, grouped results list, keyboard navigation (up/down/enter)
- [ ] T070 [US3] Register global keyboard shortcuts in `apple/macOS/GlobalHotKey/GlobalHotKeyManager.swift` — Quick Add (configurable) and Quick Find (Ctrl+F or Cmd+F)
- [ ] T071 [P] [US3] Implement search API route in `web/src/app/api/search/route.ts` — query CloudKit for matching tasks, projects, labels
- [ ] T072 [US3] Create Quick Add dialog component in `web/src/components/quick/QuickAddDialog.tsx` — text input with parsing preview, keyboard shortcut trigger (Ctrl+N or similar)
- [ ] T073 [US3] Create Quick Find dialog component in `web/src/components/quick/QuickFindDialog.tsx` — search input, grouped results, keyboard navigation
- [ ] T074 [US3] Implement natural language date parser for web in `web/src/lib/date-parser.ts` — parse "tomorrow", "next Monday", "in 3 days", etc.

**Checkpoint**: Quick Add parses natural language input and creates tasks. Quick Find searches across all entities. Keyboard shortcuts work.

---

## Phase 8: User Story 4 - Due Dates, Scheduling, and Recurring Tasks (Priority: P2)

**Goal**: Tasks can have due dates, deadlines, and recurrence patterns. Overdue tasks highlighted. Recurring tasks regenerate on completion.

**Independent Test**: Set due dates on tasks, create recurring tasks with various patterns, complete a recurring task and verify new instance appears.

### Implementation

- [ ] T075 [US4] Implement date picker component in `apple/Shared/Views/Components/DatePickerView.swift` — calendar date picker with optional time, natural language input field, quick presets (Today, Tomorrow, Next Week)
- [ ] T076 [US4] Implement recurrence rule editor in `apple/Shared/Views/Components/RecurrenceRuleEditor.swift` — frequency selector (daily/weekly/monthly/yearly), interval, days of week, end condition (never/on date/after N)
- [ ] T077 [US4] Implement RecurrenceService in `apple/Shared/Services/RecurrenceService.swift` — on task completion, calculate next due date from recurrence rule JSON, create new task instance, handle end conditions
- [ ] T078 [US4] Create Scheduled view in `apple/Shared/Views/Views/ScheduledView.swift` — tasks grouped by date (Overdue, Today, Tomorrow, This Week, Later), calendar header visualization
- [ ] T079 [US4] Create Today view in `apple/Shared/Views/Views/TodayView.swift` — tasks due today with configurable sort order
- [ ] T080 [US4] Implement overdue detection and quick reschedule in `apple/Shared/ViewModels/ScheduledViewModel.swift` — identify overdue tasks, provide quick reschedule options (today, tomorrow, next week, pick date)
- [ ] T081 [P] [US4] Create Scheduled page in `web/src/app/scheduled/page.tsx` — date-grouped task list with overdue section
- [ ] T082 [P] [US4] Create Today page in `web/src/app/today/page.tsx` — tasks due today
- [ ] T083 [US4] Create date picker and recurrence editor components in `web/src/components/tasks/DatePicker.tsx` and `web/src/components/tasks/RecurrenceEditor.tsx`

**Checkpoint**: Due dates, deadlines, and recurring tasks work. Scheduled and Today views display correctly. Overdue tasks highlighted.

---

## Phase 9: User Story 5 - Labels and Priorities (Priority: P2)

**Goal**: Users create labels with colors, assign to tasks, filter by label/priority. Labels view shows all labels with task counts.

**Independent Test**: Create labels, assign to tasks, set priorities, filter task list by label and priority.

### Implementation

- [ ] T084 [US5] Implement LabelViewModel in `apple/Shared/ViewModels/LabelViewModel.swift` — CRUD labels, assign/remove from tasks, task count per label
- [ ] T085 [US5] Create label manager view in `apple/Shared/Views/Components/LabelManagerView.swift` — create/edit/delete labels with name and color picker
- [ ] T086 [US5] Create label selector component in `apple/Shared/Views/Components/LabelSelectorView.swift` — multi-select label picker for task editor, search/filter labels
- [ ] T087 [US5] Create Labels view in `apple/Shared/Views/Views/LabelsView.swift` — list all labels with task counts, tap to show filtered tasks
- [ ] T088 [US5] Implement priority and label filtering in `apple/Shared/ViewModels/FilterViewModel.swift` — filter tasks by priority level, label, due date, section
- [ ] T089 [P] [US5] Implement labels API routes in `web/src/app/api/labels/route.ts` (GET, POST) and label management
- [ ] T090 [US5] Create Labels page in `web/src/app/labels/page.tsx` — label list with task counts, click to filter
- [ ] T091 [US5] Create filter bar component in `web/src/components/tasks/FilterBar.tsx` — priority filter, label filter, due date filter dropdowns

**Checkpoint**: Labels and priorities fully functional. Filtering works across views.

---

## Phase 10: User Story 6 - Multiple Views (Priority: P2)

**Goal**: Provide different perspectives on tasks: Today, Scheduled, Completed, Board/Kanban, Pinboard, All Items, and filter views.

**Independent Test**: Navigate between views, verify correct task display. Switch a project between list and board view.

### Implementation

- [ ] T092 [US6] Create Completed view in `apple/Shared/Views/Views/CompletedView.swift` — paginated list of completed tasks (15 per page), load more on scroll
- [ ] T093 [US6] Create Pinboard view in `apple/Shared/Views/Views/PinboardView.swift` — all pinned tasks across projects
- [ ] T094 [US6] Create All Items view in `apple/Shared/Views/Views/AllItemsView.swift` — all tasks grouped by project
- [ ] T095 [P] [US6] Create filter views in `apple/Shared/Views/Views/FilterViews/` — AnytimeView.swift (no due date), TomorrowView.swift, RepeatingView.swift, UnlabeledView.swift
- [ ] T096 [US6] Implement Board (Kanban) view in `apple/Shared/Views/Projects/BoardView.swift` — sections as columns, tasks as cards, horizontal scroll
- [ ] T097 [US6] Implement sidebar view configuration in `apple/Shared/ViewModels/SidebarViewModel.swift` — configurable view list, ordering, home view selection
- [ ] T098 [US6] Create sidebar navigation in `apple/Shared/Views/Components/SidebarView.swift` — built-in views (Inbox, Today, Scheduled, etc.), projects tree, configurable visibility and order
- [ ] T099 [P] [US6] Create Board view page in `web/src/app/project/[id]/board/page.tsx` — Kanban columns with task cards
- [ ] T100 [P] [US6] Create Completed, Pinboard, All Items pages in `web/src/app/completed/page.tsx`, `web/src/app/pinboard/page.tsx`, `web/src/app/all/page.tsx`
- [ ] T101 [US6] Implement view sorting options in `apple/Shared/ViewModels/SortViewModel.swift` — sort by name, due date, date added, priority, custom order (asc/desc)

**Checkpoint**: All views render correctly. Board view shows sections as columns. Sidebar is configurable.

---

## Phase 11: User Story 7 - Sub-tasks (Priority: P2)

**Goal**: Tasks can have one level of sub-tasks. Parent shows sub-task progress. Completed sub-tasks can be hidden.

**Independent Test**: Add sub-tasks to a task, complete them individually, verify progress display. Attempt to nest sub-tasks (should be prevented).

### Implementation

- [ ] T102 [US7] Implement SubtaskViewModel in `apple/Shared/ViewModels/SubtaskViewModel.swift` — add/remove/complete sub-tasks, progress calculation, prevent nesting beyond 1 level
- [ ] T103 [US7] Create sub-task list component in `apple/Shared/Views/Tasks/SubtaskListView.swift` — nested under parent task, add sub-task input, toggle completed visibility
- [ ] T104 [US7] Update task row to show sub-task progress indicator in `apple/Shared/Views/Tasks/TaskRowView.swift` — "2/5 complete" badge
- [ ] T105 [US7] Create sub-task components for web in `web/src/components/tasks/SubtaskList.tsx` — add/complete/delete sub-tasks, progress bar

**Checkpoint**: Sub-tasks work with progress tracking. Nesting prevention enforced.

---

## Phase 12: User Story 17 - Shared Projects and Collaboration (Priority: P2)

**Goal**: Users share projects via CKShare, invite members by email, assign tasks, enforce role-based permissions. In-app notifications for collaboration events.

**Independent Test**: Create a shared project, invite a collaborator, assign tasks, verify both users see the same project state, permissions are enforced, and collaboration notifications are delivered.

### Implementation

- [ ] T106 [US17] Implement CKShare service in `apple/Shared/Services/ShareService.swift` — create custom CKRecordZone per shared project, create CKShare, add participants by email, manage roles (owner/readWrite/readOnly)
- [ ] T107 [US17] Implement share acceptance handler in `apple/Shared/Services/ShareAcceptanceHandler.swift` — handle CKAcceptSharesOperation, add shared zone to local stores, create ProjectMembership records
- [ ] T108 [US17] Create share UI integration in `apple/Shared/Views/Projects/ShareProjectView.swift` — UICloudSharingController (iOS) / NSSharingServicePicker (macOS), member list with roles, invite by email
- [ ] T109 [US17] Implement role-based permission enforcement in `apple/Shared/Services/PermissionService.swift` — viewer cannot edit, editor cannot delete project or manage members, owner has full control
- [ ] T110 [US17] Implement task assignment in `apple/Shared/ViewModels/TaskAssignmentViewModel.swift` — assign/unassign members to tasks, "Assigned to me" filter
- [ ] T111 [US17] Create "Assigned to me" view in `apple/Shared/Views/Views/AssignedToMeView.swift` — all tasks assigned to current user across shared projects
- [ ] T112 [US17] Implement in-app notification service in `apple/Shared/Services/InAppNotificationService.swift` — create Notification entities for invitations, assignments, completions, comments; notification preferences per event type (FR-082, FR-087)
- [ ] T113 [US17] Create in-app notification center in `apple/Shared/Views/Components/NotificationCenterView.swift` — notification list with read/unread, tap to navigate to target entity
- [ ] T114 [P] [US17] Implement project sharing API route in `web/src/app/api/projects/[id]/share/route.ts` — create invitation, manage members
- [ ] T115 [P] [US17] Implement notification API routes in `web/src/app/api/notifications/route.ts` (GET) and `web/src/app/api/notifications/[id]/route.ts` (PATCH — mark read)
- [ ] T116 [P] [US17] Create notification center component in `web/src/components/layout/NotificationCenter.tsx` — dropdown with unread/all notifications, mark read
- [ ] T117 [US17] Create shared project member management UI in `web/src/components/projects/MemberManager.tsx` — invite by email, role selector, remove member

**Checkpoint**: Project sharing via CKShare works. Roles enforced. Task assignment functional. "Assigned to me" view populated. In-app notifications delivered for collaboration events.

---

## Phase 13: User Story 8 - Reminders and Notifications (Priority: P3)

**Goal**: Users set absolute or relative reminders on tasks. Desktop/push notifications fire at the correct time. Snooze supported.

**Independent Test**: Set a reminder on a task, wait for it to fire, verify notification appears. Test snooze functionality.

### Implementation

- [ ] T118 [US8] Implement ReminderService in `apple/Shared/Services/ReminderService.swift` — schedule UNUserNotificationCenter local notifications for absolute/relative reminders, handle snooze, automatic reminders for tasks with due dates (opt-in via global setting with configurable offset per FR-031)
- [ ] T119 [US8] Create reminder editor component in `apple/Shared/Views/Components/ReminderEditorView.swift` — add/remove reminders, absolute time picker, relative offset selector (at due time, 10/30/45 min before, 1/2/3 hours before)
- [ ] T120 [US8] Implement notification handling in `apple/Shared/Services/NotificationHandler.swift` — handle notification tap (navigate to task), snooze action, dismiss action
- [ ] T121 [US8] Implement background notification support in `apple/macOS/MenuBar/MenuBarManager.swift` — keep app alive via NSStatusItem for background reminder delivery

**Checkpoint**: Reminders schedule and fire correctly. Notifications appear even with window closed. Snooze works.

---

## Phase 14: User Story 10 - Drag and Drop Organization (Priority: P3)

**Goal**: Drag and drop to reorder tasks, move between sections/projects, reorder projects in sidebar, and move cards in board view.

**Independent Test**: Drag tasks within a list, between sections, and between board columns. Drag projects to reorder in sidebar.

### Implementation

- [ ] T122 [US10] Implement drag and drop for task reordering in `apple/Shared/Views/Tasks/TaskListView.swift` — onMove modifier, update sortOrder using midpoint algorithm
- [ ] T123 [US10] Implement drag and drop between sections in `apple/Shared/Views/Projects/ProjectDetailView.swift` — drop task on section header to move, update section reference and sortOrder
- [ ] T124 [US10] Implement drag and drop in Board view in `apple/Shared/Views/Projects/BoardView.swift` — drag cards between columns, update section reference
- [ ] T125 [US10] Implement drag-to-create-subtask in `apple/Shared/Views/Tasks/TaskListView.swift` — drop task onto another task to make it a sub-task (prevent if target is already a sub-task)
- [ ] T126 [P] [US10] Implement drag and drop for web task lists in `web/src/components/tasks/DraggableTaskList.tsx` using @dnd-kit (installed in T004)
- [ ] T127 [P] [US10] Implement drag and drop for web Board view in `web/src/components/projects/DraggableBoard.tsx` — drag cards between columns using @dnd-kit

**Checkpoint**: Drag and drop works in list view, board view, and sidebar across both platforms.

---

## Phase 15: User Story 11 - Attachments (Priority: P3)

**Goal**: Users attach files (stored as CKAsset) and links to tasks. Attachment count shown on task rows.

**Independent Test**: Attach a file and a link to a task, verify they appear in task detail, verify count badge on task row.

### Implementation

- [ ] T128 [US11] Implement AttachmentService in `apple/Shared/Services/AttachmentService.swift` — add file (store as CKAsset via Core Data external storage), add link, delete attachment, file size validation
- [ ] T129 [US11] Create attachment list component in `apple/Shared/Views/Components/AttachmentListView.swift` — display attachments with type icon, name, open/delete actions, add file/link buttons
- [ ] T130 [US11] Update task row and editor to show attachment count badge and attachment section

**Checkpoint**: File and link attachments work. CKAsset storage syncs via CloudKit.

---

## Phase 16: User Story 12 - Settings and Personalization (Priority: P3)

**Goal**: Users customize theme, font scale, slim mode, sidebar views, home view, completion behavior, and other preferences.

**Independent Test**: Change each setting and verify the app updates accordingly. Verify settings sync across devices.

### Implementation

- [ ] T131 [US12] Implement SettingsViewModel in `apple/Shared/ViewModels/SettingsViewModel.swift` — read/write UserSettings entity, observe changes, apply theme/font/layout
- [ ] T132 [US12] Implement theme service in `apple/Shared/Services/ThemeService.swift` — apply Light/Dark/Dark Blue themes, follow system appearance option, font scale adjustment
- [ ] T133 [US12] Create settings view in `apple/Shared/Views/Settings/SettingsView.swift` — organized sections: Appearance (theme, font, slim mode), Behavior (completion delay/sound, underline completed, description preview), Sidebar (view visibility and order, home view), Quick Add (remember project, keep adding, keep properties), General (clock format, start of week, default priority, new task position, Markdown, spell check)
- [ ] T134 [US12] Implement window state persistence save/restore logic in `apple/macOS/WindowManagement/WindowStateManager.swift` — save/restore window size and position (stub created in T018)
- [ ] T135 [US12] Implement auto-launch at startup in `apple/macOS/MacApp.swift` — register/unregister login item (macOS only; FR-069 does not apply to iOS or web)
- [ ] T136 [P] [US12] Create settings page in `web/src/app/settings/page.tsx` — all settings mirroring native, stored via CloudKit
- [ ] T137 [P] [US12] Implement theme provider for web in `web/src/components/layout/ThemeProvider.tsx` — Light/Dark/Dark Blue CSS themes, system preference detection, font scale CSS variables

**Checkpoint**: All settings functional and synced across devices via CloudKit.

---

## Phase 17: User Story 13 - Backup and Data Management (Priority: P3)

**Goal**: Users create and restore backups of all data. Integrity verification on startup. Migration from predecessor apps.

**Independent Test**: Create a backup, make changes, restore backup, verify data reverted. Run integrity check on startup. Test migration import from external format.

### Implementation

- [ ] T138 [US13] Implement BackupService in `apple/Shared/Services/BackupService.swift` — export all Core Data entities to JSON/ZIP file, import from backup file, data integrity verification on startup (verify entity counts, relationship consistency, flag and attempt repair of corrupted records per FR-070, FR-071)
- [ ] T139 [US13] Implement MigrationService in `apple/Shared/Services/MigrationService.swift` — import data from predecessor app formats (JSON/CSV), map external fields to Core Data entities, handle duplicates (FR-072)
- [ ] T140 [US13] Create backup and migration management view in `apple/Shared/Views/Settings/BackupView.swift` — create backup button, restore from file picker, import from predecessor app, backup history list, integrity status

**Checkpoint**: Backup creation and restoration works. Integrity check runs on startup. Migration from predecessor apps supported.

---

## Phase 18: User Story 14 - Multi-Select and Bulk Operations (Priority: P3)

**Goal**: Users select multiple tasks and perform bulk move, complete, delete, and label assignment.

**Independent Test**: Select multiple tasks, perform bulk complete, bulk move to project, bulk delete.

### Implementation

- [ ] T141 [US14] Implement MultiSelectViewModel in `apple/Shared/ViewModels/MultiSelectViewModel.swift` — selection state management, bulk complete/delete/move, selection count
- [ ] T142 [US14] Create multi-select toolbar in `apple/Shared/Views/Components/MultiSelectToolbar.swift` — bulk action buttons (complete, delete, move, assign label), selection count indicator
- [ ] T143 [US14] Integrate multi-select into task list views — Cmd+click to toggle selection, shift+click for range select
- [ ] T144 [P] [US14] Create multi-select toolbar for web in `web/src/components/tasks/MultiSelectToolbar.tsx` — bulk actions with Ctrl+click selection

**Checkpoint**: Multi-select and bulk operations work on both platforms.

---

## Phase 19: User Story 15 - Calendar Integration (Priority: P3)

**Goal**: System calendar events displayed alongside tasks in Scheduled view. Tasks can be exported as calendar events.

**Independent Test**: Enable calendar integration, verify events appear in Scheduled view. Create a calendar event from a task.

### Implementation

- [ ] T145 [US15] Implement CalendarService in `apple/Shared/Services/CalendarService.swift` — request EventKit access, fetch calendar events for date range, create calendar event from task
- [ ] T146 [US15] Integrate calendar events into Scheduled view in `apple/Shared/Views/Views/ScheduledView.swift` — interleave calendar events with tasks on their respective dates, event detail popover

**Checkpoint**: Calendar events appear alongside tasks. Event creation from tasks works.

---

## Phase 20: User Story 18 - Activity Feed and Comments (Priority: P3)

**Goal**: Shared projects show an activity feed of recent changes. Tasks in shared projects support comments.

**Independent Test**: Make changes in a shared project, verify activity feed updates. Add comments to a task, verify all members see them.

### Implementation

- [ ] T147 [US18] Implement ActivityService in `apple/Shared/Services/ActivityService.swift` — create Activity entries on task create/complete/assign/move/comment in shared projects
- [ ] T148 [US18] Create activity feed view in `apple/Shared/Views/Projects/ActivityFeedView.swift` — chronological list of recent activities (50 entries, paginated), actor name, action description, timestamp
- [ ] T149 [US18] Implement CommentService in `apple/Shared/Services/CommentService.swift` — add/delete comments on tasks in shared projects, notify members
- [ ] T150 [US18] Create comment section in `apple/Shared/Views/Tasks/CommentSectionView.swift` — chronological comment list, add comment input, author and timestamp
- [ ] T151 [P] [US18] Implement activity API route in `web/src/app/api/projects/[id]/activity/route.ts` (GET)
- [ ] T152 [US18] Create activity feed and comments components for web in `web/src/components/projects/ActivityFeed.tsx` and `web/src/components/tasks/CommentSection.tsx`

**Checkpoint**: Activity feed captures all shared project changes. Comments visible to all members.

---

## Phase 21: Polish & Cross-Cutting Concerns

**Purpose**: Platform-specific features, push notification infrastructure, keyboard shortcuts, PWA, and final polish

- [ ] T153 Implement keyboard shortcut system in `apple/Shared/Services/KeyboardShortcutService.swift` — register shortcuts for all major actions (new task, Quick Add, Quick Find, navigate views, toggle completion), disable single-key shortcuts when text fields are focused
- [ ] T154 [P] Implement menu bar presence in `apple/macOS/MenuBar/MenuBarManager.swift` — NSStatusItem with quick actions menu, background notification support, global Quick Add hotkey
- [ ] T155 [P] Implement iOS widgets in `apple/iOS/Widgets/` — today tasks widget, quick add widget using WidgetKit
- [ ] T156 [P] Implement iOS share extension in `apple/iOS/ShareExtension/` — Quick Add from share sheet
- [ ] T157 [P] Implement Web Push notification relay in `server/push-relay/index.ts` — subscribe to CloudKit changes via S2S, determine affected web users, send VAPID-signed Web Push notifications
- [ ] T158 [P] Implement VAPID key management in `server/push-relay/vapid.ts` — generate/store VAPID keys
- [ ] T159 [P] Implement web push subscription in `web/src/app/api/push/subscribe/route.ts` — register browser for push notifications
- [ ] T160 [P] Create service worker in `web/public/sw.js` using Serwist — cache static assets for PWA, handle push events, display browser notifications, add PWA install prompt for web users
- [ ] T161 [P] Implement invitation email templates in `server/email/templates/` — project invitation email, accepted/declined confirmation
- [ ] T162 Performance optimization — batch CloudKit operations in chunks of 400, lazy loading for large task lists, debounce search queries
- [ ] T163 Run quickstart.md validation — verify all 7 integration scenarios work end-to-end

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion — BLOCKS all user stories
- **US9 Cloud Sync (Phase 3)**: Depends on Foundational — establishes the persistence/sync pipeline all stories rely on
- **US16 Auth (Phase 4)**: Depends on Phase 3 — uses CloudKit containers configured in sync
- **US1 Tasks (Phase 5)**: Depends on Phase 4 — needs user context and persistence
- **US2 Projects (Phase 6)**: Depends on Phase 5 — tasks must exist to be organized
- **US3 Quick Add/Find (Phase 7)**: Depends on Phase 5 + Phase 6 — references tasks, projects, labels
- **US4 Scheduling (Phase 8)**: Depends on Phase 5 — adds dates to existing tasks
- **US5 Labels (Phase 9)**: Depends on Phase 5 — adds labels to existing tasks
- **US6 Views (Phase 10)**: Depends on Phases 5, 6, 8, 9 — views need all metadata populated
- **US7 Sub-tasks (Phase 11)**: Depends on Phase 5 — adds child relationship to tasks
- **US17 Shared Projects (Phase 12)**: Depends on Phases 4, 6 — needs users and projects; includes in-app notification service
- **US8 Reminders (Phase 13)**: Depends on Phase 8 — needs due dates for relative reminders
- **US10 Drag and Drop (Phase 14)**: Depends on Phases 5, 6, 10 — needs task lists, projects, board view
- **US11 Attachments (Phase 15)**: Depends on Phase 5 — adds files/links to tasks
- **US12 Settings (Phase 16)**: Depends on Phase 3 — settings sync via CloudKit
- **US13 Backup (Phase 17)**: Depends on Phase 5 — needs data to backup
- **US14 Multi-Select (Phase 18)**: Depends on Phase 5 — needs task list views
- **US15 Calendar (Phase 19)**: Depends on Phase 8 — needs Scheduled view
- **US18 Activity/Comments (Phase 20)**: Depends on Phase 12 — needs shared projects and notification service
- **Polish (Phase 21)**: Depends on all desired user stories being complete

### User Story Dependencies

```
Phase 1: Setup
  └── Phase 2: Foundational
        └── Phase 3: US9 Cloud Sync (P1) ← All stories depend on this
              ├── Phase 4: US16 Auth (P1)
              │     ├── Phase 5: US1 Core Tasks (P1) ← MVP
              │     │     ├── Phase 6: US2 Projects (P1)
              │     │     │     ├── Phase 7: US3 Quick Add/Find (P1)
              │     │     │     ├── Phase 12: US17 Shared Projects + Notifications (P2)
              │     │     │     │     └── Phase 20: US18 Activity/Comments (P3)
              │     │     │     └── Phase 14: US10 Drag and Drop (P3)
              │     │     ├── Phase 8: US4 Scheduling (P2)
              │     │     │     ├── Phase 10: US6 Views (P2) [also needs P6, P9]
              │     │     │     ├── Phase 13: US8 Reminders (P3)
              │     │     │     └── Phase 19: US15 Calendar (P3)
              │     │     ├── Phase 9: US5 Labels (P2)
              │     │     ├── Phase 11: US7 Sub-tasks (P2)
              │     │     ├── Phase 15: US11 Attachments (P3)
              │     │     ├── Phase 17: US13 Backup + Migration (P3)
              │     │     └── Phase 18: US14 Multi-Select (P3)
              └── Phase 16: US12 Settings (P3)
```

### Within Each User Story

- Models/extensions before services
- Services before view models
- View models before views
- Native (apple/) before web (web/) within a story
- Core implementation before integration

### Parallel Opportunities

**Within Setup (Phase 1)**: T003, T004, T005, T006, T007, T008 can all run in parallel after T001/T002

**Within Foundational (Phase 2)**: T010-T011, T012-T022 (all marked [P]) can run in parallel after T009

**Across P2 stories (after P1 complete)**:
- US4 (Scheduling), US5 (Labels), US7 (Sub-tasks) can run in parallel — they all depend only on US1
- US8, US11, US13, US14 can run in parallel — they depend only on US1 or US4

**Within each story**: Tasks marked [P] within the same story can run in parallel (typically native vs web implementations)

---

## Parallel Example: Phase 5 (User Story 1 - Core Tasks)

```bash
# Launch native and web model/service tasks in parallel:
Task: "T039 Implement TaskListViewModel in apple/Shared/ViewModels/TaskListViewModel.swift"
Task: "T047 Implement task Zustand store in web/src/lib/store.ts"
Task: "T048 Implement tasks API routes in web/src/app/api/tasks/route.ts"

# After models/services, launch view tasks in parallel:
Task: "T041 Create task list view in apple/Shared/Views/Tasks/TaskListView.swift"
Task: "T049 Create task list component in web/src/components/tasks/TaskList.tsx"
```

---

## Implementation Strategy

### MVP First (Phases 1-5: Setup → Foundational → CloudKit → Auth → Core Tasks)

1. Complete Phase 1: Setup — project structure initialized
2. Complete Phase 2: Foundational — Core Data, CloudKit, auth, base UI ready
3. Complete Phase 3: US9 Cloud Sync — persistence and sync pipeline operational
4. Complete Phase 4: US16 Auth — users can sign in
5. Complete Phase 5: US1 Core Tasks — **STOP and VALIDATE**: basic task CRUD works, syncs across devices
6. Deploy/demo as MVP

### Incremental Delivery (P1 → P2 → P3)

1. **P1 Complete** (Phases 1-7): Setup + CloudKit + Auth + Tasks + Projects + Quick Add → Full personal task manager
2. **P2 Complete** (Phases 8-12): Scheduling + Labels + Views + Sub-tasks + Sharing (with notifications) → Power user features + collaboration
3. **P3 Complete** (Phases 13-21): Reminders + DnD + Attachments + Settings + Backup/Migration + Multi-select + Calendar + Activity + Polish → Full feature parity

### Parallel Team Strategy

With multiple developers after P1 is complete:

- **Developer A**: US4 Scheduling + US8 Reminders + US15 Calendar (time-based features)
- **Developer B**: US5 Labels + US6 Views + US12 Settings (metadata and display)
- **Developer C**: US7 Sub-tasks + US10 DnD + US14 Multi-Select (task interaction)
- **Developer D**: US17 Shared Projects + US18 Activity/Comments (collaboration)

---

## Summary

| Metric | Count |
| ------ | ----- |
| Total tasks | 163 |
| Phase 1: Setup | 8 |
| Phase 2: Foundational | 14 |
| US9 Cloud Sync (P1) | 8 |
| US16 Auth (P1) | 7 |
| US1 Core Tasks (P1) | 15 |
| US2 Projects (P1) | 11 |
| US3 Quick Add/Find (P1) | 11 |
| US4 Scheduling (P2) | 9 |
| US5 Labels (P2) | 8 |
| US6 Views (P2) | 10 |
| US7 Sub-tasks (P2) | 4 |
| US17 Shared Projects (P2) | 12 |
| US8 Reminders (P3) | 4 |
| US10 Drag and Drop (P3) | 6 |
| US11 Attachments (P3) | 3 |
| US12 Settings (P3) | 7 |
| US13 Backup (P3) | 3 |
| US14 Multi-Select (P3) | 4 |
| US15 Calendar (P3) | 2 |
| US18 Activity/Comments (P3) | 6 |
| Polish & Cross-Cutting | 11 |

---

## Notes

- [P] tasks = different files, no dependencies — can be parallelized
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Native (apple/) tasks precede web (web/) tasks within each story
- CloudKit operations must batch in chunks of 400 records max
- All Core Data attributes must be optional (CloudKit limitation) — validate at application level
- FR-069 (auto-launch at startup) applies to macOS only; iOS and web do not support this
- iOS background notifications rely on APNs silent push (T025), not a separate background mode
