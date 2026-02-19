# Implementation Plan: Task Manager Application

**Branch**: `001-task-manager-app` | **Date**: 2026-02-18 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-task-manager-app/spec.md`

## Summary

Build a comprehensive task management application targeting macOS, iOS, and web. The native apps use Swift/SwiftUI with Core Data + CloudKit for local-first persistence and cloud sync. Collaboration uses CloudKit shared databases (CKShare). The web companion uses Next.js with CloudKit JS for Apple users and a server-side CloudKit intermediary for email/password users. Real-time notifications use APNs (native) and Web Push API (web) with a lightweight server relay.

## Technical Context

**Language/Version**: Swift 6.x (native, iOS 26+ / macOS 26+), TypeScript 5.x (web)
**Primary Dependencies**: SwiftUI (Liquid Glass), Core Data, CloudKit, NSPersistentCloudKitContainer (native); Next.js 14+, React 18+, Auth.js, CloudKit JS, @dnd-kit, react-markdown (web)
**Storage**: Core Data with NSPersistentCloudKitContainer (native local + CloudKit sync); IndexedDB via `idb` (web offline cache); CloudKit private database (personal data) + CloudKit shared database (collaboration)
**Testing**: XCTest + Swift Testing (native); Vitest + Playwright (web)
**Target Platform**: macOS 26+, iOS 26+, Web (Safari 16.4+, Chrome, Firefox, Edge)
**Project Type**: Multi-platform (native Apple + web)
**Performance Goals**: Task creation <3s, Quick Add <5s, search <1s for 10k tasks, CloudKit sync <5s for incremental changes, app launch <3s, Board view 100 cards without lag
**Constraints**: Offline-capable, local-first architecture, CloudKit S2S only accesses public database (impacts email/password web users), CloudKit max 400 records per operation
**Scale/Scope**: Up to 10,000 tasks per user, multi-user collaboration with shared projects, ~50 screens/views across platforms

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Constitution v1.0.0 ratified 2026-02-18 with 10 principles. Gate evaluation:

| Principle | Status | Notes |
| --------- | ------ | ----- |
| I. Local-First | PASS | Core Data local store + async CloudKit sync |
| II. CloudKit Single Source | PASS | No third-party backends; private/shared DB split |
| III. Platform Code Sharing | PASS | 80-90% shared SwiftUI; platform dirs isolated |
| IV. Privacy by Default | PASS | Private DB default; labels private; Keychain storage |
| V. Incremental Delivery | PASS | Tasks organized by user story; MVP = P1 only |
| VI. Field-Level Conflict | PASS | NSPersistentCloudKitContainer + .changedKeys |
| VII. TDD | PASS | Swift Testing + XCTest (native); Vitest + Playwright (web) |
| VIII. Liquid Glass | PASS | Target iOS 26+ / macOS 26+ for Liquid Glass APIs |
| IX. Proper Versioning | PASS | SemVer planned; CloudKit schema additive-only |
| X. Simplicity First | PASS | No speculative abstractions; minimal dependencies |

**Post-Phase 1 re-check**: All principles verified. No violations found.

## Project Structure

### Documentation (this feature)

```text
specs/001-task-manager-app/
├── plan.md              # This file
├── research.md          # Phase 0 output - technology decisions
├── data-model.md        # Phase 1 output - Core Data entity model
├── quickstart.md        # Phase 1 output - integration scenarios
├── contracts/           # Phase 1 output - API contracts
│   └── cloudkit-schema.md  # CloudKit record type definitions
└── tasks.md             # Phase 2 output (/speckit.tasks command)
```

### Source Code (repository root)

```text
# Native Apple app (Swift/SwiftUI multiplatform)
apple/
├── TaskManager.xcodeproj       # Xcode project with macOS + iOS targets
├── Shared/                     # ~80-90% shared code
│   ├── Models/                 # Core Data entities + extensions
│   │   └── TaskManager.xcdatamodeld
│   ├── ViewModels/             # @Observable view models
│   ├── Services/               # CloudKit sync, notifications, search
│   ├── Views/                  # Shared SwiftUI views
│   │   ├── Tasks/              # Task list, detail, editor
│   │   ├── Projects/           # Project list, board, settings
│   │   ├── Quick/              # Quick Add, Quick Find
│   │   ├── Views/              # Today, Scheduled, Labels, Pinboard, etc.
│   │   └── Settings/           # Preferences, accounts
│   └── Utilities/              # Extensions, helpers, constants
├── macOS/                      # macOS-specific (~10%)
│   ├── MacApp.swift
│   ├── MenuBar/                # NSStatusItem menu bar presence
│   ├── GlobalHotKey/           # Global keyboard shortcuts
│   └── WindowManagement/       # NSWindow state persistence
├── iOS/                        # iOS-specific (~10%)
│   ├── iOSApp.swift
│   ├── Widgets/                # WidgetKit extension
│   ├── ShareExtension/         # Share extension for Quick Add
│   └── CompactViews/           # iPhone-optimized layouts
└── Tests/
    ├── UnitTests/              # Swift Testing + XCTest
    └── IntegrationTests/       # CloudKit integration tests

# Web companion app (Next.js/TypeScript)
web/
├── package.json
├── next.config.ts
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── layout.tsx
│   │   ├── page.tsx            # Home/dashboard
│   │   ├── auth/               # Sign in, sign up pages
│   │   ├── inbox/
│   │   ├── today/
│   │   ├── scheduled/
│   │   ├── project/[id]/       # Project list + board views
│   │   ├── labels/
│   │   ├── settings/
│   │   └── api/                # API routes (auth, CloudKit S2S proxy)
│   │       ├── auth/[...nextauth]/
│   │       ├── tasks/
│   │       ├── projects/
│   │       └── sync/
│   ├── components/             # React components
│   │   ├── ui/                 # shadcn/ui base components
│   │   ├── tasks/              # Task row, detail, editor
│   │   ├── projects/           # Project sidebar, board
│   │   ├── quick/              # Quick Add dialog, Quick Find
│   │   └── layout/             # Sidebar, header, navigation
│   ├── lib/                    # Utilities
│   │   ├── cloudkit.ts         # CloudKit JS wrapper
│   │   ├── cloudkit-s2s.ts     # Server-side CloudKit signing
│   │   ├── auth.ts             # Auth.js configuration
│   │   └── store.ts            # Zustand stores
│   ├── hooks/                  # React hooks
│   └── types/                  # TypeScript type definitions
├── public/
│   └── sw.js                   # Service worker (Serwist)
└── tests/
    ├── unit/                   # Vitest
    └── e2e/                    # Playwright

# Server utilities (shared)
server/
├── push-relay/                 # Web Push notification relay
│   ├── index.ts                # CloudKit subscription → Web Push
│   └── vapid.ts                # VAPID key management
└── email/                      # Invitation emails
    └── templates/
```

**Structure Decision**: Multi-platform project with three codebases: `apple/` for native macOS + iOS (shared Swift codebase via Xcode multiplatform target), `web/` for the Next.js web companion, and `server/` for lightweight server utilities (push relay, email). The native and web apps share the same CloudKit container but have independent local storage implementations.

## Complexity Tracking

> Constitution v1.0.0 ratified 2026-02-18 with 10 principles. All principles pass — no violations to track. See Constitution Check section above.
