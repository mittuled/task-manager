# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a **Specify Template** project — a specification-driven development framework for AI-assisted software development. It provides a structured workflow for managing features from specification through implementation. There is no application code yet; the repo contains workflow infrastructure (bash scripts, templates, and Claude Code commands).

## Speckit Workflow

The standard feature development flow uses slash commands in order:

1. `/speckit.specify "Feature description"` — creates `specs/###-feature/spec.md`
2. `/speckit.clarify` (optional) — refines spec with up to 5 clarification questions
3. `/speckit.plan` — creates plan.md, research.md, data-model.md, contracts/, quickstart.md
4. `/speckit.analyze` (optional, read-only) — validates cross-artifact consistency
5. `/speckit.tasks` — generates dependency-ordered tasks.md
6. `/speckit.checklist [domain]` — creates quality gate checklists
7. `/speckit.implement` — executes tasks with progress tracking
8. `/speckit.taskstoissues` (optional) — converts tasks to GitHub issues

Other commands: `/speckit.constitution` creates/updates project principles.

## Key Scripts

All in `.specify/scripts/bash/`, all support `--json` flag for structured output:

- **create-new-feature.sh** — creates feature branch + spec directory
- **check-prerequisites.sh** — validates feature setup (branch naming, required files)
- **setup-plan.sh** — initializes plan.md from template
- **update-agent-context.sh** — updates AI agent-specific context files
- **common.sh** — shared utilities (`get_repo_root`, `get_current_branch`, `check_feature_branch`, etc.)

## Conventions

- **Branch naming**: `###-feature-name` (e.g., `001-user-auth`), numeric prefix auto-incremented
- **Feature directories**: `specs/###-feature-name/` containing spec.md, plan.md, tasks.md, research.md, data-model.md, quickstart.md, contracts/, checklists/
- **Task IDs**: Sequential `T001`, `T002`, etc. with `[P]` for parallelizable and `[Story]` labels
- **User stories**: Prioritized as P1 (MVP), P2, P3; each independently testable
- **Clarification markers**: `[NEEDS CLARIFICATION: question]` (max 3 per spec)
- **Environment variable**: `SPECIFY_FEATURE` overrides branch detection for non-git environments

## Architecture Patterns

- **Phase-based implementation**: Setup → Foundational → User Stories (by priority) → Polish
- **TDD approach**: tests written before implementation code during `/speckit.implement`
- **Constitution authority**: non-negotiable project principles defined in `.specify/memory/constitution.md`, validated during planning
- **Cross-artifact validation**: spec.md ↔ plan.md ↔ tasks.md consistency checked by `/speckit.analyze`
- **Checklist gates**: checklists must pass before implementation proceeds

## Templates

All in `.specify/templates/`: spec-template.md, plan-template.md, tasks-template.md, checklist-template.md, constitution-template.md, agent-file-template.md. These are filled by the speckit commands — do not edit templates directly for feature work.

## Constitution (v1.0.0)

10 non-negotiable principles defined in `.specify/memory/constitution.md`:

1. **Local-First Architecture** — data persisted locally first, app works offline
2. **CloudKit as Single Source of Truth** — no third-party sync backends
3. **Platform Code Sharing** — 80%+ shared SwiftUI between macOS/iOS
4. **Privacy by Default** — private DB default, no analytics without consent
5. **Incremental Delivery** — features by user story, independently deployable
6. **Field-Level Conflict Resolution** — auto-merge, no manual conflict dialogs
7. **TDD (NON-NEGOTIABLE)** — tests before implementation, Red-Green-Refactor
8. **Liquid Glass Design System** — target iOS 26+ / macOS 26+
9. **Proper Versioning** — SemVer, git tags, backward-compatible CloudKit schema
10. **Simplicity First (YAGNI)** — no speculative abstractions

## Active Technologies
- Swift 6.x (native, iOS 26+ / macOS 26+), TypeScript 5.x (web) + SwiftUI (Liquid Glass), Core Data, CloudKit, NSPersistentCloudKitContainer (native); Next.js 14+, React 18+, Auth.js, CloudKit JS, @dnd-kit, react-markdown (web) (001-task-manager-app)
- Core Data with NSPersistentCloudKitContainer (native local + CloudKit sync); IndexedDB via `idb` (web offline cache); CloudKit private database (personal data) + CloudKit shared database (collaboration) (001-task-manager-app)

## Recent Changes
- 001-task-manager-app: Constitution v1.0.0 ratified with 10 principles; deployment targets updated to iOS 26+ / macOS 26+ for Liquid Glass
