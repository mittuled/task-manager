<!--
  Sync Impact Report
  ===================
  Version change: 0.0.0 (template) → 1.0.0 (initial ratification)

  Added principles:
    I.   Local-First Architecture
    II.  CloudKit as Single Source of Truth
    III. Platform Code Sharing
    IV.  Privacy by Default
    V.   Incremental Delivery
    VI.  Field-Level Conflict Resolution
    VII. Test-Driven Development (NON-NEGOTIABLE)
    VIII. Liquid Glass Design System
    IX.  Proper Versioning
    X.   Simplicity First (YAGNI)

  Added sections:
    - Performance & Scale Constraints
    - Quality Gates

  Removed sections: None (all template placeholders replaced)

  Templates requiring updates:
    - .specify/templates/plan-template.md — Constitution Check section will
      now evaluate these 10 principles ✅ (no structural change needed;
      plan.md already has a Constitution Check placeholder)
    - .specify/templates/spec-template.md — No change needed ✅
    - .specify/templates/tasks-template.md — No change needed ✅

  Spec/Plan deployment target impact:
    ⚠️ PENDING: spec.md, plan.md, and research.md reference macOS 14+ / iOS 17+.
    Principle VIII mandates iOS 26+ / macOS 26+ (Liquid Glass). These files
    need updating in the next /speckit.clarify or manual edit pass.

  Follow-up TODOs: None
-->

# Task Manager Constitution

## Core Principles

### I. Local-First Architecture

- All data MUST be persisted to the local store (Core Data on native,
  IndexedDB on web) before any cloud sync attempt
- The app MUST be fully functional without network connectivity for all
  personal task operations (create, edit, complete, delete, reorder)
- UI MUST update from the local store immediately; CloudKit sync MUST
  happen asynchronously in the background
- Network failures MUST NOT block, delay, or degrade local operations
- Changes made offline MUST queue automatically and sync when
  connectivity is restored without user intervention

**Rationale**: Task capture is time-sensitive. Any friction caused by
network dependency leads to forgotten tasks and abandoned usage.

### II. CloudKit as Single Source of Truth

- CloudKit MUST be the sole cloud backend for all user data — no
  third-party sync services (Todoist, CalDAV, Google Tasks, Firebase)
- Personal data MUST use the CloudKit private database, stored in a
  custom `PersonalData` zone under the user's iCloud storage quota
- Shared/collaborative project data MUST use CloudKit shared zones
  via CKShare, one custom zone per shared project
- Email/password web users MUST access CloudKit via the server-to-server
  API against the public database with user-scoped record filtering
- All CloudKit batch operations MUST respect the 400-record-per-operation
  limit; large syncs MUST be chunked accordingly

**Rationale**: A single backend simplifies architecture, eliminates sync
conflicts between services, and leverages native Apple integration for
the primary audience.

### III. Platform Code Sharing

- Native Apple code MUST share at minimum 80% between macOS and iOS
  via SwiftUI multiplatform targets
- Platform-specific code (menu bar, widgets, share extensions, window
  management) MUST be isolated in dedicated `macOS/` and `iOS/`
  directories — never in `Shared/`
- The web companion MUST provide functional parity with native where
  technically feasible; known CloudKit JS limitations (no offline, no
  real-time push) MUST be mitigated with IndexedDB caching and polling
- Shared business logic (parsers, validators, formatters) MUST NOT
  depend on platform-specific frameworks

**Rationale**: Maximizing shared code reduces maintenance burden, ensures
consistent behavior across platforms, and accelerates feature delivery.

### IV. Privacy by Default

- User data MUST be private by default — stored in the CloudKit private
  database with encryption at rest provided by iCloud
- Labels MUST default to personal/private; public visibility MUST
  require explicit user opt-in per label
- Shared project data MUST be scoped exclusively to invited members
  via CKShare permissions — no public access
- The app MUST NOT collect analytics, telemetry, or usage data without
  explicit, informed user consent
- Authentication credentials MUST be stored in the system Keychain
  (native) or secure browser storage (web) — never in plain text

**Rationale**: Privacy is a core differentiator for Apple ecosystem apps
and a user trust requirement for productivity tools containing
potentially sensitive personal and professional data.

### V. Incremental Delivery

- Features MUST be organized by user story with independent testability
- Each user story MUST be deployable as a standalone increment that
  delivers user value — no half-finished stories in any release
- MVP MUST be achievable with P1 stories only: Setup, CloudKit Sync,
  Auth, Core Tasks, Projects, Quick Add
- Each phase checkpoint MUST be validated before proceeding to the
  next phase
- Releases MUST follow priority order (P1 → P2 → P3) unless explicit
  justification is documented

**Rationale**: Incremental delivery reduces risk, enables early user
feedback, and ensures each release is a complete, usable product.

### VI. Field-Level Conflict Resolution

- Concurrent edits to different fields on the same record MUST be
  automatically merged with both changes preserved
- Same-field conflicts MUST use last-write-wins based on `modifiedAt`
  timestamp
- All conflict resolutions MUST be logged in TaskHistory with old and
  new values for auditability
- The app MUST NOT present manual conflict resolution dialogs to users
- Web clients MUST use CloudKit's `.changedKeys` save policy to achieve
  the same field-level merge behavior as native

**Rationale**: Task managers deal with discrete metadata updates, not
real-time collaborative text editing. Automatic resolution minimizes
friction while the audit trail ensures transparency.

### VII. Test-Driven Development (NON-NEGOTIABLE)

- Tests MUST be written before implementation code for all new features
  and bug fixes
- The Red-Green-Refactor cycle MUST be strictly followed:
  1. Write a failing test that defines the expected behavior
  2. Write the minimum implementation to make the test pass
  3. Refactor while keeping all tests green
- Native tests MUST use Swift Testing (`@Test` macro) for unit tests
  and XCTest for integration/UI tests
- Web tests MUST use Vitest for unit/integration tests and Playwright
  for end-to-end tests
- No pull request or feature branch MUST be merged with failing tests
- Test coverage MUST be maintained for all business logic, services,
  and view models — views may use snapshot or UI tests selectively

**Rationale**: TDD produces more reliable, maintainable code and catches
regressions early. For a multi-platform app with shared business logic,
test discipline prevents platform-specific breakage.

### VIII. Liquid Glass Design System

- The app MUST target iOS 26+ and macOS 26+ to leverage Apple's Liquid
  Glass design language introduced at WWDC 2025
- All UI components MUST adopt Liquid Glass materials, translucency,
  and depth effects as the primary visual style
- SwiftUI views MUST use the latest platform APIs for glass effects,
  including `.glassEffect()`, updated navigation bars, tab bars, and
  sidebar treatments
- The design MUST feel native to each platform — no cross-platform UI
  compromises that break Apple Human Interface Guidelines
- The web companion SHOULD approximate the Liquid Glass aesthetic using
  CSS `backdrop-filter`, glassmorphism patterns, and depth layering,
  while maintaining its own coherent design identity
- Accessibility MUST NOT be sacrificed for visual effects — all glass
  elements MUST maintain sufficient contrast ratios and support
  reduced transparency settings

**Rationale**: Targeting the latest Apple design system ensures the app
feels modern and native. Liquid Glass is the defining visual language
for the next generation of Apple apps.

### IX. Proper Versioning

- The project MUST use Semantic Versioning (MAJOR.MINOR.PATCH):
  - MAJOR: Breaking changes to data model, sync protocol, or user-facing
    behavior that requires migration
  - MINOR: New features, new user stories, or non-breaking enhancements
  - PATCH: Bug fixes, performance improvements, UI polish
- Every release MUST have a corresponding git tag in `vMAJOR.MINOR.PATCH`
  format
- The CloudKit schema MUST be versioned independently; schema migrations
  MUST be backward-compatible (additive only) since CloudKit does not
  support destructive schema changes
- Breaking data model changes MUST include a documented migration path
- Pre-1.0 releases MAY break conventions freely; post-1.0 the versioning
  contract is binding

**Rationale**: Proper versioning communicates change impact to users and
developers, enables safe rollbacks, and is essential for a multi-platform
app where native and web clients may run different versions.

### X. Simplicity First (YAGNI)

- Code MUST solve the current requirement — no speculative abstractions,
  premature generalizations, or "just in case" features
- Three similar lines of code are preferable to a premature abstraction
- Error handling and validation MUST only be added at system boundaries
  (user input, CloudKit API, file I/O) — internal code MAY trust its
  own contracts
- Configuration and feature flags MUST NOT be added unless there is a
  concrete, current need for runtime variability
- Dependencies MUST be added only when they provide significant value
  over a simple custom implementation — evaluate maintenance cost
- If a simpler approach works, it MUST be chosen over a more "elegant"
  or "scalable" alternative unless there is measured evidence of need

**Rationale**: Complexity is the primary enemy of shipping software.
Every abstraction has a maintenance cost. YAGNI keeps the codebase
lean, understandable, and fast to modify.

## Performance & Scale Constraints

- Task creation MUST complete in under 3 seconds (local save + UI update)
- Quick Add parsing and task creation MUST complete in under 5 seconds
- Search MUST return results within 1 second for up to 10,000 tasks
- CloudKit incremental sync MUST complete within 5 seconds when online
- Initial full sync of up to 10,000 records MUST complete in under
  30 seconds
- App launch to home view MUST complete in under 3 seconds
- Board view MUST render up to 100 cards without perceptible lag
- The app MUST support up to 10,000 tasks per user without degradation
- Drag and drop operations MUST provide visual feedback within 500ms

## Quality Gates

- **Pre-merge**: All tests MUST pass. No compiler warnings. No linting
  errors. Principle compliance verified.
- **Pre-release**: All quickstart.md integration scenarios MUST pass
  end-to-end. Performance benchmarks MUST meet the constraints above.
  Data integrity verification MUST pass.
- **Post-release**: CloudKit sync error rate MUST remain below 1%.
  Crash-free rate MUST exceed 99.5%.

## Governance

- This constitution supersedes all other development practices and
  conventions for the Task Manager project
- Amendments MUST be documented with rationale, approved by the project
  owner, and include a migration plan for any affected code
- All code reviews MUST verify compliance with these principles —
  non-compliant code MUST NOT be merged
- Principle VII (TDD) is NON-NEGOTIABLE and cannot be waived even for
  exploratory or prototype work that will be kept
- Complexity beyond the minimum required MUST be justified in writing
  (PR description or design document)
- Constitution version follows Semantic Versioning (see Principle IX)

**Version**: 1.0.0 | **Ratified**: 2026-02-18 | **Last Amended**: 2026-02-18
