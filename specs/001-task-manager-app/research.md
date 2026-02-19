# Research: Task Manager Application

**Feature Branch**: `001-task-manager-app`
**Date**: 2026-02-18

## Decision 1: Local Persistence Layer

**Decision**: Core Data with `NSPersistentCloudKitContainer`

**Rationale**: The app requires CloudKit shared database support for collaborative projects (CKShare). SwiftData (introduced WWDC 2023) does not support the shared database or CKShare as of iOS 18 / macOS 15. `NSPersistentCloudKitContainer` is the only Apple-provided persistence layer that integrates with CloudKit shared zones. Core Data is battle-tested (15+ years) and SwiftUI works well with it via `@FetchRequest`.

**Alternatives considered**:
- **SwiftData**: Simpler API with `@Model` macro, but lacks CKShare/shared database support. Migration path exists since SwiftData wraps Core Data internally. Can revisit if Apple adds shared database support in a future release.
- **Raw CloudKit API (CKRecord)**: Maximum control but requires manual cache management, conflict resolution, and UI binding. Significantly more code.

## Decision 2: Native UI Framework

**Decision**: SwiftUI multiplatform (macOS 14+ / iOS 17+)

**Rationale**: SwiftUI enables ~80-90% code sharing between macOS and iOS targets. Platform-specific code (menu bar on macOS, widgets on iOS) is isolated in platform directories. SwiftUI's declarative model maps well to reactive data (Core Data `@FetchRequest`, `NSFetchedResultsController`).

**Alternatives considered**:
- **UIKit/AppKit**: More control but significantly less code sharing. Higher development cost for maintaining two separate UI codebases.
- **Catalyst (UIKit on Mac)**: Suboptimal Mac UX. Not recommended for a productivity app where Mac-native feel matters.

## Decision 3: CloudKit Database Architecture

**Decision**: Private database for personal data + shared zones for collaborative projects

**Rationale**: CloudKit private database stores user-owned data (tasks, projects, labels, settings) using the user's iCloud storage quota. When a user shares a project, a custom CKRecordZone is created and a CKShare enables other participants to access it via their shared database. One custom zone per shared project provides clean subscription boundaries.

**Key details**:
- Personal data: Private database, custom zone ("PersonalData")
- Shared projects: Private database, custom zone per shared project (owner's copy), visible in participants' shared databases via CKShare
- Participant roles map to CKShare permissions: `.owner`, `.readWrite` (editor), `.readOnly` (viewer)
- Application-level enforcement needed for finer permissions (e.g., "editor cannot delete project")

**Alternatives considered**:
- **Public database only**: Simpler for web/email users but no encryption-at-rest, uses app quota not user quota, requires manual access control. Rejected for personal data.
- **Third-party backend (Supabase, Firebase)**: Full control but loses CloudKit's native integration benefits (automatic sync, iCloud storage, system-level features). Would require building sync from scratch.

## Decision 4: Web Framework

**Decision**: Next.js (App Router) with TypeScript

**Rationale**: Largest ecosystem for the required features (drag-and-drop via `@dnd-kit`, Markdown via `react-markdown`, PWA via `@serwist/next`, auth via Auth.js). Integrated API routes eliminate the need for a separate server deployment. React's component library ecosystem (shadcn/ui, Radix) accelerates UI development. Vercel deployment provides edge functions and built-in optimizations.

**Alternatives considered**:
- **SvelteKit**: Smaller bundles, excellent DX. But smaller ecosystem — Kanban components and UI libraries less mature. Would require building more from scratch. Strong second choice.
- **Remix**: Progressive enhancement focus doesn't align with rich interactive UI needs (DnD, real-time). Now merging into React Router v7 — identity in flux.

## Decision 5: Web Authentication

**Decision**: Auth.js (NextAuth) with Sign in with Apple + email/password

**Rationale**: Auth.js supports both Apple and Credentials providers. Apple users authenticate directly and use CloudKit JS for private database access. Email/password users authenticate through Auth.js and access data via Next.js API routes using CloudKit server-to-server API.

**Critical constraint**: CloudKit server-to-server API can only access the **public database**. For email/password users, data must be stored in CloudKit's public database with user-scoped records and server-enforced access control. Apple ID users use their private database directly via CloudKit JS.

**Alternatives considered**:
- **Require Apple ID for all users**: Simplest architecture. No server intermediary needed. Downside: excludes users without Apple IDs. Recommended for MVP, with email/password added later.
- **Hybrid backend (PostgreSQL for email users)**: Full data isolation but requires maintaining two storage backends and a sync bridge. Excessive complexity for initial release.

## Decision 6: Real-Time Updates and Push Notifications

**Decision**: CloudKit subscriptions (native) + APNs (native) + Web Push API (web) + lightweight server relay

**Rationale**: CloudKit `CKDatabaseSubscription` and `CKRecordZoneSubscription` trigger APNs silent pushes on native platforms. The app fetches changes on receiving these pushes. For user-visible notifications (reminders, assignments), use `UNUserNotificationCenter` for local scheduled notifications and APNs for server-triggered alerts. CloudKit JS does not support real-time push, so the web app needs polling (every 10-30 seconds) plus a server relay for Web Push notifications.

**Server relay architecture**:
- Lightweight Node.js service (can be Next.js API routes or Vercel Edge Functions)
- Subscribes to CloudKit changes via server-to-server API
- Sends Web Push notifications to browser subscribers using VAPID keys
- Also handles collaboration notification emails (invitations)

**Alternatives considered**:
- **WebSocket/SSE for web real-time**: Adds persistent connection infrastructure. Polling + Web Push is simpler and sufficient for a task manager (not a real-time document editor).
- **Firebase Cloud Messaging**: Cross-platform push but adds a Firebase dependency. APNs + Web Push covers our platforms natively.

## Decision 7: Conflict Resolution Strategy

**Decision**: Field-level merging via Core Data + CloudKit (native) and `.changedKeys` save policy (web)

**Rationale**: `NSPersistentCloudKitContainer` automatically performs field-level merging — if two devices change different fields on the same record, both changes are preserved. Only same-field conflicts use last-write-wins (based on modification date). On web, using CloudKit's `.changedKeys` save policy achieves the same behavior. Conflicts are logged to the task change history (FR-008) and activity feed (FR-083).

**Alternatives considered**:
- **Operational Transform / CRDTs**: Overkill for a task manager. These are designed for real-time collaborative text editing, not discrete record updates.
- **Manual conflict UI**: Asking users to resolve conflicts adds friction. For task metadata (title, priority, due date), automatic resolution is acceptable.

## Decision 8: Testing Strategy

**Decision**: XCTest + Swift Testing (native), Vitest + Playwright (web)

**Rationale**: XCTest is the standard for Apple platforms with full Xcode integration. Swift Testing (introduced WWDC 2024) provides a modern `@Test` macro-based API for unit tests. Vitest is fast and TypeScript-native for Next.js unit/integration tests. Playwright handles end-to-end browser testing including PWA scenarios.

## Decision 9: Minimum Deployment Targets

**Decision**: macOS 26+, iOS 26+, Safari 16.4+

**Rationale**: macOS 26 / iOS 26 required for Apple's Liquid Glass design system (introduced WWDC 2025), which is the target visual language for the app. This also provides the latest SwiftUI features, Swift concurrency improvements, and stable Core Data + CloudKit integration. Safari 16.4+ required for Web Push API support. Targeting the latest OS version ensures access to all new APIs and the most modern UI capabilities.

**Alternatives considered**:
- **macOS 14 / iOS 17**: Broader device coverage (~85% adoption) but cannot use Liquid Glass materials, `.glassEffect()`, and updated navigation/tab bar treatments. Rejected per project constitution Principle VIII.

## Decision 10: Offline Strategy

**Decision**: Core Data local store (native) + IndexedDB via `idb` library (web)

**Rationale**: On native platforms, Core Data provides automatic local persistence. Changes sync to CloudKit when connectivity is restored — this is built into `NSPersistentCloudKitContainer`. On web, IndexedDB stores a local cache of tasks/projects for offline access. The service worker (via Serwist) caches static assets. A sync queue tracks pending changes to push when reconnected.

## CloudKit Limits and Quotas

| Limit | Value |
| ----- | ----- |
| Public DB assets | 100 MB (free tier) |
| Public DB storage | 200 MB (free tier) |
| Public DB transfer | 500 MB/day (free tier) |
| Private DB storage | User's iCloud quota (5 GB free) |
| Records per operation | 400 max |
| Request payload | 2 MB max |
| Asset size | 250 MB max per CKAsset |
| Operations per second (user) | 750 |
| S2S requests per second | 40 |

**Implications**: Batch operations in chunks of 400. Initial sync of 10,000 tasks requires ~25 sequential batches. File attachments use the owner's iCloud storage.
