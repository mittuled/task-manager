# Feature Specification: Task Manager Application

**Feature Branch**: `001-task-manager-app`
**Created**: 2026-02-18
**Status**: Draft
**Input**: User description: "Build a comprehensive task management application inspired by Planify with full feature parity covering task management, projects, labels, priorities, scheduling, reminders, cloud sync, and multiple views."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Core Task Management (Priority: P1)

A user opens the app and wants to capture, organize, and complete tasks quickly. They create tasks with titles and optional descriptions, mark tasks as complete, edit task details, and delete tasks they no longer need. Tasks live in an Inbox by default until organized into projects.

**Why this priority**: Task creation and completion is the fundamental value proposition. Without this, nothing else matters.

**Independent Test**: Can be fully tested by creating tasks, editing them, completing them, and deleting them. Delivers immediate personal productivity value as a basic to-do list.

**Acceptance Scenarios**:

1. **Given** the user is on any view, **When** they create a new task with a title, **Then** the task appears in the Inbox with default priority and no due date
2. **Given** a task exists, **When** the user clicks the task, **Then** an inline editor expands showing title, description (with Markdown support), and all task properties
3. **Given** a task exists, **When** the user marks it complete, **Then** the task shows a visual completion indicator (strikethrough) and optionally plays a completion sound
4. **Given** a task was just completed, **When** the completion delay is enabled (2.5 seconds), **Then** the user can undo completion before it finalizes
5. **Given** a task exists, **When** the user deletes it, **Then** the task is removed with an undo option via toast notification
6. **Given** a task exists, **When** the user adds a description with Markdown formatting, **Then** the description renders bold, italic, links, and other Markdown elements

---

### User Story 2 - Projects and Sections (Priority: P1)

A user wants to organize tasks into logical groupings. They create projects (with custom colors and icons), add sections within projects to further categorize tasks, and move tasks between projects and sections. Projects can be nested as sub-projects.

**Why this priority**: Organization is essential once users have more than a handful of tasks. Projects and sections provide the structural backbone.

**Independent Test**: Can be tested by creating projects with colors/icons, adding sections, creating tasks within them, and moving tasks between projects/sections.

**Acceptance Scenarios**:

1. **Given** the user is in the sidebar, **When** they create a new project, **Then** they can set a name, color, and icon (progress indicator or emoji)
2. **Given** a project exists, **When** the user creates a section within it, **Then** tasks can be grouped under that section
3. **Given** tasks exist in one project, **When** the user drags a task to a different project or section, **Then** the task moves to the new location
4. **Given** a project exists, **When** the user creates a sub-project under it, **Then** the sub-project appears nested in the sidebar hierarchy
5. **Given** a project has tasks, **When** the user views the project, **Then** they see a progress indicator showing completion percentage
6. **Given** a project is no longer active, **When** the user archives it, **Then** the project is hidden from the main sidebar but remains accessible in archives
7. **Given** multiple projects exist, **When** the user reorders them via drag and drop, **Then** the new order persists

---

### User Story 3 - Quick Add and Quick Find (Priority: P1)

A user wants to rapidly capture tasks without navigating away from their current view, and quickly find any task, project, or label by searching.

**Why this priority**: Speed of capture is critical for a task manager — friction during task entry leads to tasks being forgotten.

**Independent Test**: Can be tested by opening Quick Add from any view, creating tasks with natural language dates and shortcuts, and using Quick Find to locate tasks.

**Acceptance Scenarios**:

1. **Given** the user is on any view, **When** they trigger Quick Add (keyboard shortcut), **Then** a dialog appears for rapid task entry
2. **Given** the Quick Add dialog is open, **When** the user types "Buy groceries tomorrow !1 @shopping #personal", **Then** the system parses: title "Buy groceries", due date tomorrow, priority 1, label "shopping", project "personal"
3. **Given** Quick Add is in "keep adding" mode, **When** the user creates a task, **Then** the dialog stays open for the next task and optionally preserves date/labels/priority
4. **Given** the user triggers Quick Find (Ctrl+F), **When** they type a search query, **Then** results show matching tasks, projects, sections, and labels organized by type
5. **Given** the user has text in the clipboard, **When** they use the paste-to-create shortcut, **Then** a new task is created from the clipboard content

---

### User Story 4 - Due Dates, Scheduling, and Recurring Tasks (Priority: P2)

A user wants to schedule tasks with due dates, set deadlines, and create recurring tasks that automatically regenerate on a pattern.

**Why this priority**: Time-based task management is the next level of productivity after basic organization. It enables planning and prevents tasks from being forgotten.

**Independent Test**: Can be tested by setting due dates on tasks, creating recurring tasks with various patterns, and verifying tasks appear in the correct date-based views.

**Acceptance Scenarios**:

1. **Given** a task exists, **When** the user sets a due date via the date picker, **Then** the task appears in the Scheduled view on that date
2. **Given** a task exists, **When** the user sets a due date with a specific time, **Then** the time is displayed and used for reminder calculations
3. **Given** a task exists, **When** the user types a natural language date like "next Monday" in the date field, **Then** the system parses it to the correct date
4. **Given** a task has a due date in the past, **When** the user views Scheduled, **Then** the task appears in an "Overdue" section with quick reschedule options
5. **Given** the user creates a recurring task (e.g., "every 2 weeks"), **When** they complete it, **Then** a new instance is created with the next due date based on the recurrence pattern
6. **Given** a recurring task exists, **When** the user configures it to end after 5 occurrences, **Then** no new instances are created after the 5th completion
7. **Given** a task exists, **When** the user sets a separate deadline (distinct from due date), **Then** the deadline is visually indicated and overdue deadlines are highlighted

---

### User Story 5 - Labels and Priorities (Priority: P2)

A user wants to categorize tasks with labels and set priority levels to indicate urgency and importance.

**Why this priority**: Labels and priorities add a metadata layer that enables filtering and helps users focus on what matters most.

**Independent Test**: Can be tested by creating labels, assigning them to tasks, setting priorities, and filtering by both.

**Acceptance Scenarios**:

1. **Given** the user is in settings, **When** they create a new label with a name and color, **Then** the label is available for assignment to any task
2. **Given** a task exists, **When** the user assigns one or more labels, **Then** label chips are displayed on the task row
3. **Given** tasks have labels, **When** the user views the Labels view and clicks a label, **Then** all tasks with that label are shown
4. **Given** a task exists, **When** the user sets a priority (1-4), **Then** a color-coded priority flag appears on the task (red=P1, orange=P2, blue=P3, none=P4)
5. **Given** the user is in any view, **When** they filter by priority, **Then** only tasks matching the selected priority are shown

---

### User Story 6 - Multiple Views (Priority: P2)

A user wants to see their tasks from different perspectives: by date (Today, Scheduled), by status (Completed), by organization (Board/Kanban), and by special collections (Pinboard, All Items).

**Why this priority**: Different views serve different planning needs — daily planning, weekly review, project management, and focus management.

**Independent Test**: Can be tested by navigating between views and verifying correct task display, then switching a project between list and board views.

**Acceptance Scenarios**:

1. **Given** tasks have various due dates, **When** the user navigates to Today, **Then** only tasks due today are displayed with configurable sort order
2. **Given** tasks have various due dates, **When** the user navigates to Scheduled, **Then** tasks are organized by date with a calendar visualization
3. **Given** a project has sections, **When** the user switches to Board view, **Then** sections become Kanban columns with tasks as draggable cards
4. **Given** tasks exist across projects, **When** the user navigates to Completed, **Then** completed tasks are shown with pagination (loading more on demand)
5. **Given** the user has pinned tasks, **When** they navigate to Pinboard, **Then** all pinned tasks from all projects are shown in one view
6. **Given** various views exist, **When** the user configures sidebar visibility in settings, **Then** only selected views appear in the sidebar in the configured order
7. **Given** additional filter views exist (Anytime, Tomorrow, Repeating, Unlabeled), **When** the user navigates to them, **Then** tasks matching the filter criteria are displayed

---

### User Story 7 - Sub-tasks (Priority: P2)

A user wants to break down complex tasks into smaller actionable steps using sub-tasks.

**Why this priority**: Sub-tasks enable hierarchical task decomposition, which is essential for managing complex work without creating separate projects for every multi-step item.

**Independent Test**: Can be tested by adding sub-tasks to a parent task, completing them individually, and verifying the parent shows sub-task progress.

**Acceptance Scenarios**:

1. **Given** a task exists, **When** the user adds sub-tasks, **Then** the sub-tasks appear nested under the parent task
2. **Given** a task has sub-tasks, **When** the user completes individual sub-tasks, **Then** the parent task shows progress (e.g., "2/5 complete")
3. **Given** a task has completed sub-tasks, **When** the "always show completed sub-tasks" setting is off, **Then** completed sub-tasks are hidden by default with a toggle to reveal them
4. **Given** a task exists in a list, **When** the user drags another task onto it, **Then** the dragged task becomes a sub-task of the target task

---

### User Story 8 - Reminders and Notifications (Priority: P3)

A user wants to receive timely reminders for tasks so they don't miss deadlines.

**Why this priority**: Reminders are important for time-sensitive tasks but depend on due dates being set (P2). Users can function without them initially.

**Independent Test**: Can be tested by setting reminders on tasks and verifying notifications fire at the correct times.

**Acceptance Scenarios**:

1. **Given** a task has a due date, **When** the user adds a reminder, **Then** they can choose between an absolute time or a relative offset (e.g., 30 minutes before)
2. **Given** multiple reminders are set on a task, **When** each reminder time arrives, **Then** a desktop notification is displayed with the task title
3. **Given** automatic reminders are enabled in settings, **When** any task with a due date/time is approaching, **Then** a reminder fires at the configured interval before due time
4. **Given** a notification is displayed, **When** the user chooses to snooze, **Then** the reminder fires again after the snooze interval
5. **Given** the app is running in background mode, **When** a reminder fires, **Then** the notification still appears even with the main window closed

---

### User Story 9 - Cloud Sync via CloudKit (Priority: P1)

A user wants their tasks, projects, labels, and settings to automatically sync across all their devices (macOS, iOS, web) without manual configuration. Data is stored in CloudKit and syncs seamlessly.

**Why this priority**: CloudKit is the primary data store for the app, not an optional add-on. Cross-device sync is core to the multi-platform experience and underpins collaboration features.

**Independent Test**: Can be tested by creating tasks on one device (e.g., macOS), then verifying they appear on another device (e.g., iOS or web) within seconds.

**Acceptance Scenarios**:

1. **Given** a logged-in user on any device, **When** they create or modify a task, **Then** the change syncs to all their other devices automatically via CloudKit
2. **Given** the user is offline, **When** they create or modify tasks, **Then** changes are stored locally and sync to CloudKit when connectivity is restored
3. **Given** a shared project exists, **When** any member makes a change, **Then** the change propagates to all members' devices via CloudKit shared database
4. **Given** two devices edit the same record while offline, **When** both reconnect, **Then** CloudKit conflict resolution applies (last-write-wins with field-level merging where possible)
5. **Given** the user is logged in, **When** they check sync status, **Then** a status indicator shows the current sync state (up to date, syncing, or error)

---

### User Story 10 - Drag and Drop Organization (Priority: P3)

A user wants to reorganize tasks, sections, and projects by dragging and dropping them to new positions.

**Why this priority**: Drag and drop is a polish feature that significantly improves UX but the app is functional with menu-based move operations.

**Independent Test**: Can be tested by dragging tasks between sections, reordering tasks within a list, and dragging tasks in board view between columns.

**Acceptance Scenarios**:

1. **Given** tasks exist in a list, **When** the user drags a task to a new position, **Then** the task order updates and persists
2. **Given** a project is in Board view, **When** the user drags a card to a different column, **Then** the task moves to the corresponding section
3. **Given** tasks exist across sections, **When** the user drags a task to a different section, **Then** the task moves to the target section
4. **Given** the user selects multiple tasks, **When** they drag the selection, **Then** all selected tasks move together to the new location

---

### User Story 11 - Attachments (Priority: P3)

A user wants to attach files and links to tasks for reference.

**Why this priority**: Attachments add context to tasks but are supplementary to the core task management flow.

**Independent Test**: Can be tested by attaching files and links to tasks and verifying they are accessible from the task detail view.

**Acceptance Scenarios**:

1. **Given** a task is open in the detail view, **When** the user adds a file attachment, **Then** the file is stored and accessible from the task
2. **Given** a task is open in the detail view, **When** the user adds a link, **Then** the link is saved and clickable from the task
3. **Given** a task has attachments, **When** viewing the task in a list, **Then** an attachment count badge is displayed on the task row

---

### User Story 12 - Settings and Personalization (Priority: P3)

A user wants to customize the app's appearance, behavior, and workflow to match their preferences.

**Why this priority**: Customization enhances the experience but the app should work well with sensible defaults first.

**Independent Test**: Can be tested by changing each setting and verifying the app behavior updates accordingly.

**Acceptance Scenarios**:

1. **Given** the user opens settings, **When** they switch between Light, Dark, and Dark Blue themes, **Then** the app appearance updates immediately
2. **Given** the user opens settings, **When** they enable "follow system appearance", **Then** the app matches the OS light/dark mode
3. **Given** the user opens settings, **When** they change the font scale, **Then** all text in the app resizes accordingly
4. **Given** the user opens settings, **When** they configure the start of week, **Then** all calendar views reflect the chosen start day
5. **Given** the user opens settings, **When** they toggle "slim mode", **Then** the interface switches to a compact layout with reduced spacing
6. **Given** the user opens settings, **When** they configure which views appear in the sidebar and their order, **Then** the sidebar updates to match
7. **Given** the user opens settings, **When** they select a home view (Inbox, Today, Scheduled, etc.), **Then** the app opens to that view on launch
8. **Given** the user opens settings, **When** they configure task completion behavior (instant vs. delayed), completion sound, and underline style, **Then** task completion follows the chosen behavior

---

### User Story 13 - Backup and Data Management (Priority: P3)

A user wants to back up their data and restore it when needed, ensuring they never lose their tasks.

**Why this priority**: Data safety is critical but users need working task management first. Backups protect the investment users have made in organizing their work.

**Independent Test**: Can be tested by creating a backup, making changes, then restoring the backup and verifying data integrity.

**Acceptance Scenarios**:

1. **Given** the user has tasks and projects, **When** they create a backup from settings, **Then** all data is exported to a backup file
2. **Given** a backup file exists, **When** the user imports it, **Then** all tasks, projects, sections, labels, and settings are restored
3. **Given** the user has used a predecessor app, **When** they use the migration tool, **Then** their data is imported into the new app

---

### User Story 14 - Multi-Select and Bulk Operations (Priority: P3)

A user wants to select multiple tasks and perform actions on all of them at once.

**Why this priority**: Bulk operations are a productivity accelerator but individual task management covers the core workflow.

**Independent Test**: Can be tested by selecting multiple tasks and performing bulk move, complete, delete, and label assignment operations.

**Acceptance Scenarios**:

1. **Given** the user is in a task list, **When** they Ctrl+click multiple tasks, **Then** a multi-select toolbar appears with bulk action options
2. **Given** multiple tasks are selected, **When** the user chooses "Move to project", **Then** all selected tasks move to the chosen project
3. **Given** multiple tasks are selected, **When** the user chooses "Complete", **Then** all selected tasks are marked complete
4. **Given** multiple tasks are selected, **When** the user chooses "Delete", **Then** all selected tasks are deleted with an undo option

---

### User Story 15 - Calendar Integration (Priority: P3)

A user wants to see their system calendar events alongside their tasks in the Scheduled view, and optionally create calendar events from tasks.

**Why this priority**: Calendar integration provides planning context but depends on the scheduling system (P2) being in place.

**Independent Test**: Can be tested by enabling calendar integration, verifying events appear in Scheduled view, and creating a calendar event from a task.

**Acceptance Scenarios**:

1. **Given** calendar integration is enabled, **When** the user views Scheduled, **Then** system calendar events appear alongside tasks on their respective dates
2. **Given** a task has a due date, **When** the user chooses "Create calendar event", **Then** a corresponding event is created in the selected system calendar
3. **Given** calendar events are displayed, **When** the user clicks an event, **Then** they see event details (title, time, calendar source)

---

### User Story 16 - User Accounts and Authentication (Priority: P1)

A user wants to create an account, log in, and access their tasks from any platform (macOS, iOS, web). Their personal data is private by default and syncs across their devices.

**Why this priority**: User accounts are foundational for multi-user collaboration and cross-device sync. Without accounts, shared projects and task assignment cannot function.

**Independent Test**: Can be tested by registering, logging in, creating tasks, then logging in on another device and verifying data is present.

**Acceptance Scenarios**:

1. **Given** a new user, **When** they sign up with email and password, **Then** an account is created and they are logged in with an empty Inbox
2. **Given** a registered user, **When** they log in on a different device, **Then** all their tasks, projects, and settings sync to the new device
3. **Given** a logged-in user, **When** they view their profile, **Then** they can update their display name, avatar, and notification preferences
4. **Given** a user on macOS/iOS, **When** they choose Sign in with Apple, **Then** they are authenticated via Apple ID and their data syncs via CloudKit
5. **Given** a user on web without an Apple ID, **When** they sign up with email/password, **Then** an account is created and their data syncs via the server-side CloudKit intermediary

---

### User Story 17 - Shared Projects and Collaboration (Priority: P2)

A user wants to share projects with other users, assign tasks to team members, and see what everyone is working on.

**Why this priority**: Collaboration is the key differentiator from a personal-only task manager. It depends on user accounts (P1) being in place.

**Independent Test**: Can be tested by creating a shared project, inviting a collaborator, assigning tasks, and verifying both users see the same project state.

**Acceptance Scenarios**:

1. **Given** a user owns a project, **When** they invite another user by email, **Then** the invitee receives a notification and can accept/decline the invitation
2. **Given** a shared project exists, **When** a member creates a task, **Then** all project members can see the task
3. **Given** a task in a shared project, **When** a member assigns it to another member, **Then** the assignee sees the task in their "Assigned to me" view and receives a notification
4. **Given** a shared project, **When** the owner sets member roles (owner, editor, viewer), **Then** permissions are enforced (viewers can see but not modify, editors can modify but not delete the project, owners have full control)
5. **Given** a shared project, **When** multiple members edit different tasks simultaneously, **Then** changes are merged without conflict
6. **Given** a shared project member, **When** they leave or are removed from the project, **Then** they lose access and their assigned tasks become unassigned

---

### User Story 18 - Activity Feed and Comments (Priority: P3)

A user working in a shared project wants to see recent activity and discuss tasks with collaborators via comments.

**Why this priority**: Activity feeds and comments enhance collaboration but the core sharing and assignment workflow functions without them.

**Independent Test**: Can be tested by making changes in a shared project and verifying the activity feed updates, then adding comments to a task and verifying all members can see them.

**Acceptance Scenarios**:

1. **Given** a shared project, **When** a member completes, creates, or reassigns a task, **Then** the activity appears in the project's activity feed
2. **Given** a task in a shared project, **When** a member adds a comment, **Then** all project members can see the comment and are optionally notified
3. **Given** a task with comments, **When** a member views the task detail, **Then** comments are displayed in chronological order with author and timestamp

---

### Edge Cases

- What happens when a user creates a task with no title? The system should require at least a title to save a task.
- What happens when a recurring task's end date has passed? No new instances should be created, and the completed history should remain visible.
- What happens when CloudKit sync fails mid-operation? Local changes should be preserved and retry logic should handle partial sync gracefully with exponential backoff.
- What happens when a user tries to add a sub-task to an item that is already a sub-task? The system should prevent nesting beyond one level and show an informative message.
- What happens when a project is archived while containing tasks with active reminders? Reminders should be paused for archived project tasks.
- What happens when the user drags a task with sub-tasks to become a sub-task itself? The system should prevent this since it would create a second nesting level; show an informative message.
- What happens when two devices modify the same record offline and then sync? CloudKit's last-write-wins applies with field-level merging where possible; conflicts are logged in task history.
- What happens when the database becomes corrupted? Integrity verification should run on startup with a recovery option from the most recent backup.
- What happens when the user tries to assign a label that was deleted? The label reference should be cleanly removed from affected tasks.
- What happens when natural language date parsing is ambiguous (e.g., "next Friday" on a Friday)? The system should default to the nearest future occurrence and allow manual correction.
- What happens when a user is invited to a project but doesn't have an account? The invitation should prompt them to sign up, and the project should be available after registration.
- What happens when the project owner deletes their account? Ownership should transfer to the next owner/editor, or the project becomes personal for remaining members.
- What happens when two collaborators edit the same task simultaneously? The last write wins with both changes logged in task history; real-time updates should minimize conflicts.
- What happens when an assigned user is removed from a shared project? Their task assignments are cleared and tasks return to unassigned status.
- What happens when a user makes a public label private again while it's applied to tasks in shared projects? The label remains on those tasks but becomes read-only for other members; they can remove it but not re-apply it.

## Requirements *(mandatory)*

### Functional Requirements

**Task Management**
- **FR-001**: System MUST allow users to create tasks with a title (required), description (optional, Markdown-supported), due date, deadline, priority, labels, and reminders
- **FR-002**: System MUST support two item types: Tasks (completable) and Notes (reference items)
- **FR-003**: System MUST allow tasks to be marked complete with configurable behavior (instant or 2.5-second delay with undo)
- **FR-004**: System MUST play an optional audio tone on task completion
- **FR-005**: System MUST display completed tasks with a visual strikethrough indicator (toggleable)
- **FR-006**: System MUST support full Markdown rendering in task descriptions (bold, italic, links, lists)
- **FR-007**: System MUST support spell checking in task descriptions (toggleable)
- **FR-008**: System MUST track task change history (modifications to title, description, due date, priority, labels, project, section, completion status)

**Sub-tasks**
- **FR-009**: System MUST support one level of sub-tasks (a task can contain child tasks, but child tasks cannot have their own children)
- **FR-010**: System MUST display sub-task completion progress on parent tasks
- **FR-011**: System MUST allow toggling visibility of completed sub-tasks

**Projects and Sections**
- **FR-012**: System MUST support projects with customizable name, color, and icon (progress indicator or emoji)
- **FR-013**: System MUST support nested sub-projects (at least 2 levels deep)
- **FR-014**: System MUST support sections within projects for task grouping
- **FR-015**: System MUST provide a default Inbox project for unorganized tasks
- **FR-016**: System MUST support project archival (hide without deleting)
- **FR-017**: System MUST display a progress indicator showing project completion percentage
- **FR-018**: System MUST allow reordering of projects and sections via drag and drop
- **FR-019**: System MUST support sorting projects by custom order or alphabetically (ascending/descending)

**Labels and Priorities**
- **FR-020**: System MUST support user-created labels with custom names and colors; labels are personal (private) by default
- **FR-021**: System MUST allow multiple labels per task, displayed as color-coded chips
- **FR-086**: System MUST allow users to mark a label as public, making it visible and assignable by all members of shared projects the user belongs to
- **FR-022**: System MUST support four priority levels: P1 (high/red), P2 (medium/orange), P3 (low/blue), P4 (none)
- **FR-023**: System MUST allow configuring a default priority for new tasks

**Scheduling**
- **FR-024**: System MUST support due dates with optional time component
- **FR-025**: System MUST support deadlines separate from due dates, with overdue visual indicators
- **FR-026**: System MUST support natural language date parsing (e.g., "tomorrow", "next Monday", "in 3 days")
- **FR-027**: System MUST support recurring tasks with patterns: daily, weekly, monthly, yearly, and custom intervals
- **FR-028**: System MUST support recurrence end conditions: never, on a specific date, or after N occurrences
- **FR-029**: System MUST support configurable clock format (12h/24h) and start-of-week day

**Reminders**
- **FR-030**: System MUST support multiple reminders per task (absolute time or relative to due date)
- **FR-031**: System MUST support automatic reminders for all tasks with due dates (configurable offset: at due time, 10/30/45 min before, 1/2/3 hours before)
- **FR-032**: System MUST deliver desktop notifications for reminders, including when running in background
- **FR-033**: System MUST support snoozing reminders for a configurable duration

**Views**
- **FR-034**: System MUST provide these built-in views: Inbox, Today, Scheduled, Labels, Pinboard, Completed, All Items, Anytime (no due date), Tomorrow, Repeating, Unlabeled
- **FR-035**: System MUST support configuring which views appear in the sidebar and their order
- **FR-036**: System MUST support a configurable home/default view
- **FR-037**: System MUST support List view and Board (Kanban) view for projects, where board columns correspond to sections
- **FR-038**: System MUST support per-view sorting by name, due date, date added, priority, or custom order (ascending/descending)
- **FR-039**: System MUST support filtering tasks by priority, label, due date, and section
- **FR-040**: System MUST paginate completed tasks (loading incrementally for performance)

**Quick Add**
- **FR-041**: System MUST provide a Quick Add dialog accessible via keyboard shortcut from any view
- **FR-042**: System MUST parse special syntax in Quick Add: `@` for labels, `#` for projects, `!` for priorities
- **FR-043**: System MUST support "keep adding" mode that keeps the dialog open after task creation
- **FR-044**: System MUST support creating tasks from clipboard content via shortcut
- **FR-045**: System MUST optionally remember the last-used project for Quick Add

**Quick Find**
- **FR-046**: System MUST provide a universal search across tasks, projects, sections, and labels
- **FR-047**: System MUST organize search results by type (projects, sections, tasks, labels)

**Drag and Drop**
- **FR-048**: System MUST support drag and drop for reordering tasks, moving tasks between sections/projects, and creating sub-tasks
- **FR-049**: System MUST support drag and drop in Board view between columns
- **FR-050**: System MUST support reordering projects in the sidebar via drag and drop *(see also FR-018)*

**Multi-Select**
- **FR-051**: System MUST support selecting multiple tasks (Ctrl+click) with a bulk action toolbar
- **FR-052**: System MUST support bulk move, complete, and delete operations on selected tasks

**Attachments**
- **FR-053**: System MUST support attaching files and links to tasks
- **FR-054**: System MUST display attachment count on task rows

**Pin/Bookmark**
- **FR-055**: System MUST allow users to pin/bookmark tasks, viewable in a dedicated Pinboard view

**Cloud Sync (CloudKit)**
- **FR-056**: System MUST use CloudKit as the primary cloud database for storing and syncing all user data (tasks, projects, sections, labels, reminders, attachments, settings)
- **FR-057**: System MUST sync data automatically across all user devices (macOS, iOS, web) via CloudKit private database for personal data
- **FR-058**: System MUST use CloudKit shared database for shared/collaborative projects, enabling real-time sync across project members
- **FR-059**: System MUST support offline operation with local caching; changes sync to CloudKit when connectivity is restored
- **FR-060**: System MUST display sync status (up to date, syncing, error) to the user
- **FR-061**: System MUST handle CloudKit conflict resolution (last-write-wins with field-level merging where possible)

**Calendar Integration**
- **FR-062**: System MUST optionally display system calendar events alongside tasks in Scheduled view
- **FR-063**: System MUST support creating calendar events from tasks

**Settings and Personalization**
- **FR-064**: System MUST support theme modes: Light, Dark, and Dark Blue, with option to follow system appearance
- **FR-065**: System MUST support adjustable font scale
- **FR-066**: System MUST support a slim/compact mode with reduced spacing
- **FR-067**: System MUST persist window state (size, position) across sessions
- **FR-068**: System MUST support running in background for notifications when the main window is closed
- **FR-069**: System MUST support running on startup (auto-launch at system boot)

**Data Management**
- **FR-070**: System MUST support creating and restoring backups of all user data
- **FR-071**: System MUST verify data integrity on startup
- **FR-072**: System MUST support data migration from predecessor applications

**User Accounts**
- **FR-075**: System MUST support user authentication via Sign in with Apple (all platforms) and email/password (web). On macOS/iOS, authentication uses Apple ID natively. On web, Sign in with Apple uses CloudKit JS; email/password users access CloudKit via a server-side intermediary.
- **FR-076**: System MUST sync all user data across devices when logged in, regardless of authentication method (Apple ID or email/password) *(auth-gated access to sync mechanism defined in FR-057)*
- **FR-077**: System MUST support user profiles with display name, avatar, and notification preferences

**Collaboration**
- **FR-078**: System MUST allow project owners to invite users by email with role assignment (owner, editor, viewer)
- **FR-079**: System MUST enforce role-based permissions on shared projects (viewer: read-only, editor: create/edit tasks, owner: full control including delete and member management)
- **FR-080**: System MUST support task assignment to one or more members of a shared project
- **FR-081**: System MUST provide an "Assigned to me" view showing all tasks assigned to the current user across shared projects
- **FR-082**: System MUST notify users of project invitations, task assignments, and task completions in shared projects via both an in-app notification center and push notifications (native push on macOS/iOS, browser push on web)
- **FR-087**: System MUST allow users to configure notification preferences per event type (invitations, assignments, completions, comments), choosing between in-app only, push only, both, or none
- **FR-083**: System MUST support an activity feed per shared project showing recent changes (task created, completed, assigned, commented)
- **FR-084**: System MUST support comments on tasks in shared projects, visible to all project members
- **FR-085**: System MUST handle concurrent edits in shared projects with last-write-wins and real-time update propagation *(collaboration-specific application of FR-061 conflict resolution)*

**Keyboard Shortcuts**
- **FR-073**: System MUST provide keyboard shortcuts for all major actions (navigation, task creation, search, sync, settings)
- **FR-074**: System MUST disable single-key shortcuts when text input fields are focused

**Localization**
- **FR-099**: All UI strings MUST be externalized into localization files — String Catalogs on native, i18n key files on web — to enable future translation without code changes
- **FR-100**: Date and number formatting MUST use the system locale (not hardcoded English formats)
- **FR-101**: Initial release MUST ship with English (en) as the only supported language; localization infrastructure MUST be in place for adding languages later

**Empty, Loading, and Error States**
- **FR-095**: Empty views (Inbox, projects, search results, labels) MUST display contextual illustrations with actionable hints (e.g., "No tasks yet — tap + to create one") rather than blank screens
- **FR-096**: Data loading (sync, pagination, search) MUST display skeleton placeholders that match the layout of the expected content to prevent layout shift
- **FR-097**: Errors (CloudKit unavailable, sync failure, network timeout) MUST display inline banners with a description and a retry action — not modal alert dialogs that block interaction
- **FR-098**: First-launch empty Inbox MUST display an onboarding prompt guiding the user to create their first task or explore the tutorial project

**Observability**
- **FR-092**: System MUST implement structured logging for errors, sync failures, and conflict resolutions using os_log (native) and console-based structured logging (web)
- **FR-093**: System MUST integrate crash reporting — Apple's built-in crash logs on native, and a crash reporting service (e.g., Sentry) on web
- **FR-094**: System MUST NOT collect user data or usage analytics through observability tools without explicit user consent (per constitution Principle IV)

**Testing (NON-NEGOTIABLE)**
- **FR-088**: All features MUST be developed using Test-Driven Development (TDD): tests written first, verified to fail, then implementation written to pass tests
- **FR-089**: Native tests MUST use Swift Testing (@Test macro) for unit tests and XCTest for integration/UI tests
- **FR-090**: Web tests MUST use Vitest for unit/integration tests and Playwright for end-to-end tests
- **FR-091**: No feature branch MUST be merged with failing tests; test coverage MUST be maintained for all business logic, services, and view models

### Key Entities

- **User**: A registered individual. Has a display name, email, avatar, authentication credentials, notification preferences, and personal settings. Can own projects, be a member of shared projects, and be assigned tasks.
- **Task**: The core work item. Has a title, optional description (Markdown), completion status, priority (1-4), due date, deadline, recurrence pattern, parent task (for sub-tasks), project, section, labels, reminders, attachments, pin status, assignee(s), comments, creator, and change history.
- **Project**: A container for organizing tasks. Has a name, color, icon, view mode (list/board), parent project (for nesting), archive status, sort order, sharing mode (personal/shared), and member list with roles. Personal projects sync via CloudKit private database; shared projects sync via CloudKit shared database.
- **Project Membership**: The relationship between a user and a shared project. Has a role (owner, editor, viewer), invitation status (pending, accepted, declined), and join date.
- **Section**: A grouping within a project. Has a name, order position, and parent project. Becomes a column in Board view.
- **Label**: A tag for categorizing tasks across projects. Has a name, color, visibility (personal or public), owner, and is assignable to multiple tasks. Public labels are visible to all members of the owner's shared projects.
- **Reminder**: A notification trigger for a task. Can be absolute (specific date/time) or relative (offset from due date). Multiple per task.
- **Attachment**: A file or link associated with a task. Has a type (file/link), reference path/URL, and display name.
- **Sync State**: Tracks CloudKit synchronization status per device. Has last sync timestamp, pending change count, sync status (up to date, syncing, error), and conflict log.
- **Notification**: An in-app or push alert for a user. Has a type (invitation, assignment, completion, comment, reminder), read/unread status, timestamp, actor, target entity, and delivery channel (in-app, push, or both).
- **Comment**: A text note on a task in a shared project. Has content, author, timestamp, and parent task.
- **Activity**: A log entry for changes in a shared project. Has an action type (created, completed, assigned, commented), actor, target entity, and timestamp.
- **Backup**: A snapshot of all user data. Has a creation timestamp, file location, and version information.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can create a new task and see it in their list in under 3 seconds
- **SC-002**: Users can capture a task via Quick Add (including natural language date and shortcuts) in under 5 seconds
- **SC-003**: Quick Find returns relevant results within 1 second of typing for datasets of up to 10,000 tasks
- **SC-004**: 90% of users can successfully create a project, add sections, and organize tasks on their first attempt without documentation
- **SC-005**: Board view renders up to 100 cards across columns without perceptible lag
- **SC-006**: CloudKit sync propagates changes to other devices within 5 seconds when online; initial full sync of up to 10,000 records completes in under 30 seconds
- **SC-007**: Reminders fire within 1 minute of their scheduled time
- **SC-008**: The app launches to the home view in under 3 seconds on standard hardware
- **SC-009**: Backup creation and restoration complete in under 30 seconds for datasets of up to 10,000 tasks
- **SC-010**: Users can switch between List and Board view for any project in under 1 second
- **SC-011**: Drag and drop operations (reorder, move between sections) complete with visual feedback in under 500 milliseconds
- **SC-012**: The app functions fully offline for personal tasks, with all local operations completing at the same speed as when connected
- **SC-013**: Users can sign up and reach their Inbox in under 60 seconds
- **SC-014**: Project invitations are delivered to invitees within 10 seconds of being sent
- **SC-015**: Task assignments and changes in shared projects propagate to all members within 5 seconds
- **SC-016**: The activity feed loads the most recent 50 entries in under 2 seconds

## Clarifications

### Session 2026-02-18

- Q: What is the target platform? → A: Mac ecosystem (native macOS/iOS) + Web application
- Q: Single-user or multi-user? → A: Multi-user with collaboration (shared projects, task assignment, team features)
- Q: Sub-task nesting depth? → A: 1 level only (tasks have sub-tasks, sub-tasks cannot nest further)
- Q: Label visibility in shared projects? → A: Labels are personal by default, with an option to mark them as public (visible to all members of shared projects)
- Q: Notification delivery for collaboration events? → A: Both in-app notification center + push notifications, configurable per event type
- Q: Data storage and sync approach? → A: Use CloudKit as the primary cloud database instead of integrating with Todoist/CalDAV/Google Tasks. Remove third-party sync integrations.
- Q: Web platform authentication with CloudKit? → A: Web supports Sign in with Apple + email/password (CloudKit JS for Apple users; server-side CloudKit for email users)
- Q: Testing approach? → A: Enforce TDD per constitution Principle VII — tests MUST be written before implementation for all features. Test tasks MUST be included in tasks.md.
- Q: Deployment targets? → A: iOS 26+, macOS 26+ (for Liquid Glass design system), Safari 16.4+, Chrome, Firefox, Edge (web)
- Q: Observability approach? → A: Minimal — structured logging for errors/sync failures (os_log native, console web) + crash reporting (Apple built-in native, Sentry web). No analytics without consent.
- Q: Empty/loading/error states? → A: Contextual — illustrated empty states with actionable hints, skeleton loading placeholders, inline error banners with retry actions
- Q: Localization approach? → A: English-only UI at launch with localization infrastructure (String Catalogs native, i18n keys web). System locale for date/number formatting.

## Assumptions

- The app targets three platforms: native macOS app (macOS 26+), native iOS app (iOS 26+), and a web application (Safari 16.4+, Chrome, Firefox, Edge). All three share the same feature set with platform-appropriate UX adaptations. The native apps use Apple's Liquid Glass design system.
- The app requires user accounts for multi-user collaboration features. On macOS/iOS, authentication is via Sign in with Apple (Apple ID). On web, users can use Sign in with Apple or email/password; email/password users access CloudKit through a server-side intermediary that bridges non-Apple accounts to CloudKit storage.
- Local-first architecture with CloudKit sync: data is cached locally for offline use and syncs to CloudKit when connected. The app remains functional offline for personal tasks. CloudKit private database stores personal data; shared database stores collaborative project data.
- Projects can be personal (private to one user) or shared (visible to invited collaborators with role-based permissions).
- Task assignment: any task in a shared project can be assigned to one or more project members.
- Natural language date parsing supports English at minimum; additional language support is desirable but not required for initial release.
- All UI strings MUST use localization infrastructure from day one: String Catalogs on native (Xcode), i18n key files on web. Initial release is English-only, but the infrastructure enables future translation without code changes. Date and number formatting MUST use the system locale.
- The tutorial/onboarding project is auto-created on first launch to guide new users.
- Default labels are auto-created on first launch to provide starting structure.
- Platform-specific capabilities: macOS supports menu bar presence, global hotkeys, and background notifications. iOS supports widgets, share extensions, and push notifications. Web supports browser notifications and PWA installability.
- Completed task pagination defaults to 15 items per page to maintain performance.
- On macOS, the app supports a system-wide Quick Add shortcut (global hotkey or menu bar). On iOS, Quick Add is available via widget and share extension. On web, Quick Add is an in-app dialog.
- On macOS and iOS, secure credential storage uses the system Keychain. On web, credentials are stored via secure browser mechanisms.
- Test-Driven Development is mandatory per project constitution. All features require tests written before implementation code. Tasks.md must include test tasks for each user story.
