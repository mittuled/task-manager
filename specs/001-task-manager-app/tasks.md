# Tasks: Task Manager Application

**Input**: Design documents from `/specs/001-task-manager-app/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/cloudkit-schema.md, quickstart.md

**Tests**: TDD is **mandatory** per constitution Principle VII and FR-088. Each user story includes test tasks that MUST be written and verified to FAIL before implementation begins. Native: Swift Testing + XCTest. Web: Vitest + Playwright.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story. Within each story: Tests FIRST (Red) → Implementation (Green) → Refactor. Native (apple/) tasks come first, followed by web (web/) tasks.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Native Apple app**: `apple/Shared/`, `apple/macOS/`, `apple/iOS/`
- **Native tests**: `apple/Tests/UnitTests/`, `apple/Tests/IntegrationTests/`
- **Web companion**: `web/src/`
- **Web tests**: `web/tests/unit/`, `web/tests/e2e/`
- **Server utilities**: `server/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize project structure, Xcode workspace, Next.js app, test infrastructure, localization, and shared tooling

- [ ] T001 Create top-level directory structure: `apple/`, `web/`, `server/`, and all subdirectories per plan.md project structure including `apple/Tests/UnitTests/`, `apple/Tests/IntegrationTests/`, `web/tests/unit/`, `web/tests/e2e/`
- [ ] T002 Initialize Xcode project with macOS 26+ and iOS 26+ multiplatform targets in `apple/TaskManager.xcodeproj` — enable Liquid Glass design system, Swift Testing framework, and XCTest targets
- [ ] T003 [P] Create Core Data model file `apple/Shared/Models/TaskManager.xcdatamodeld` with all entities from data-model.md (Task, Project, Section, Label, TaskLabel, Reminder, Attachment, Comment, TaskHistory, ProjectMembership, Activity, UserSettings, Notification)
- [ ] T004 [P] Initialize Next.js project with TypeScript in `web/` — install dependencies: next, react, react-dom, @types/react, typescript, tailwindcss, @auth/core, zustand, idb, react-markdown, @dnd-kit/core, @dnd-kit/sortable, @serwist/next; install dev dependencies: vitest, @testing-library/react, playwright, @sentry/nextjs
- [ ] T005 [P] Initialize server utilities project in `server/` with TypeScript and package.json
- [ ] T006 [P] Create shared constants and type definitions in `apple/Shared/Utilities/Constants.swift` (priority levels, item types, view modes, recurrence frequencies, roles)
- [ ] T007 [P] Create TypeScript type definitions in `web/src/types/models.ts` mirroring Core Data entities (Task, Project, Section, Label, etc.)
- [ ] T008 [P] Configure Tailwind CSS and install shadcn/ui in `web/` — set up `web/src/components/ui/` base components
- [ ] T009 [P] Set up localization infrastructure: create String Catalog in `apple/Shared/Resources/Localizable.xcstrings` with English (en) base; create `web/src/lib/i18n.ts` and `web/src/locales/en.json` for web i18n key files (FR-099, FR-101)
- [ ] T010 [P] Configure Vitest in `web/vitest.config.ts` and Playwright in `web/playwright.config.ts` with test directory paths and coverage reporting
- [ ] T011 [P] Configure structured logging: create `apple/Shared/Utilities/Logger.swift` using os_log with subsystem/category structure; create `web/src/lib/logger.ts` with structured console logging for errors/sync/conflicts (FR-092)
- [ ] T012 [P] Configure crash reporting: enable Apple crash log symbolication in Xcode scheme; install and configure Sentry in `web/src/lib/sentry.ts` with privacy-respecting defaults — no PII, no analytics without consent (FR-093, FR-094)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

### Foundational Tests (Red — must fail before implementation)

- [ ] T013 [P] Write unit tests for PersistenceController in `apple/Tests/UnitTests/Services/PersistenceControllerTests.swift` — test container initialization, private/shared store configuration, migration
- [ ] T014 [P] Write unit tests for CloudKit JS wrapper in `web/tests/unit/lib/cloudkit.test.ts` — test container setup, query, save, delete helpers
- [ ] T015 [P] Write unit tests for CloudKit S2S signing in `web/tests/unit/lib/cloudkit-s2s.test.ts` — test ECDSA signing, request construction, error handling
- [ ] T016 [P] Write unit tests for offline store in `web/tests/unit/lib/offline-store.test.ts` — test IndexedDB operations, sync queue
- [ ] T017 [P] Write unit tests for Auth.js configuration in `web/tests/unit/lib/auth.test.ts` — test session strategy, JWT callbacks
- [ ] T018 [P] Write unit tests for Logger utility in `apple/Tests/UnitTests/Utilities/LoggerTests.swift` — test subsystem/category routing, log level filtering (FR-092)
- [ ] T019 [P] Write unit tests for web logger in `web/tests/unit/lib/logger.test.ts` — test structured output format, error/sync/conflict categories (FR-092)
- [ ] T020 [P] Write unit tests for EmptyStateView in `apple/Tests/UnitTests/Views/EmptyStateViewTests.swift` — test title, subtitle, action button rendering (FR-095)
- [ ] T021 [P] Write unit tests for SkeletonView in `apple/Tests/UnitTests/Views/SkeletonViewTests.swift` — test configurable row count and layout matching (FR-096)
- [ ] T022 [P] Write unit tests for ErrorBannerView in `apple/Tests/UnitTests/Views/ErrorBannerViewTests.swift` — test error description, retry action, dismiss (FR-097)
- [ ] T023 [P] Write unit tests for web EmptyState component in `web/tests/unit/components/EmptyState.test.tsx` — test illustration, title, subtitle, action button, i18n keys (FR-095)
- [ ] T024 [P] Write unit tests for web Skeleton component in `web/tests/unit/components/Skeleton.test.tsx` — test configurable rows and layout (FR-096)
- [ ] T025 [P] Write unit tests for web ErrorBanner component in `web/tests/unit/components/ErrorBanner.test.tsx` — test description, retry, dismiss, logger integration (FR-097)

### Foundational Implementation (Green — make tests pass)

- [ ] T026 Configure `NSPersistentCloudKitContainer` in `apple/Shared/Services/PersistenceController.swift` with private and shared store descriptions, CloudKit container identifier, and automatic migration
- [ ] T027 [P] Create Core Data entity extensions with computed properties, validation, and convenience initializers in `apple/Shared/Models/` — one file per entity: `TMTask+Extensions.swift`, `TMProject+Extensions.swift`, `TMSection+Extensions.swift`, `TMLabel+Extensions.swift`, `TMTaskLabel+Extensions.swift`
- [ ] T028 [P] Create Core Data entity extensions for remaining entities in `apple/Shared/Models/`: `TMReminder+Extensions.swift`, `TMAttachment+Extensions.swift`, `TMComment+Extensions.swift`, `TMTaskHistory+Extensions.swift`, `TMProjectMembership+Extensions.swift`, `TMActivity+Extensions.swift`, `TMUserSettings+Extensions.swift`, `TMNotification+Extensions.swift`
- [ ] T029 [P] Implement CloudKit sync status tracking service in `apple/Shared/Services/SyncStatusService.swift` — observe NSPersistentCloudKitContainer events, expose sync state (upToDate, syncing, error), use structured logging via Logger.swift
- [ ] T030 [P] Configure Auth.js with Apple and Credentials providers in `web/src/lib/auth.ts` — session strategy, JWT callbacks, Apple OAuth config
- [ ] T031 [P] Implement CloudKit JS wrapper in `web/src/lib/cloudkit.ts` — container setup, authentication, query/save/delete helpers for private database
- [ ] T032 [P] Implement CloudKit server-to-server signing in `web/src/lib/cloudkit-s2s.ts` — ECDSA request signing, public database query/save/delete for email users
- [ ] T033 [P] Create Zustand store skeleton in `web/src/lib/store.ts` — task store, project store, section store, label store, UI store with loading/error states
- [ ] T034 [P] Create base layout components: sidebar, header, main content area in `web/src/components/layout/Sidebar.tsx`, `web/src/components/layout/Header.tsx`, `web/src/components/layout/MainLayout.tsx`
- [ ] T035 [P] Create macOS app entry point in `apple/macOS/MacApp.swift` with WindowGroup and menu commands; create stub `apple/macOS/WindowManagement/WindowStateManager.swift` (save/restore logic implemented in T202)
- [ ] T036 [P] Create iOS app entry point in `apple/iOS/iOSApp.swift` with TabView navigation structure; configure APNs entitlements for silent push
- [ ] T037 [P] Create Next.js root layout in `web/src/app/layout.tsx` with auth session provider, theme provider, Sentry error boundary, and `web/src/app/page.tsx` redirect to home view
- [ ] T038 Implement IndexedDB offline cache layer in `web/src/lib/offline-store.ts` using `idb` — store/retrieve tasks, projects, sections, labels; sync queue for pending changes
- [ ] T039 Create API route middleware for JWT verification and CloudKit S2S proxying in `web/src/app/api/middleware.ts`
- [ ] T040 [P] Create reusable empty state component in `apple/Shared/Views/Components/EmptyStateView.swift` — illustration placeholder, title, subtitle, action button; localized strings (FR-095)
- [ ] T041 [P] Create reusable skeleton loading component in `apple/Shared/Views/Components/SkeletonView.swift` — configurable row count and layout matching (FR-096)
- [ ] T042 [P] Create reusable inline error banner component in `apple/Shared/Views/Components/ErrorBannerView.swift` — error description, retry button, dismiss action; use structured logging (FR-097)
- [ ] T043 [P] Create reusable empty state component for web in `web/src/components/ui/EmptyState.tsx` — illustration, title, subtitle, action button; uses i18n keys (FR-095)
- [ ] T044 [P] Create reusable skeleton loading component for web in `web/src/components/ui/Skeleton.tsx` — configurable rows and layout (FR-096)
- [ ] T045 [P] Create reusable inline error banner for web in `web/src/components/ui/ErrorBanner.tsx` — description, retry, dismiss; uses structured logger (FR-097)

**Checkpoint**: Foundation ready — Core Data + CloudKit configured, web auth + CloudKit wrappers in place, test infrastructure operational, localization files created, empty/loading/error components ready with tests. All foundational tests pass. User story implementation can now begin.

---

## Phase 3: User Story 9 - Cloud Sync via CloudKit (Priority: P1) 🎯 MVP Foundation

**Goal**: Establish CloudKit as the primary data store with automatic sync across devices. This is placed first because all other P1 stories depend on the persistence layer working end-to-end.

**Independent Test**: Create a task on one device, verify it appears on another device within seconds. Edit offline, reconnect, verify sync.

### Tests for US9 (Red — must fail before implementation)

- [ ] T046 [P] [US9] Write unit tests for CloudKitZoneService in `apple/Tests/UnitTests/Services/CloudKitZoneServiceTests.swift` — test zone creation, error handling
- [ ] T047 [P] [US9] Write unit tests for CloudKitSubscriptionService in `apple/Tests/UnitTests/Services/CloudKitSubscriptionServiceTests.swift` — test database/zone subscriptions
- [ ] T048 [P] [US9] Write unit tests for ConflictResolver in `apple/Tests/UnitTests/Services/ConflictResolverTests.swift` — test field-level merge, last-write-wins, TaskHistory logging
- [ ] T049 [P] [US9] Write unit tests for web sync service in `web/tests/unit/lib/sync.test.ts` — test auth method detection, CloudKit routing, polling, merge logic
- [ ] T050 [P] [US9] Write unit tests for auth API routes in `web/tests/unit/api/auth.test.ts` — test Apple provider, Credentials provider, JWT issuance

### Implementation for US9

- [ ] T051 [US9] Implement CloudKit zone setup service in `apple/Shared/Services/CloudKitZoneService.swift` — create PersonalData custom zone on first launch, handle zone creation errors, log via Logger
- [ ] T052 [US9] Implement CloudKit subscription service in `apple/Shared/Services/CloudKitSubscriptionService.swift` — CKDatabaseSubscription for private and shared databases, CKRecordZoneSubscription per project
- [ ] T053 [US9] Implement remote notification handler in `apple/Shared/Services/RemoteNotificationHandler.swift` — receive silent pushes (macOS and iOS), trigger CKFetchRecordZoneChangesOperation, merge into Core Data
- [ ] T054 [US9] Implement sync status UI component in `apple/Shared/Views/Components/SyncStatusIndicator.swift` — show up-to-date/syncing/error states with Liquid Glass styling, bind to SyncStatusService
- [ ] T055 [US9] Implement conflict resolution logging in `apple/Shared/Services/ConflictResolver.swift` — detect field-level merge vs last-write-wins, create TaskHistory entries for conflicts, log all resolutions
- [ ] T056 [P] [US9] Create auth pages in `web/src/app/auth/login/page.tsx` and `web/src/app/auth/register/page.tsx` — Sign in with Apple button, email/password form, skeleton loading states
- [ ] T057 [P] [US9] Implement auth API routes in `web/src/app/api/auth/[...nextauth]/route.ts` — Apple provider + Credentials provider using Auth.js
- [ ] T058 [US9] Implement web sync service in `web/src/lib/sync.ts` — detect auth method (Apple vs email), route to CloudKit JS or S2S API, poll for changes (10-30s interval), merge with IndexedDB cache, structured error logging

**Checkpoint**: CloudKit sync is operational. All US9 tests pass green. Offline changes queue and sync on reconnect.

---

## Phase 4: User Story 16 - User Accounts and Authentication (Priority: P1)

**Goal**: Enable user sign-up, login, profile management, and cross-device data access.

**Independent Test**: Register on web, log in on native, verify data syncs. Update profile, verify changes propagate.

### Tests for US16 (Red — must fail before implementation)

- [ ] T059 [P] [US16] Write unit tests for AuthenticationService in `apple/Tests/UnitTests/Services/AuthenticationServiceTests.swift` — test Apple ID sign-in flow, Keychain storage, session management
- [ ] T060 [P] [US16] Write unit tests for OnboardingService in `apple/Tests/UnitTests/Services/OnboardingServiceTests.swift` — test default Inbox creation, default labels, tutorial project, UserSettings defaults
- [ ] T061 [P] [US16] Write unit tests for user registration API in `web/tests/unit/api/register.test.ts` — test password hashing, CloudKit record creation, JWT response
- [ ] T062 [P] [US16] Write unit tests for onboarding in `web/tests/unit/lib/onboarding.test.ts` — test default data creation via CloudKit JS and S2S

### Implementation for US16

- [ ] T063 [US16] Implement Apple ID sign-in flow in `apple/Shared/Services/AuthenticationService.swift` — ASAuthorizationAppleIDProvider, credential storage in Keychain, session management
- [ ] T064 [US16] Implement user profile view model in `apple/Shared/ViewModels/UserProfileViewModel.swift` — display name, avatar, notification preferences, sign-out
- [ ] T065 [US16] Create user profile view in `apple/Shared/Views/Settings/UserProfileView.swift` — edit display name, avatar picker, notification toggle per event type; Liquid Glass styling
- [ ] T066 [US16] Implement first-launch setup in `apple/Shared/Services/OnboardingService.swift` — create default Inbox project, create default labels, create tutorial/onboarding project, create UserSettings entity with defaults
- [ ] T067 [P] [US16] Implement user registration API route in `web/src/app/api/auth/register/route.ts` — hash password, create user record in CloudKit public database, return JWT
- [ ] T068 [P] [US16] Create user profile page in `web/src/app/settings/profile/page.tsx` — display name, avatar, notification preferences; skeleton loading
- [ ] T069 [US16] Implement first-launch setup for web in `web/src/lib/onboarding.ts` — create default Inbox, labels, and UserSettings via appropriate CloudKit API (JS or S2S)

**Checkpoint**: Users can sign up, log in, and manage profiles. First-launch onboarding creates default data. All US16 tests pass green.

---

## Phase 5: User Story 1 - Core Task Management (Priority: P1) 🎯 MVP

**Goal**: Users can create, edit, complete, and delete tasks with two item types (Task and Note). Tasks live in Inbox by default. Markdown descriptions supported. All field changes tracked in history.

**Independent Test**: Create tasks and notes, edit title/description, mark complete (with undo delay), delete tasks. Verify Notes hide the completion checkbox. Verify change history records modifications.

### Tests for US1 (Red — must fail before implementation)

- [ ] T070 [P] [US1] Write unit tests for TaskHistoryService in `apple/Tests/UnitTests/Services/TaskHistoryServiceTests.swift` — test field change detection, oldValue/newValue recording, multiple field changes in single save
- [ ] T071 [P] [US1] Write unit tests for TaskListViewModel in `apple/Tests/UnitTests/ViewModels/TaskListViewModelTests.swift` — test fetch, sort, filter, completion toggle with delay, delete with undo
- [ ] T072 [P] [US1] Write unit tests for TaskEditorViewModel in `apple/Tests/UnitTests/ViewModels/TaskEditorViewModelTests.swift` — test create/edit, title validation, item type toggle, history tracking
- [ ] T073 [P] [US1] Write unit tests for task Zustand store in `web/tests/unit/lib/store-tasks.test.ts` — test CRUD, optimistic updates, sync
- [ ] T074 [P] [US1] Write unit tests for tasks API routes in `web/tests/unit/api/tasks.test.ts` — test GET/POST/PATCH/DELETE, CloudKit S2S proxying

### Implementation for US1

- [ ] T075 [US1] Implement TaskHistoryService in `apple/Shared/Services/TaskHistoryService.swift` — on any task save, compare changed fields (title, description, priority, dueDate, labels, project, section, completion status) against previous values and create TaskHistory entries with oldValue/newValue (FR-008)
- [ ] T076 [US1] Implement TaskListViewModel in `apple/Shared/ViewModels/TaskListViewModel.swift` — @FetchRequest for tasks, sorting, filtering by project/section, completion toggle with configurable delay, delete with undo
- [ ] T077 [US1] Implement TaskEditorViewModel in `apple/Shared/ViewModels/TaskEditorViewModel.swift` — create/edit task, validate title required, save to Core Data, call TaskHistoryService to track changes; support item type toggle (Task vs Note per FR-002)
- [ ] T078 [US1] Create task list view in `apple/Shared/Views/Tasks/TaskListView.swift` — display tasks with completion checkbox (hidden for Notes), title, priority flag, due date, label chips, attachment count; Liquid Glass materials; empty state when no tasks (FR-095); skeleton loading during fetch (FR-096)
- [ ] T079 [US1] Create task row component in `apple/Shared/Views/Tasks/TaskRowView.swift` — compact single-line task display with checkbox (conditional on itemType), title, metadata indicators, pin indicator
- [ ] T080 [US1] Create inline task editor in `apple/Shared/Views/Tasks/TaskEditorView.swift` — expandable editor with title, item type picker (Task/Note), Markdown description with spell check toggle (FR-007), priority picker, date picker, label selector, project/section selector, pin toggle (FR-055); localized strings via String Catalog
- [ ] T081 [US1] Implement Markdown rendering in `apple/Shared/Views/Components/MarkdownView.swift` — render bold, italic, links, lists, code blocks in task descriptions
- [ ] T082 [US1] Implement completion sound playback in `apple/Shared/Services/AudioService.swift` — play configurable audio tone on task completion
- [ ] T083 [US1] Create Inbox view in `apple/Shared/Views/Views/InboxView.swift` — show tasks where project.isInbox == true, sorted by sortOrder; first-launch onboarding prompt (FR-098); empty state with actionable hint
- [ ] T084 [P] [US1] Implement task Zustand store actions in `web/src/lib/store.ts` — CRUD operations, optimistic updates, sync with CloudKit
- [ ] T085 [P] [US1] Implement tasks API routes in `web/src/app/api/tasks/route.ts` (GET, POST) and `web/src/app/api/tasks/[id]/route.ts` (PATCH, DELETE) — CloudKit S2S proxy for email users
- [ ] T086 [US1] Create task list component in `web/src/components/tasks/TaskList.tsx` — render task rows with completion checkbox (hidden for Notes), inline editing; empty state and skeleton loading
- [ ] T087 [US1] Create task row component in `web/src/components/tasks/TaskRow.tsx` — checkbox (conditional on itemType), title, priority flag, due date, labels, attachment count, pin indicator
- [ ] T088 [US1] Create task editor component in `web/src/components/tasks/TaskEditor.tsx` — expandable inline editor with all task fields including item type toggle (Task/Note), Markdown editor using react-markdown, spellCheck attribute toggle (FR-007), pin toggle (FR-055); i18n keys
- [ ] T089 [US1] Create Inbox page in `web/src/app/inbox/page.tsx` — fetch and display inbox tasks, task creation button, onboarding prompt, empty state

**Checkpoint**: Core task CRUD works on all platforms. Task and Note item types distinguished. Change history tracked. Markdown renders. All US1 tests pass green.

---

## Phase 6: User Story 2 - Projects and Sections (Priority: P1)

**Goal**: Users can create projects with colors/icons, add sections, nest sub-projects, move tasks between projects/sections, archive projects.

**Independent Test**: Create projects, add sections, create tasks within them, move tasks, archive/unarchive projects.

### Tests for US2 (Red — must fail before implementation)

- [ ] T090 [P] [US2] Write unit tests for ProjectListViewModel in `apple/Tests/UnitTests/ViewModels/ProjectListViewModelTests.swift` — test create/edit/delete/archive, progress calculation, reordering
- [ ] T091 [P] [US2] Write unit tests for SectionViewModel in `apple/Tests/UnitTests/ViewModels/SectionViewModelTests.swift` — test CRUD, reordering
- [ ] T092 [P] [US2] Write unit tests for TaskMoveService in `apple/Tests/UnitTests/Services/TaskMoveServiceTests.swift` — test move between projects/sections, sortOrder update
- [ ] T093 [P] [US2] Write unit tests for projects API routes in `web/tests/unit/api/projects.test.ts` — test GET/POST/PATCH/DELETE, project tasks
- [ ] T094 [P] [US2] Write unit tests for project Zustand store in `web/tests/unit/lib/store-projects.test.ts` — test CRUD, archive, progress, section management

### Implementation for US2

- [ ] T095 [US2] Implement ProjectListViewModel in `apple/Shared/ViewModels/ProjectListViewModel.swift` — @FetchRequest for projects, create/edit/delete/archive, progress calculation, reordering
- [ ] T096 [US2] Implement SectionViewModel in `apple/Shared/ViewModels/SectionViewModel.swift` — create/edit/delete sections within a project, reordering
- [ ] T097 [US2] Create sidebar project list in `apple/Shared/Views/Projects/SidebarProjectListView.swift` — hierarchical project tree with sub-projects, color dots, progress indicators, drag-to-reorder; Liquid Glass sidebar
- [ ] T098 [US2] Create project detail view in `apple/Shared/Views/Projects/ProjectDetailView.swift` — list of sections with tasks, section headers, add section button; empty state per section
- [ ] T099 [US2] Create project editor sheet in `apple/Shared/Views/Projects/ProjectEditorView.swift` — name, color picker, icon picker (progress indicator or emoji), parent project selector; Liquid Glass sheet
- [ ] T100 [US2] Implement task move service in `apple/Shared/Services/TaskMoveService.swift` — move task between projects/sections, update sortOrder, create Activity entry
- [ ] T101 [P] [US2] Implement projects API routes in `web/src/app/api/projects/route.ts` (GET, POST) and `web/src/app/api/projects/[id]/route.ts` (PATCH, DELETE)
- [ ] T102 [P] [US2] Implement project tasks API route in `web/src/app/api/projects/[id]/tasks/route.ts` (GET)
- [ ] T103 [US2] Create sidebar project list component in `web/src/components/projects/ProjectSidebar.tsx` — hierarchical tree, color indicators, progress bars
- [ ] T104 [US2] Create project detail page in `web/src/app/project/[id]/page.tsx` — sections with task lists, section management, empty states
- [ ] T105 [US2] Create project editor dialog in `web/src/components/projects/ProjectEditor.tsx` — name, color picker, icon picker, parent selector

**Checkpoint**: Projects and sections fully functional. All US2 tests pass green.

---

## Phase 7: User Story 3 - Quick Add and Quick Find (Priority: P1)

**Goal**: Rapid task capture via keyboard shortcut with natural language parsing. Universal search across all entities.

**Independent Test**: Open Quick Add, type "Buy groceries tomorrow !1 @shopping #personal", verify parsing. Use Quick Find to locate tasks by name.

### Tests for US3 (Red — must fail before implementation)

- [ ] T106 [P] [US3] Write unit tests for QuickAddParser in `apple/Tests/UnitTests/Services/QuickAddParserTests.swift` — test title extraction, priority `!N`, label `@name`, project `#name`, natural language dates
- [ ] T107 [P] [US3] Write unit tests for SearchService in `apple/Tests/UnitTests/Services/SearchServiceTests.swift` — test full-text search, result grouping by type
- [ ] T108 [P] [US3] Write unit tests for web date parser in `web/tests/unit/lib/date-parser.test.ts` — test "tomorrow", "next Monday", "in 3 days", edge cases
- [ ] T109 [P] [US3] Write unit tests for search API in `web/tests/unit/api/search.test.ts` — test query matching, result grouping
- [ ] T110 [P] [US3] Write unit tests for web QuickAddParser in `web/tests/unit/lib/quick-add-parser.test.ts` — test `@` labels, `#` projects, `!` priorities, natural language dates in web context

### Implementation for US3

- [ ] T111 [US3] Implement Quick Add parser in `apple/Shared/Services/QuickAddParser.swift` — parse title, `!N` priority, `@label` lookup, `#project` lookup, natural language date (tomorrow, next Monday, in 3 days)
- [ ] T112 [US3] Implement QuickAddViewModel in `apple/Shared/ViewModels/QuickAddViewModel.swift` — parse input, resolve labels/projects, create task, "keep adding" mode, remember last project option, paste-from-clipboard shortcut to create task from clipboard content (FR-044)
- [ ] T113 [US3] Create Quick Add overlay in `apple/Shared/Views/Quick/QuickAddView.swift` — text field with live parsing preview, keyboard shortcut trigger, keep-adding toggle, paste-to-create button; Liquid Glass overlay
- [ ] T114 [US3] Implement search service in `apple/Shared/Services/SearchService.swift` — full-text search across tasks, projects, sections, labels using NSPredicate; results grouped by type
- [ ] T115 [US3] Implement QuickFindViewModel in `apple/Shared/ViewModels/QuickFindViewModel.swift` — debounced search, result grouping, keyboard navigation
- [ ] T116 [US3] Create Quick Find overlay in `apple/Shared/Views/Quick/QuickFindView.swift` — search field, grouped results list, keyboard navigation; Liquid Glass overlay; empty state for no results
- [ ] T117 [US3] Register global keyboard shortcuts in `apple/macOS/GlobalHotKey/GlobalHotKeyManager.swift` — Quick Add (configurable) and Quick Find (Cmd+F)
- [ ] T118 [P] [US3] Implement search API route in `web/src/app/api/search/route.ts` — query CloudKit for matching tasks, projects, labels
- [ ] T119 [US3] Create Quick Add dialog component in `web/src/components/quick/QuickAddDialog.tsx` — text input with parsing preview, keyboard shortcut trigger, paste-from-clipboard to create task (FR-044); i18n keys
- [ ] T120 [US3] Create Quick Find dialog component in `web/src/components/quick/QuickFindDialog.tsx` — search input, grouped results, keyboard navigation; empty state
- [ ] T121 [US3] Implement natural language date parser for web in `web/src/lib/date-parser.ts` — parse "tomorrow", "next Monday", "in 3 days", etc.
- [ ] T122 [US3] Implement Quick Add parser for web in `web/src/lib/quick-add-parser.ts` — parse `@` labels, `#` projects, `!` priorities, delegate date parsing to date-parser.ts

**Checkpoint**: Quick Add parses natural language input and creates tasks. Quick Find searches across all entities. All US3 tests pass green.

---

## Phase 8: User Story 4 - Due Dates, Scheduling, and Recurring Tasks (Priority: P2)

**Goal**: Tasks can have due dates, deadlines, and recurrence patterns. Overdue tasks highlighted. Recurring tasks regenerate on completion.

**Independent Test**: Set due dates on tasks, create recurring tasks with various patterns, complete a recurring task and verify new instance appears.

### Tests for US4 (Red — must fail before implementation)

- [ ] T123 [P] [US4] Write unit tests for RecurrenceService in `apple/Tests/UnitTests/Services/RecurrenceServiceTests.swift` — test next date calculation for daily/weekly/monthly/yearly, end conditions, edge cases
- [ ] T124 [P] [US4] Write unit tests for ScheduledViewModel in `apple/Tests/UnitTests/ViewModels/ScheduledViewModelTests.swift` — test overdue detection, date grouping, reschedule
- [ ] T125 [P] [US4] Write unit tests for web recurrence logic in `web/tests/unit/lib/recurrence.test.ts` — test next date calculation, end conditions, pattern serialization/deserialization
- [ ] T126 [P] [US4] Write unit tests for web scheduling store in `web/tests/unit/lib/store-scheduling.test.ts` — test overdue detection, date grouping, recurring task completion creating new instance

### Implementation for US4

- [ ] T127 [US4] Implement date picker component in `apple/Shared/Views/Components/DatePickerView.swift` — calendar date picker with optional time, natural language input field, quick presets (Today, Tomorrow, Next Week); Liquid Glass popover
- [ ] T128 [US4] Implement recurrence rule editor in `apple/Shared/Views/Components/RecurrenceRuleEditor.swift` — frequency selector (daily/weekly/monthly/yearly), interval, days of week, end condition (never/on date/after N)
- [ ] T129 [US4] Implement RecurrenceService in `apple/Shared/Services/RecurrenceService.swift` — on task completion, calculate next due date from recurrence rule JSON, create new task instance, handle end conditions
- [ ] T130 [US4] Create Scheduled view in `apple/Shared/Views/Views/ScheduledView.swift` — tasks grouped by date (Overdue, Today, Tomorrow, This Week, Later), calendar header visualization; empty state
- [ ] T131 [US4] Create Today view in `apple/Shared/Views/Views/TodayView.swift` — tasks due today with configurable sort order; empty state
- [ ] T132 [US4] Implement overdue detection and quick reschedule in `apple/Shared/ViewModels/ScheduledViewModel.swift` — identify overdue tasks, provide quick reschedule options (today, tomorrow, next week, pick date)
- [ ] T133 [P] [US4] Create Scheduled page in `web/src/app/scheduled/page.tsx` — date-grouped task list with overdue section; skeleton loading
- [ ] T134 [P] [US4] Create Today page in `web/src/app/today/page.tsx` — tasks due today; empty state
- [ ] T135 [US4] Create date picker and recurrence editor components in `web/src/components/tasks/DatePicker.tsx` and `web/src/components/tasks/RecurrenceEditor.tsx`
- [ ] T136 [US4] Implement recurrence logic for web in `web/src/lib/recurrence.ts` — next date calculation, end condition evaluation, pattern serialization

**Checkpoint**: Due dates, deadlines, and recurring tasks work. All US4 tests pass green.

---

## Phase 9: User Story 5 - Labels and Priorities (Priority: P2)

**Goal**: Users create labels with colors, assign to tasks, filter by label/priority. Labels view shows all labels with task counts.

**Independent Test**: Create labels, assign to tasks, set priorities, filter task list by label and priority.

### Tests for US5 (Red — must fail before implementation)

- [ ] T137 [P] [US5] Write unit tests for LabelViewModel in `apple/Tests/UnitTests/ViewModels/LabelViewModelTests.swift` — test CRUD, assign/remove, task count, public/private visibility
- [ ] T138 [P] [US5] Write unit tests for FilterViewModel in `apple/Tests/UnitTests/ViewModels/FilterViewModelTests.swift` — test priority filter, label filter, compound filters
- [ ] T139 [P] [US5] Write unit tests for labels API in `web/tests/unit/api/labels.test.ts` — test GET, POST, label assignment
- [ ] T140 [P] [US5] Write unit tests for label Zustand store in `web/tests/unit/lib/store-labels.test.ts` — test CRUD, assign/remove from tasks, task count per label, public/private toggle

### Implementation for US5

- [ ] T141 [US5] Implement LabelViewModel in `apple/Shared/ViewModels/LabelViewModel.swift` — CRUD labels, assign/remove from tasks, task count per label
- [ ] T142 [US5] Create label manager view in `apple/Shared/Views/Components/LabelManagerView.swift` — create/edit/delete labels with name and color picker
- [ ] T143 [US5] Create label selector component in `apple/Shared/Views/Components/LabelSelectorView.swift` — multi-select label picker for task editor, search/filter labels
- [ ] T144 [US5] Create Labels view in `apple/Shared/Views/Views/LabelsView.swift` — list all labels with task counts, tap to show filtered tasks; empty state
- [ ] T145 [US5] Implement priority and label filtering in `apple/Shared/ViewModels/FilterViewModel.swift` — filter tasks by priority level, label, due date, section
- [ ] T146 [P] [US5] Implement labels API routes in `web/src/app/api/labels/route.ts` (GET, POST) and label management
- [ ] T147 [US5] Create Labels page in `web/src/app/labels/page.tsx` — label list with task counts, click to filter; empty state
- [ ] T148 [US5] Create filter bar component in `web/src/components/tasks/FilterBar.tsx` — priority filter, label filter, due date filter dropdowns

**Checkpoint**: Labels and priorities fully functional. All US5 tests pass green.

---

## Phase 10: User Story 6 - Multiple Views (Priority: P2)

**Goal**: Provide different perspectives on tasks: Today, Scheduled, Completed, Board/Kanban, Pinboard, All Items, and filter views.

**Independent Test**: Navigate between views, verify correct task display. Switch a project between list and board view.

### Tests for US6 (Red — must fail before implementation)

- [ ] T149 [P] [US6] Write unit tests for SidebarViewModel in `apple/Tests/UnitTests/ViewModels/SidebarViewModelTests.swift` — test view configuration, ordering, home view selection
- [ ] T150 [P] [US6] Write unit tests for SortViewModel in `apple/Tests/UnitTests/ViewModels/SortViewModelTests.swift` — test sort by name, due date, priority, custom order
- [ ] T151 [P] [US6] Write unit tests for BoardViewModel in `apple/Tests/UnitTests/ViewModels/BoardViewModelTests.swift` — test section-to-column mapping, card ordering, view mode toggle
- [ ] T152 [P] [US6] Write unit tests for web board store in `web/tests/unit/lib/store-board.test.ts` — test section-to-column mapping, card move between columns, view mode toggle

### Implementation for US6

- [ ] T153 [US6] Create Completed view in `apple/Shared/Views/Views/CompletedView.swift` — paginated list of completed tasks (15 per page), load more on scroll; skeleton loading
- [ ] T154 [US6] Create Pinboard view in `apple/Shared/Views/Views/PinboardView.swift` — all pinned tasks across projects; empty state
- [ ] T155 [US6] Create All Items view in `apple/Shared/Views/Views/AllItemsView.swift` — all tasks grouped by project
- [ ] T156 [P] [US6] Create filter views in `apple/Shared/Views/Views/FilterViews/` — AnytimeView.swift (no due date), TomorrowView.swift, RepeatingView.swift, UnlabeledView.swift; each with empty state
- [ ] T157 [US6] Implement Board (Kanban) view in `apple/Shared/Views/Projects/BoardView.swift` — sections as columns, tasks as cards, horizontal scroll; Liquid Glass card styling
- [ ] T158 [US6] Implement sidebar view configuration in `apple/Shared/ViewModels/SidebarViewModel.swift` — configurable view list, ordering, home view selection
- [ ] T159 [US6] Create sidebar navigation in `apple/Shared/Views/Components/SidebarView.swift` — built-in views (Inbox, Today, Scheduled, etc.), projects tree, configurable visibility and order; Liquid Glass sidebar
- [ ] T160 [P] [US6] Create Board view page in `web/src/app/project/[id]/board/page.tsx` — Kanban columns with task cards; skeleton loading
- [ ] T161 [P] [US6] Create Completed, Pinboard, All Items pages in `web/src/app/completed/page.tsx`, `web/src/app/pinboard/page.tsx`, `web/src/app/all/page.tsx`; each with empty states
- [ ] T162 [US6] Implement view sorting options in `apple/Shared/ViewModels/SortViewModel.swift` — sort by name, due date, date added, priority, custom order (asc/desc)

**Checkpoint**: All views render correctly. Board view shows sections as columns. All US6 tests pass green.

---

## Phase 11: User Story 7 - Sub-tasks (Priority: P2)

**Goal**: Tasks can have one level of sub-tasks. Parent shows sub-task progress. Completed sub-tasks can be hidden.

**Independent Test**: Add sub-tasks to a task, complete them individually, verify progress display. Attempt to nest sub-tasks (should be prevented).

### Tests for US7 (Red — must fail before implementation)

- [ ] T163 [P] [US7] Write unit tests for SubtaskViewModel in `apple/Tests/UnitTests/ViewModels/SubtaskViewModelTests.swift` — test add/remove/complete, progress calculation, nesting prevention
- [ ] T164 [P] [US7] Write unit tests for web subtask store in `web/tests/unit/lib/store-subtasks.test.ts` — test add/remove/complete, progress calculation, nesting prevention

### Implementation for US7

- [ ] T165 [US7] Implement SubtaskViewModel in `apple/Shared/ViewModels/SubtaskViewModel.swift` — add/remove/complete sub-tasks, progress calculation, prevent nesting beyond 1 level
- [ ] T166 [US7] Create sub-task list component in `apple/Shared/Views/Tasks/SubtaskListView.swift` — nested under parent task, add sub-task input, toggle completed visibility
- [ ] T167 [US7] Update task row to show sub-task progress indicator in `apple/Shared/Views/Tasks/TaskRowView.swift` — "2/5 complete" badge
- [ ] T168 [US7] Create sub-task components for web in `web/src/components/tasks/SubtaskList.tsx` — add/complete/delete sub-tasks, progress bar

**Checkpoint**: Sub-tasks work with progress tracking. All US7 tests pass green.

---

## Phase 12: User Story 17 - Shared Projects and Collaboration (Priority: P2)

**Goal**: Users share projects via CKShare, invite members by email, assign tasks, enforce role-based permissions. In-app notifications for collaboration events.

**Independent Test**: Create a shared project, invite a collaborator, assign tasks, verify permissions and notifications.

### Tests for US17 (Red — must fail before implementation)

- [ ] T169 [P] [US17] Write unit tests for ShareService in `apple/Tests/UnitTests/Services/ShareServiceTests.swift` — test zone creation, CKShare, participant management, role mapping
- [ ] T170 [P] [US17] Write unit tests for PermissionService in `apple/Tests/UnitTests/Services/PermissionServiceTests.swift` — test viewer/editor/owner permission enforcement
- [ ] T171 [P] [US17] Write unit tests for InAppNotificationService in `apple/Tests/UnitTests/Services/InAppNotificationServiceTests.swift` — test notification creation per event type, preference filtering
- [ ] T172 [P] [US17] Write unit tests for project sharing API in `web/tests/unit/api/share.test.ts` — test invitation, member management
- [ ] T173 [P] [US17] Write unit tests for notification API in `web/tests/unit/api/notifications.test.ts` — test GET notifications, PATCH mark read, unread count
- [ ] T174 [P] [US17] Write unit tests for web notification store in `web/tests/unit/lib/store-notifications.test.ts` — test notification list, mark read, unread count, preference filtering

### Implementation for US17

- [ ] T175 [US17] Implement CKShare service in `apple/Shared/Services/ShareService.swift` — create custom CKRecordZone per shared project, create CKShare, add participants by email, manage roles (owner/readWrite/readOnly); structured logging
- [ ] T176 [US17] Implement share acceptance handler in `apple/Shared/Services/ShareAcceptanceHandler.swift` — handle CKAcceptSharesOperation, add shared zone to local stores, create ProjectMembership records
- [ ] T177 [US17] Create share UI integration in `apple/Shared/Views/Projects/ShareProjectView.swift` — UICloudSharingController (iOS) / NSSharingServicePicker (macOS), member list with roles, invite by email
- [ ] T178 [US17] Implement role-based permission enforcement in `apple/Shared/Services/PermissionService.swift` — viewer cannot edit, editor cannot delete project or manage members, owner has full control
- [ ] T179 [US17] Implement task assignment in `apple/Shared/ViewModels/TaskAssignmentViewModel.swift` — assign/unassign members to tasks, "Assigned to me" filter
- [ ] T180 [US17] Create "Assigned to me" view in `apple/Shared/Views/Views/AssignedToMeView.swift` — all tasks assigned to current user across shared projects; empty state
- [ ] T181 [US17] Implement in-app notification service in `apple/Shared/Services/InAppNotificationService.swift` — create Notification entities for invitations, assignments, completions, comments; notification preferences per event type (FR-082, FR-087)
- [ ] T182 [US17] Create in-app notification center in `apple/Shared/Views/Components/NotificationCenterView.swift` — notification list with read/unread, tap to navigate to target entity; Liquid Glass styling
- [ ] T183 [P] [US17] Implement project sharing API route in `web/src/app/api/projects/[id]/share/route.ts` — create invitation, manage members
- [ ] T184 [P] [US17] Implement notification API routes in `web/src/app/api/notifications/route.ts` (GET) and `web/src/app/api/notifications/[id]/route.ts` (PATCH — mark read)
- [ ] T185 [P] [US17] Create notification center component in `web/src/components/layout/NotificationCenter.tsx` — dropdown with unread/all notifications, mark read
- [ ] T186 [US17] Create shared project member management UI in `web/src/components/projects/MemberManager.tsx` — invite by email, role selector, remove member

**Checkpoint**: Project sharing works. Roles enforced. Notifications delivered. All US17 tests pass green.

---

## Phase 13: User Story 8 - Reminders and Notifications (Priority: P3)

**Goal**: Users set absolute or relative reminders on tasks. Desktop/push notifications fire at the correct time. Snooze supported.

**Independent Test**: Set a reminder on a task, wait for it to fire, verify notification appears. Test snooze.

### Tests for US8 (Red — must fail before implementation)

- [ ] T187 [P] [US8] Write unit tests for ReminderService in `apple/Tests/UnitTests/Services/ReminderServiceTests.swift` — test absolute/relative scheduling, snooze, auto-reminder opt-in, UNNotification request creation
- [ ] T188 [P] [US8] Write unit tests for NotificationHandler in `apple/Tests/UnitTests/Services/NotificationHandlerTests.swift` — test notification tap navigation, snooze action, dismiss action

### Implementation for US8

- [ ] T189 [US8] Implement ReminderService in `apple/Shared/Services/ReminderService.swift` — schedule UNUserNotificationCenter local notifications for absolute/relative reminders, handle snooze, automatic reminders for tasks with due dates (opt-in via global setting per FR-031)
- [ ] T190 [US8] Create reminder editor component in `apple/Shared/Views/Components/ReminderEditorView.swift` — add/remove reminders, absolute time picker, relative offset selector; localized strings
- [ ] T191 [US8] Implement notification handling in `apple/Shared/Services/NotificationHandler.swift` — handle notification tap (navigate to task), snooze action, dismiss action
- [ ] T192 [US8] Implement background notification support in `apple/macOS/MenuBar/MenuBarManager.swift` — keep app alive via NSStatusItem for background reminder delivery

**Checkpoint**: Reminders fire correctly. All US8 tests pass green.

---

## Phase 14: User Story 10 - Drag and Drop Organization (Priority: P3)

**Goal**: Drag and drop to reorder tasks, move between sections/projects, reorder projects in sidebar, and move cards in board view.

**Independent Test**: Drag tasks within a list, between sections, and between board columns.

### Tests for US10 (Red — must fail before implementation)

- [ ] T193 [P] [US10] Write unit tests for DragDropService in `apple/Tests/UnitTests/Services/DragDropServiceTests.swift` — test sortOrder recalculation (midpoint algorithm), move between sections, move between projects, sub-task drop validation
- [ ] T194 [P] [US10] Write unit tests for web DnD task list in `web/tests/unit/components/DraggableTaskList.test.tsx` — test reorder within list, move between sections, sortOrder update via @dnd-kit
- [ ] T195 [P] [US10] Write unit tests for web DnD board in `web/tests/unit/components/DraggableBoard.test.tsx` — test card move between columns, column reorder via @dnd-kit

### Implementation for US10

- [ ] T196 [US10] Implement drag and drop for task reordering in `apple/Shared/Views/Tasks/TaskListView.swift` — onMove modifier, update sortOrder using midpoint algorithm
- [ ] T197 [US10] Implement drag and drop between sections in `apple/Shared/Views/Projects/ProjectDetailView.swift` — drop task on section header to move, update section reference and sortOrder
- [ ] T198 [US10] Implement drag and drop in Board view in `apple/Shared/Views/Projects/BoardView.swift` — drag cards between columns, update section reference
- [ ] T199 [US10] Implement drag-to-create-subtask in `apple/Shared/Views/Tasks/TaskListView.swift` — drop task onto another task to make it a sub-task (prevent if target is already a sub-task)
- [ ] T200 [P] [US10] Implement drag and drop for web task lists in `web/src/components/tasks/DraggableTaskList.tsx` using @dnd-kit
- [ ] T201 [P] [US10] Implement drag and drop for web Board view in `web/src/components/projects/DraggableBoard.tsx` — drag cards between columns using @dnd-kit

**Checkpoint**: Drag and drop works across both platforms. All US10 tests pass green.

---

## Phase 15: User Story 11 - Attachments (Priority: P3)

**Goal**: Users attach files (stored as CKAsset) and links to tasks. Attachment count shown on task rows.

**Independent Test**: Attach a file and a link to a task, verify they appear in task detail.

### Tests for US11 (Red — must fail before implementation)

- [ ] T202 [P] [US11] Write unit tests for AttachmentService in `apple/Tests/UnitTests/Services/AttachmentServiceTests.swift` — test file add, link add, delete, file size validation
- [ ] T203 [P] [US11] Write unit tests for web attachment store in `web/tests/unit/lib/store-attachments.test.ts` — test file upload, link add, delete, size validation, optimistic updates

### Implementation for US11

- [ ] T204 [US11] Implement AttachmentService in `apple/Shared/Services/AttachmentService.swift` — add file (store as CKAsset via Core Data external storage), add link, delete attachment, file size validation
- [ ] T205 [US11] Create attachment list component in `apple/Shared/Views/Components/AttachmentListView.swift` — display attachments with type icon, name, open/delete actions, add file/link buttons
- [ ] T206 [US11] Update task row and editor to show attachment count badge and attachment section
- [ ] T207 [US11] Create attachment components for web in `web/src/components/tasks/AttachmentList.tsx` — display attachments, add file/link, delete; upload progress indicator

**Checkpoint**: File and link attachments work. All US11 tests pass green.

---

## Phase 16: User Story 12 - Settings and Personalization (Priority: P3)

**Goal**: Users customize theme, font scale, slim mode, sidebar views, home view, completion behavior, and other preferences.

**Independent Test**: Change each setting and verify the app updates accordingly.

### Tests for US12 (Red — must fail before implementation)

- [ ] T208 [P] [US12] Write unit tests for SettingsViewModel in `apple/Tests/UnitTests/ViewModels/SettingsViewModelTests.swift` — test read/write UserSettings, theme application, font scale
- [ ] T209 [P] [US12] Write unit tests for ThemeService in `apple/Tests/UnitTests/Services/ThemeServiceTests.swift` — test Light/Dark/Dark Blue application, system appearance follow
- [ ] T210 [P] [US12] Write unit tests for web ThemeProvider in `web/tests/unit/components/ThemeProvider.test.tsx` — test Light/Dark/Dark Blue CSS class application, system preference detection, font scale CSS variables
- [ ] T211 [P] [US12] Write unit tests for web settings store in `web/tests/unit/lib/store-settings.test.ts` — test read/write settings, sync with CloudKit, default values

### Implementation for US12

- [ ] T212 [US12] Implement SettingsViewModel in `apple/Shared/ViewModels/SettingsViewModel.swift` — read/write UserSettings entity, observe changes, apply theme/font/layout
- [ ] T213 [US12] Implement theme service in `apple/Shared/Services/ThemeService.swift` — apply Light/Dark/Dark Blue themes with Liquid Glass materials, follow system appearance option, font scale adjustment
- [ ] T214 [US12] Create settings view in `apple/Shared/Views/Settings/SettingsView.swift` — organized sections: Appearance, Behavior, Sidebar, Quick Add, General; localized strings via String Catalog
- [ ] T215 [US12] Implement window state persistence save/restore logic in `apple/macOS/WindowManagement/WindowStateManager.swift` (stub created in T035)
- [ ] T216 [US12] Implement auto-launch at startup in `apple/macOS/MacApp.swift` — register/unregister login item (macOS only; FR-069)
- [ ] T217 [P] [US12] Create settings page in `web/src/app/settings/page.tsx` — all settings mirroring native, stored via CloudKit; i18n keys
- [ ] T218 [P] [US12] Implement theme provider for web in `web/src/components/layout/ThemeProvider.tsx` — Light/Dark/Dark Blue CSS themes with glassmorphism approximation, system preference detection, font scale CSS variables

**Checkpoint**: All settings functional and synced. All US12 tests pass green.

---

## Phase 17: User Story 13 - Backup and Data Management (Priority: P3)

**Goal**: Users create and restore backups of all data. Integrity verification on startup. Migration from predecessor apps.

**Independent Test**: Create a backup, make changes, restore backup, verify data reverted.

### Tests for US13 (Red — must fail before implementation)

- [ ] T219 [P] [US13] Write unit tests for BackupService in `apple/Tests/UnitTests/Services/BackupServiceTests.swift` — test export, import, integrity verification, corrupt data handling
- [ ] T220 [P] [US13] Write unit tests for MigrationService in `apple/Tests/UnitTests/Services/MigrationServiceTests.swift` — test JSON/CSV import, field mapping, duplicate handling

### Implementation for US13

- [ ] T221 [US13] Implement BackupService in `apple/Shared/Services/BackupService.swift` — export all Core Data entities to JSON/ZIP file, import from backup file, data integrity verification on startup (FR-070, FR-071)
- [ ] T222 [US13] Implement MigrationService in `apple/Shared/Services/MigrationService.swift` — import data from predecessor app formats (JSON/CSV), map external fields to Core Data entities, handle duplicates (FR-072)
- [ ] T223 [US13] Create backup and migration management view in `apple/Shared/Views/Settings/BackupView.swift` — create backup button, restore from file picker, import from predecessor app, integrity status

**Checkpoint**: Backup and migration work. All US13 tests pass green.

---

## Phase 18: User Story 14 - Multi-Select and Bulk Operations (Priority: P3)

**Goal**: Users select multiple tasks and perform bulk move, complete, delete, and label assignment.

**Independent Test**: Select multiple tasks, perform bulk complete, bulk move, bulk delete.

### Tests for US14 (Red — must fail before implementation)

- [ ] T224 [P] [US14] Write unit tests for MultiSelectViewModel in `apple/Tests/UnitTests/ViewModels/MultiSelectViewModelTests.swift` — test selection, bulk complete/delete/move
- [ ] T225 [P] [US14] Write unit tests for web multi-select store in `web/tests/unit/lib/store-multiselect.test.ts` — test selection toggle, range select, bulk complete/delete/move, clear selection

### Implementation for US14

- [ ] T226 [US14] Implement MultiSelectViewModel in `apple/Shared/ViewModels/MultiSelectViewModel.swift` — selection state management, bulk complete/delete/move, selection count
- [ ] T227 [US14] Create multi-select toolbar in `apple/Shared/Views/Components/MultiSelectToolbar.swift` — bulk action buttons, selection count indicator; Liquid Glass toolbar
- [ ] T228 [US14] Integrate multi-select into task list views — Cmd+click to toggle selection, shift+click for range select
- [ ] T229 [P] [US14] Create multi-select toolbar for web in `web/src/components/tasks/MultiSelectToolbar.tsx` — bulk actions with Ctrl+click selection

**Checkpoint**: Multi-select and bulk operations work. All US14 tests pass green.

---

## Phase 19: User Story 15 - Calendar Integration (Priority: P3)

**Goal**: System calendar events displayed alongside tasks in Scheduled view.

**Independent Test**: Enable calendar integration, verify events appear in Scheduled view.

### Tests for US15 (Red — must fail before implementation)

- [ ] T230 [P] [US15] Write unit tests for CalendarService in `apple/Tests/UnitTests/Services/CalendarServiceTests.swift` — test EventKit access, event fetch, event creation from task

### Implementation for US15

- [ ] T231 [US15] Implement CalendarService in `apple/Shared/Services/CalendarService.swift` — request EventKit access, fetch calendar events for date range, create calendar event from task
- [ ] T232 [US15] Integrate calendar events into Scheduled view in `apple/Shared/Views/Views/ScheduledView.swift` — interleave calendar events with tasks, event detail popover

**Checkpoint**: Calendar events appear alongside tasks. All US15 tests pass green.

---

## Phase 20: User Story 18 - Activity Feed and Comments (Priority: P3)

**Goal**: Shared projects show an activity feed. Tasks in shared projects support comments.

**Independent Test**: Make changes in a shared project, verify activity feed. Add comments, verify all members see them.

### Tests for US18 (Red — must fail before implementation)

- [ ] T233 [P] [US18] Write unit tests for ActivityService in `apple/Tests/UnitTests/Services/ActivityServiceTests.swift` — test activity creation on task create/complete/assign/move
- [ ] T234 [P] [US18] Write unit tests for CommentService in `apple/Tests/UnitTests/Services/CommentServiceTests.swift` — test add/delete, member notification
- [ ] T235 [P] [US18] Write unit tests for activity API in `web/tests/unit/api/activity.test.ts` — test GET activity feed, pagination, filtering by action type
- [ ] T236 [P] [US18] Write unit tests for web comment store in `web/tests/unit/lib/store-comments.test.ts` — test add/delete comment, optimistic update, notification trigger

### Implementation for US18

- [ ] T237 [US18] Implement ActivityService in `apple/Shared/Services/ActivityService.swift` — create Activity entries on task create/complete/assign/move/comment in shared projects
- [ ] T238 [US18] Create activity feed view in `apple/Shared/Views/Projects/ActivityFeedView.swift` — chronological list, 50 entries paginated; skeleton loading; empty state
- [ ] T239 [US18] Implement CommentService in `apple/Shared/Services/CommentService.swift` — add/delete comments on tasks in shared projects, notify members
- [ ] T240 [US18] Create comment section in `apple/Shared/Views/Tasks/CommentSectionView.swift` — chronological comment list, add comment input; localized strings
- [ ] T241 [P] [US18] Implement activity API route in `web/src/app/api/projects/[id]/activity/route.ts` (GET)
- [ ] T242 [US18] Create activity feed and comments components for web in `web/src/components/projects/ActivityFeed.tsx` and `web/src/components/tasks/CommentSection.tsx`; empty states

**Checkpoint**: Activity feed and comments work. All US18 tests pass green.

---

## Phase 21: Polish & Cross-Cutting Concerns

**Purpose**: Platform-specific features, push notification infrastructure, keyboard shortcuts, PWA, and end-to-end tests

### End-to-End Tests

- [ ] T243 [P] Write Playwright E2E test for task creation flow in `web/tests/e2e/task-creation.spec.ts` — sign in, create task, verify in Inbox, edit, complete, delete
- [ ] T244 [P] Write Playwright E2E test for project management flow in `web/tests/e2e/project-management.spec.ts` — create project, add sections, move tasks, archive
- [ ] T245 [P] Write Playwright E2E test for Quick Add flow in `web/tests/e2e/quick-add.spec.ts` — open dialog, type with shortcuts, verify parsed task
- [ ] T246 [P] Write integration tests for CloudKit sync in `apple/Tests/IntegrationTests/CloudKitSyncTests.swift` — test offline edit → reconnect → sync, conflict resolution
- [ ] T247 [P] Write Playwright E2E test for collaboration flow in `web/tests/e2e/collaboration.spec.ts` — share project, invite member, assign task, verify notification, check permissions
- [ ] T248 [P] Write Playwright E2E test for settings and theming in `web/tests/e2e/settings.spec.ts` — change theme (Light/Dark/Dark Blue), adjust font scale, verify CSS changes persist
- [ ] T249 [P] Write Playwright E2E test for offline → reconnect sync in `web/tests/e2e/offline-sync.spec.ts` — create tasks offline (service worker), reconnect, verify sync to server

### Implementation

- [ ] T250 Implement keyboard shortcut system in `apple/Shared/Services/KeyboardShortcutService.swift` — register shortcuts for all major actions, disable single-key shortcuts when text fields are focused
- [ ] T251 [P] Implement menu bar presence in `apple/macOS/MenuBar/MenuBarManager.swift` — NSStatusItem with quick actions menu, background notification support, global Quick Add hotkey
- [ ] T252 [P] Implement iOS widgets in `apple/iOS/Widgets/` — today tasks widget, quick add widget using WidgetKit
- [ ] T253 [P] Implement iOS share extension in `apple/iOS/ShareExtension/` — Quick Add from share sheet
- [ ] T254 [P] Implement Web Push notification relay in `server/push-relay/index.ts` — subscribe to CloudKit changes via S2S, determine affected web users, send VAPID-signed Web Push notifications
- [ ] T255 [P] Implement VAPID key management in `server/push-relay/vapid.ts` — generate/store VAPID keys
- [ ] T256 [P] Implement web push subscription in `web/src/app/api/push/subscribe/route.ts` — register browser for push notifications
- [ ] T257 [P] Create service worker in `web/public/sw.js` using Serwist — cache static assets for PWA, handle push events, display browser notifications, add PWA install prompt
- [ ] T258 [P] Implement invitation email templates in `server/email/templates/` — project invitation email, accepted/declined confirmation
- [ ] T259 Performance optimization — batch CloudKit operations in chunks of 400, lazy loading for large task lists, debounce search queries
- [ ] T260 Run quickstart.md validation — verify all 7 integration scenarios work end-to-end
- [ ] T261 Final localization audit — verify all UI strings use String Catalog (native) / i18n keys (web), no hardcoded English strings, system locale for dates/numbers (FR-099, FR-100)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion — BLOCKS all user stories
- **US9 Cloud Sync (Phase 3)**: Depends on Foundational — establishes the persistence/sync pipeline
- **US16 Auth (Phase 4)**: Depends on Phase 3 — uses CloudKit containers
- **US1 Tasks (Phase 5)**: Depends on Phase 4 — needs user context and persistence
- **US2 Projects (Phase 6)**: Depends on Phase 5 — tasks must exist to be organized
- **US3 Quick Add/Find (Phase 7)**: Depends on Phase 5 + Phase 6 — references tasks, projects, labels
- **US4 Scheduling (Phase 8)**: Depends on Phase 5 — adds dates to existing tasks
- **US5 Labels (Phase 9)**: Depends on Phase 5 — adds labels to existing tasks
- **US6 Views (Phase 10)**: Depends on Phases 5, 6, 8, 9 — views need all metadata populated
- **US7 Sub-tasks (Phase 11)**: Depends on Phase 5 — adds child relationship to tasks
- **US17 Shared Projects (Phase 12)**: Depends on Phases 4, 6 — needs users and projects; includes notifications
- **US8 Reminders (Phase 13)**: Depends on Phase 8 — needs due dates for relative reminders
- **US10 Drag and Drop (Phase 14)**: Depends on Phases 5, 6, 10 — needs task lists, projects, board view
- **US11 Attachments (Phase 15)**: Depends on Phase 5 — adds files/links to tasks
- **US12 Settings (Phase 16)**: Depends on Phase 3 — settings sync via CloudKit
- **US13 Backup (Phase 17)**: Depends on Phase 5 — needs data to backup
- **US14 Multi-Select (Phase 18)**: Depends on Phase 5 — needs task list views
- **US15 Calendar (Phase 19)**: Depends on Phase 8 — needs Scheduled view
- **US18 Activity/Comments (Phase 20)**: Depends on Phase 12 — needs shared projects and notifications
- **Polish (Phase 21)**: Depends on all desired user stories being complete

### User Story Dependencies

```
Phase 1: Setup
  └── Phase 2: Foundational (tests → implementation)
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

### TDD Workflow Within Each User Story

1. Write all test tasks for the story (Red — tests MUST fail)
2. Verify tests fail (confirm no false positives)
3. Write implementation tasks (Green — make tests pass)
4. Refactor while keeping tests green
5. Story checkpoint: all tests pass, feature independently testable

### Parallel Opportunities

**Within Setup (Phase 1)**: T003-T012 can all run in parallel after T001/T002

**Within Foundational (Phase 2)**: All test tasks (T013-T025) in parallel, then all implementation tasks (T026-T045) in parallel after T026

**Across P2 stories**: US4, US5, US7 can run in parallel after P1

**Within each story**: Test tasks marked [P] run in parallel; then implementation tasks marked [P] run in parallel

---

## Parallel Example: Phase 5 (User Story 1 - Core Tasks)

```bash
# Step 1: Launch all tests in parallel (Red):
Task: "T070 Write unit tests for TaskHistoryService"
Task: "T071 Write unit tests for TaskListViewModel"
Task: "T072 Write unit tests for TaskEditorViewModel"
Task: "T073 Write unit tests for task Zustand store"
Task: "T074 Write unit tests for tasks API routes"

# Step 2: Verify all tests fail (Red confirmed)

# Step 3: Launch implementation in parallel where possible (Green):
Task: "T075 Implement TaskHistoryService"
Task: "T084 Implement task Zustand store"
Task: "T085 Implement tasks API routes"

# Step 4: Sequential implementation (depends on above):
Task: "T076 Implement TaskListViewModel"
Task: "T078 Create task list view"
Task: "T086 Create task list component (web)"

# Step 5: Verify all tests pass (Green confirmed)
```

---

## Implementation Strategy

### MVP First (Phases 1-5: Setup → Foundational → CloudKit → Auth → Core Tasks)

1. Complete Phase 1: Setup — project structure, test infra, localization, logging
2. Complete Phase 2: Foundational — tests first, then Core Data, CloudKit, auth, base UI, empty/loading/error components
3. Complete Phase 3: US9 Cloud Sync — tests first, then persistence and sync pipeline
4. Complete Phase 4: US16 Auth — tests first, then user sign-in and onboarding
5. Complete Phase 5: US1 Core Tasks — tests first, then task CRUD with TDD
6. **STOP and VALIDATE**: All tests green, basic task CRUD works, syncs across devices
7. Deploy/demo as MVP

### Incremental Delivery (P1 → P2 → P3)

1. **P1 Complete** (Phases 1-7): Setup + CloudKit + Auth + Tasks + Projects + Quick Add → Full personal task manager
2. **P2 Complete** (Phases 8-12): Scheduling + Labels + Views + Sub-tasks + Sharing (with notifications) → Power user features + collaboration
3. **P3 Complete** (Phases 13-21): Reminders + DnD + Attachments + Settings + Backup/Migration + Multi-select + Calendar + Activity + Polish + E2E tests → Full feature parity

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
| Total tasks | 261 |
| Phase 1: Setup | 12 |
| Phase 2: Foundational | 33 (13 tests + 20 impl) |
| US9 Cloud Sync (P1) | 13 (5 tests + 8 impl) |
| US16 Auth (P1) | 11 (4 tests + 7 impl) |
| US1 Core Tasks (P1) | 20 (5 tests + 15 impl) |
| US2 Projects (P1) | 16 (5 tests + 11 impl) |
| US3 Quick Add/Find (P1) | 17 (5 tests + 12 impl) |
| US4 Scheduling (P2) | 14 (4 tests + 10 impl) |
| US5 Labels (P2) | 12 (4 tests + 8 impl) |
| US6 Views (P2) | 14 (4 tests + 10 impl) |
| US7 Sub-tasks (P2) | 6 (2 tests + 4 impl) |
| US17 Shared Projects (P2) | 18 (6 tests + 12 impl) |
| US8 Reminders (P3) | 6 (2 tests + 4 impl) |
| US10 Drag and Drop (P3) | 9 (3 tests + 6 impl) |
| US11 Attachments (P3) | 6 (2 tests + 4 impl) |
| US12 Settings (P3) | 11 (4 tests + 7 impl) |
| US13 Backup (P3) | 5 (2 tests + 3 impl) |
| US14 Multi-Select (P3) | 6 (2 tests + 4 impl) |
| US15 Calendar (P3) | 3 (1 test + 2 impl) |
| US18 Activity/Comments (P3) | 10 (4 tests + 6 impl) |
| Polish & Cross-Cutting | 19 (7 E2E tests + 12 impl) |
| **Total test tasks** | **82** |
| **Total implementation tasks** | **179** |

---

## Notes

- TDD is **NON-NEGOTIABLE** per constitution Principle VII and FR-088
- Within each story: write tests FIRST (Red), verify they fail, then implement (Green), then refactor
- [P] tasks = different files, no dependencies — can be parallelized
- [Story] label maps task to specific user story for traceability
- All UI views MUST include empty states (FR-095), skeleton loading (FR-096), and error banners (FR-097) where applicable
- All UI strings MUST use String Catalogs (native) / i18n keys (web) — no hardcoded English (FR-099)
- All error/sync/conflict events MUST use structured logging (FR-092)
- Native UI MUST use Liquid Glass design system (constitution Principle VIII)
- CloudKit operations MUST batch in chunks of 400 records max
- All Core Data attributes MUST be optional (CloudKit limitation) — validate at application level
- iOS background notifications rely on APNs silent push (T053), not a separate background mode
- FR-069 (auto-launch at startup) applies to macOS only
- Every user story has both native AND web test coverage where applicable
