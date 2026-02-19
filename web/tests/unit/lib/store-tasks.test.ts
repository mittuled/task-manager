import { describe, it, expect, vi, beforeEach } from "vitest";
import { act } from "@testing-library/react";
import type { Task } from "@/types/models";

// T073: Enhanced task store tests — optimistic updates, async CRUD, sync
// RED phase: tests reference fetchTasks, createTask, updateTaskAsync,
// deleteTaskAsync, syncTasks which do NOT exist on the store yet.

// Mock global fetch for async operations
const mockFetch = vi.fn();
global.fetch = mockFetch;

// ---------------------------------------------------------------------------
// Helper: create a minimal valid Task object
// ---------------------------------------------------------------------------
function makeTask(overrides: Partial<Task> = {}): Task {
  return {
    id: overrides.id ?? "task-1",
    title: overrides.title ?? "Test Task",
    itemType: 0,
    isCompleted: false,
    priority: 3,
    hasTime: false,
    isPinned: false,
    sortOrder: 0,
    createdAt: new Date().toISOString(),
    modifiedAt: new Date().toISOString(),
    projectId: "proj-1",
    ...overrides,
  };
}

describe("Task Store — Enhanced Async Operations", () => {
  beforeEach(() => {
    // Reset the store between tests by importing fresh
    vi.resetModules();
    mockFetch.mockReset();
  });

  // -------------------------------------------------------------------------
  // Existing functionality (GREEN — should pass against current store)
  // -------------------------------------------------------------------------

  describe("existing basic CRUD", () => {
    it("addTask adds a task to the store immediately", async () => {
      const { useTaskStore } = await import("@/lib/store");
      const task = makeTask({ id: "task-add" });

      act(() => {
        useTaskStore.getState().addTask(task);
      });

      const tasks = useTaskStore.getState().tasks;
      expect(tasks).toHaveLength(1);
      expect(tasks[0].id).toBe("task-add");
      expect(tasks[0].title).toBe("Test Task");
    });

    it("toggleComplete toggles isCompleted and sets completedAt", async () => {
      const { useTaskStore } = await import("@/lib/store");
      const task = makeTask({ id: "task-toggle", isCompleted: false });

      act(() => {
        useTaskStore.getState().addTask(task);
        useTaskStore.getState().toggleComplete("task-toggle");
      });

      const updated = useTaskStore.getState().tasks[0];
      expect(updated.isCompleted).toBe(true);
      expect(updated.completedAt).toBeDefined();

      // Toggle back
      act(() => {
        useTaskStore.getState().toggleComplete("task-toggle");
      });

      const toggledBack = useTaskStore.getState().tasks[0];
      expect(toggledBack.isCompleted).toBe(false);
      expect(toggledBack.completedAt).toBeUndefined();
    });
  });

  // -------------------------------------------------------------------------
  // NEW async functionality (RED — these reference methods that don't exist)
  // -------------------------------------------------------------------------

  describe("fetchTasks", () => {
    it("should fetch tasks from API and populate the store", async () => {
      const remoteTasks = [
        makeTask({ id: "remote-1", title: "Remote Task 1" }),
        makeTask({ id: "remote-2", title: "Remote Task 2" }),
      ];

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ tasks: remoteTasks }),
      });

      const { useTaskStore } = await import("@/lib/store");

      // fetchTasks does NOT exist yet — this will fail
      await act(async () => {
        await useTaskStore.getState().fetchTasks();
      });

      const tasks = useTaskStore.getState().tasks;
      expect(tasks).toHaveLength(2);
      expect(tasks[0].id).toBe("remote-1");
      expect(tasks[1].id).toBe("remote-2");
      expect(useTaskStore.getState().loading).toBe(false);
      expect(mockFetch).toHaveBeenCalledWith("/api/tasks", expect.any(Object));
    });
  });

  describe("createTask (optimistic)", () => {
    it("should add the task optimistically before API resolves", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ task: makeTask({ id: "server-id-1" }) }),
      });

      const { useTaskStore } = await import("@/lib/store");

      // createTask does NOT exist yet — this will fail
      const createPromise = act(async () => {
        return useTaskStore.getState().createTask(
          makeTask({ id: "optimistic-1", title: "New Optimistic Task" })
        );
      });

      // Task should appear immediately (optimistic)
      const tasksBeforeResolve = useTaskStore.getState().tasks;
      expect(tasksBeforeResolve.some((t) => t.title === "New Optimistic Task")).toBe(true);

      await createPromise;

      expect(mockFetch).toHaveBeenCalledWith(
        "/api/tasks",
        expect.objectContaining({ method: "POST" })
      );
    });

    it("should roll back optimistic add on API failure", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: async () => ({ error: "Internal Server Error" }),
      });

      const { useTaskStore } = await import("@/lib/store");

      // createTask does NOT exist yet — this will fail
      await act(async () => {
        await useTaskStore
          .getState()
          .createTask(makeTask({ id: "fail-1", title: "Will Fail" }));
      });

      // After rollback, the task should no longer be in the store
      const tasks = useTaskStore.getState().tasks;
      expect(tasks.find((t) => t.id === "fail-1")).toBeUndefined();
      expect(useTaskStore.getState().error).toBeTruthy();
    });
  });

  describe("updateTaskAsync (optimistic)", () => {
    it("should apply changes optimistically before API resolves", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ task: makeTask({ id: "task-u1", title: "Updated Title" }) }),
      });

      const { useTaskStore } = await import("@/lib/store");

      // Seed a task
      act(() => {
        useTaskStore.getState().addTask(makeTask({ id: "task-u1", title: "Original" }));
      });

      // updateTaskAsync does NOT exist yet — this will fail
      await act(async () => {
        await useTaskStore
          .getState()
          .updateTaskAsync("task-u1", { title: "Updated Title" });
      });

      const task = useTaskStore.getState().tasks.find((t) => t.id === "task-u1");
      expect(task?.title).toBe("Updated Title");
      expect(mockFetch).toHaveBeenCalledWith(
        "/api/tasks/task-u1",
        expect.objectContaining({ method: "PATCH" })
      );
    });

    it("should roll back optimistic update on API failure", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: async () => ({ error: "Server Error" }),
      });

      const { useTaskStore } = await import("@/lib/store");

      act(() => {
        useTaskStore
          .getState()
          .addTask(makeTask({ id: "task-u2", title: "Original Title" }));
      });

      // updateTaskAsync does NOT exist yet — this will fail
      await act(async () => {
        await useTaskStore
          .getState()
          .updateTaskAsync("task-u2", { title: "Bad Update" });
      });

      // Should revert to original title after rollback
      const task = useTaskStore.getState().tasks.find((t) => t.id === "task-u2");
      expect(task?.title).toBe("Original Title");
    });
  });

  describe("deleteTaskAsync (optimistic)", () => {
    it("should remove task optimistically and roll back on failure", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: async () => ({ error: "Delete failed" }),
      });

      const { useTaskStore } = await import("@/lib/store");

      act(() => {
        useTaskStore
          .getState()
          .addTask(makeTask({ id: "task-d1", title: "To Delete" }));
      });

      // deleteTaskAsync does NOT exist yet — this will fail
      await act(async () => {
        await useTaskStore.getState().deleteTaskAsync("task-d1");
      });

      // Should be restored after rollback because API failed
      const task = useTaskStore.getState().tasks.find((t) => t.id === "task-d1");
      expect(task).toBeDefined();
      expect(task?.title).toBe("To Delete");
    });
  });

  describe("syncTasks", () => {
    it("should sync local store with server and merge changes", async () => {
      const serverTasks = [
        makeTask({ id: "sync-1", title: "Synced Task" }),
      ];

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ tasks: serverTasks }),
      });

      const { useTaskStore } = await import("@/lib/store");

      // syncTasks does NOT exist yet — this will fail
      await act(async () => {
        await useTaskStore.getState().syncTasks();
      });

      const tasks = useTaskStore.getState().tasks;
      expect(tasks.some((t) => t.id === "sync-1")).toBe(true);
      expect(useTaskStore.getState().loading).toBe(false);
    });
  });
});
