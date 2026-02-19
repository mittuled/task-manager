import { describe, it, expect, vi, beforeEach } from "vitest";
import { act } from "@testing-library/react";
import type { Task, Project, Section } from "@/types/models";

// T152: Board-related store methods — RED phase
// Tests reference getColumnsForProject, moveCardBetweenColumns, toggleViewMode
// which DO NOT exist on the store yet. All 6 tests will fail with "is not a function".

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeTask(overrides: Partial<Task> = {}): Task {
  return {
    id: overrides.id ?? "task-1",
    title: overrides.title ?? "Test Task",
    itemType: 0,
    isCompleted: false,
    priority: 4,
    hasTime: false,
    isPinned: false,
    sortOrder: overrides.sortOrder ?? 0,
    createdAt: new Date().toISOString(),
    modifiedAt: new Date().toISOString(),
    projectId: overrides.projectId ?? "proj-1",
    sectionId: overrides.sectionId,
    ...overrides,
  };
}

function makeSection(overrides: Partial<Section> = {}): Section {
  return {
    id: overrides.id ?? "sec-1",
    name: overrides.name ?? "Test Section",
    sortOrder: overrides.sortOrder ?? 0,
    createdAt: new Date().toISOString(),
    projectId: overrides.projectId ?? "proj-1",
    ...overrides,
  };
}

function makeProject(overrides: Partial<Project> = {}): Project {
  return {
    id: overrides.id ?? "proj-1",
    name: overrides.name ?? "Test Project",
    colorHex: "#FF0000",
    icon: "📁",
    iconType: 1,
    viewMode: 0,
    isArchived: false,
    isInbox: false,
    isShared: false,
    sortOrder: 0,
    createdAt: new Date().toISOString(),
    modifiedAt: new Date().toISOString(),
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("Board Store — Multiple Views (Phase 10)", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  // -------------------------------------------------------------------------
  // getColumnsForProject
  // -------------------------------------------------------------------------

  describe("getColumnsForProject", () => {
    it("returns sections with their tasks", async () => {
      const { useProjectStore, useSectionStore, useTaskStore } = await import(
        "@/lib/store"
      );

      // Seed stores with test data
      act(() => {
        useSectionStore.setState({
          sections: [
            makeSection({ id: "sec-1", name: "To Do", sortOrder: 0, projectId: "proj-1" }),
            makeSection({ id: "sec-2", name: "In Progress", sortOrder: 1, projectId: "proj-1" }),
          ],
        });
        useTaskStore.setState({
          tasks: [
            makeTask({ id: "task-1", title: "Task 1", sectionId: "sec-1", projectId: "proj-1", sortOrder: 0 }),
            makeTask({ id: "task-2", title: "Task 2", sectionId: "sec-1", projectId: "proj-1", sortOrder: 1 }),
            makeTask({ id: "task-3", title: "Task 3", sectionId: "sec-2", projectId: "proj-1", sortOrder: 0 }),
          ],
          loading: false,
          error: null,
        });
        useProjectStore.setState({
          projects: [makeProject({ id: "proj-1", name: "Test" })],
          loading: false,
          error: null,
        });
      });

      // getColumnsForProject does NOT exist yet — this will fail
      const columns = useProjectStore.getState().getColumnsForProject("proj-1");

      expect(columns).toHaveLength(2);
      // First column: "To Do" with 2 tasks
      expect(columns[0].section.id).toBe("sec-1");
      expect(columns[0].section.name).toBe("To Do");
      expect(columns[0].tasks).toHaveLength(2);
      expect(columns[0].tasks[0].id).toBe("task-1");
      expect(columns[0].tasks[1].id).toBe("task-2");
      // Second column: "In Progress" with 1 task
      expect(columns[1].section.id).toBe("sec-2");
      expect(columns[1].section.name).toBe("In Progress");
      expect(columns[1].tasks).toHaveLength(1);
      expect(columns[1].tasks[0].id).toBe("task-3");
    });

    it("returns empty columns for sections with no tasks", async () => {
      const { useProjectStore, useSectionStore, useTaskStore } = await import(
        "@/lib/store"
      );

      // Seed stores: sections exist but no tasks assigned to them
      act(() => {
        useSectionStore.setState({
          sections: [
            makeSection({ id: "sec-a", name: "Backlog", sortOrder: 0, projectId: "proj-1" }),
            makeSection({ id: "sec-b", name: "Done", sortOrder: 1, projectId: "proj-1" }),
          ],
        });
        useTaskStore.setState({
          tasks: [],
          loading: false,
          error: null,
        });
        useProjectStore.setState({
          projects: [makeProject({ id: "proj-1", name: "Empty Board" })],
          loading: false,
          error: null,
        });
      });

      // getColumnsForProject does NOT exist yet — this will fail
      const columns = useProjectStore.getState().getColumnsForProject("proj-1");

      expect(columns).toHaveLength(2);
      expect(columns[0].section.id).toBe("sec-a");
      expect(columns[0].tasks).toHaveLength(0);
      expect(columns[1].section.id).toBe("sec-b");
      expect(columns[1].tasks).toHaveLength(0);
    });
  });

  // -------------------------------------------------------------------------
  // moveCardBetweenColumns
  // -------------------------------------------------------------------------

  describe("moveCardBetweenColumns", () => {
    it("updates task's sectionId", async () => {
      const { useProjectStore, useSectionStore, useTaskStore } = await import(
        "@/lib/store"
      );

      act(() => {
        useSectionStore.setState({
          sections: [
            makeSection({ id: "sec-1", name: "To Do", sortOrder: 0, projectId: "proj-1" }),
            makeSection({ id: "sec-2", name: "In Progress", sortOrder: 1, projectId: "proj-1" }),
          ],
        });
        useTaskStore.setState({
          tasks: [
            makeTask({ id: "task-1", title: "Move Me", sectionId: "sec-1", projectId: "proj-1", sortOrder: 0 }),
          ],
          loading: false,
          error: null,
        });
        useProjectStore.setState({
          projects: [makeProject({ id: "proj-1" })],
          loading: false,
          error: null,
        });
      });

      // moveCardBetweenColumns does NOT exist yet — this will fail
      act(() => {
        useProjectStore.getState().moveCardBetweenColumns("task-1", "sec-2", 0);
      });

      const task = useTaskStore.getState().tasks.find((t) => t.id === "task-1");
      expect(task?.sectionId).toBe("sec-2");
    });

    it("updates task's sortOrder to targetIndex", async () => {
      const { useProjectStore, useSectionStore, useTaskStore } = await import(
        "@/lib/store"
      );

      act(() => {
        useSectionStore.setState({
          sections: [
            makeSection({ id: "sec-1", name: "To Do", sortOrder: 0, projectId: "proj-1" }),
            makeSection({ id: "sec-2", name: "In Progress", sortOrder: 1, projectId: "proj-1" }),
          ],
        });
        useTaskStore.setState({
          tasks: [
            makeTask({ id: "task-1", title: "Move Me", sectionId: "sec-1", projectId: "proj-1", sortOrder: 0 }),
            makeTask({ id: "task-2", title: "Existing", sectionId: "sec-2", projectId: "proj-1", sortOrder: 0 }),
          ],
          loading: false,
          error: null,
        });
        useProjectStore.setState({
          projects: [makeProject({ id: "proj-1" })],
          loading: false,
          error: null,
        });
      });

      // moveCardBetweenColumns does NOT exist yet — this will fail
      // Move task-1 to sec-2 at index 1 (after task-2)
      act(() => {
        useProjectStore.getState().moveCardBetweenColumns("task-1", "sec-2", 1);
      });

      const task = useTaskStore.getState().tasks.find((t) => t.id === "task-1");
      expect(task?.sortOrder).toBe(1);
      expect(task?.sectionId).toBe("sec-2");
    });
  });

  // -------------------------------------------------------------------------
  // toggleViewMode
  // -------------------------------------------------------------------------

  describe("toggleViewMode", () => {
    it("switches from list (0) to board (1)", async () => {
      const { useProjectStore } = await import("@/lib/store");

      act(() => {
        useProjectStore.setState({
          projects: [makeProject({ id: "proj-1", viewMode: 0 })],
          loading: false,
          error: null,
        });
      });

      // toggleViewMode does NOT exist yet — this will fail
      act(() => {
        useProjectStore.getState().toggleViewMode("proj-1");
      });

      const project = useProjectStore
        .getState()
        .projects.find((p) => p.id === "proj-1");
      expect(project?.viewMode).toBe(1);
    });

    it("switches from board (1) back to list (0)", async () => {
      const { useProjectStore } = await import("@/lib/store");

      act(() => {
        useProjectStore.setState({
          projects: [makeProject({ id: "proj-1", viewMode: 1 })],
          loading: false,
          error: null,
        });
      });

      // toggleViewMode does NOT exist yet — this will fail
      act(() => {
        useProjectStore.getState().toggleViewMode("proj-1");
      });

      const project = useProjectStore
        .getState()
        .projects.find((p) => p.id === "proj-1");
      expect(project?.viewMode).toBe(0);
    });
  });
});
