import { describe, it, expect, vi, beforeEach } from "vitest";
import { act } from "@testing-library/react";
import type { Task } from "@/types/models";

// T164: RED phase tests for subtask methods on useTaskStore
// getSubtasks, addSubtask, removeSubtask, toggleSubtaskComplete,
// getSubtaskProgress, canAddSubtask do NOT exist on the store yet.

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

describe("Task Store — Subtask Operations", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  // -------------------------------------------------------------------------
  // getSubtasks
  // -------------------------------------------------------------------------

  it("getSubtasks returns only tasks with matching parentTaskId", async () => {
    const { useTaskStore } = await import("@/lib/store");

    const parent = makeTask({ id: "parent-1" });
    const child1 = makeTask({ id: "child-1", title: "Child 1", parentTaskId: "parent-1" });
    const child2 = makeTask({ id: "child-2", title: "Child 2", parentTaskId: "parent-1" });
    const otherChild = makeTask({ id: "child-3", title: "Child 3", parentTaskId: "parent-2" });
    const topLevel = makeTask({ id: "top-1", title: "Top Level" });

    act(() => {
      useTaskStore.setState({ tasks: [parent, child1, child2, otherChild, topLevel] });
    });

    // getSubtasks does NOT exist yet — this will fail
    const subtasks = useTaskStore.getState().getSubtasks("parent-1");

    expect(subtasks).toHaveLength(2);
    expect(subtasks.map((t: Task) => t.id)).toEqual(["child-1", "child-2"]);
  });

  // -------------------------------------------------------------------------
  // addSubtask
  // -------------------------------------------------------------------------

  it("addSubtask creates a task with parentTaskId set", async () => {
    const { useTaskStore } = await import("@/lib/store");

    const parent = makeTask({ id: "parent-1", projectId: "proj-1" });

    act(() => {
      useTaskStore.setState({ tasks: [parent] });
    });

    // addSubtask does NOT exist yet — this will fail
    act(() => {
      useTaskStore.getState().addSubtask("parent-1", "New Subtask");
    });

    const tasks = useTaskStore.getState().tasks;
    const subtask = tasks.find((t: Task) => t.parentTaskId === "parent-1");

    expect(subtask).toBeDefined();
    expect(subtask!.title).toBe("New Subtask");
    expect(subtask!.parentTaskId).toBe("parent-1");
    expect(subtask!.isCompleted).toBe(false);
  });

  // -------------------------------------------------------------------------
  // removeSubtask
  // -------------------------------------------------------------------------

  it("removeSubtask removes the subtask from tasks array", async () => {
    const { useTaskStore } = await import("@/lib/store");

    const parent = makeTask({ id: "parent-1" });
    const child = makeTask({ id: "child-1", title: "Child", parentTaskId: "parent-1" });

    act(() => {
      useTaskStore.setState({ tasks: [parent, child] });
    });

    // removeSubtask does NOT exist yet — this will fail
    act(() => {
      useTaskStore.getState().removeSubtask("child-1");
    });

    const tasks = useTaskStore.getState().tasks;
    expect(tasks).toHaveLength(1);
    expect(tasks[0].id).toBe("parent-1");
  });

  // -------------------------------------------------------------------------
  // toggleSubtaskComplete
  // -------------------------------------------------------------------------

  it("toggleSubtaskComplete toggles isCompleted and sets completedAt", async () => {
    const { useTaskStore } = await import("@/lib/store");

    const child = makeTask({ id: "child-1", parentTaskId: "parent-1", isCompleted: false });

    act(() => {
      useTaskStore.setState({ tasks: [child] });
    });

    // toggleSubtaskComplete does NOT exist yet — this will fail
    act(() => {
      useTaskStore.getState().toggleSubtaskComplete("child-1");
    });

    const completed = useTaskStore.getState().tasks.find((t: Task) => t.id === "child-1");
    expect(completed!.isCompleted).toBe(true);
    expect(completed!.completedAt).toBeDefined();

    // Toggle back
    act(() => {
      useTaskStore.getState().toggleSubtaskComplete("child-1");
    });

    const uncompleted = useTaskStore.getState().tasks.find((t: Task) => t.id === "child-1");
    expect(uncompleted!.isCompleted).toBe(false);
    expect(uncompleted!.completedAt).toBeUndefined();
  });

  // -------------------------------------------------------------------------
  // getSubtaskProgress
  // -------------------------------------------------------------------------

  it("getSubtaskProgress returns correct completed and total counts", async () => {
    const { useTaskStore } = await import("@/lib/store");

    const parent = makeTask({ id: "parent-1" });
    const child1 = makeTask({ id: "child-1", parentTaskId: "parent-1", isCompleted: true, completedAt: new Date().toISOString() });
    const child2 = makeTask({ id: "child-2", parentTaskId: "parent-1", isCompleted: false });
    const child3 = makeTask({ id: "child-3", parentTaskId: "parent-1", isCompleted: true, completedAt: new Date().toISOString() });

    act(() => {
      useTaskStore.setState({ tasks: [parent, child1, child2, child3] });
    });

    // getSubtaskProgress does NOT exist yet — this will fail
    const progress = useTaskStore.getState().getSubtaskProgress("parent-1");

    expect(progress.completed).toBe(2);
    expect(progress.total).toBe(3);
  });

  // -------------------------------------------------------------------------
  // canAddSubtask — top-level task
  // -------------------------------------------------------------------------

  it("canAddSubtask returns true for a top-level task (no parentTaskId)", async () => {
    const { useTaskStore } = await import("@/lib/store");

    const topLevel = makeTask({ id: "top-1" });

    act(() => {
      useTaskStore.setState({ tasks: [topLevel] });
    });

    // canAddSubtask does NOT exist yet — this will fail
    const result = useTaskStore.getState().canAddSubtask("top-1");

    expect(result).toBe(true);
  });

  // -------------------------------------------------------------------------
  // canAddSubtask — subtask (prevents nesting)
  // -------------------------------------------------------------------------

  it("canAddSubtask returns false for a subtask (has parentTaskId)", async () => {
    const { useTaskStore } = await import("@/lib/store");

    const parent = makeTask({ id: "parent-1" });
    const child = makeTask({ id: "child-1", parentTaskId: "parent-1" });

    act(() => {
      useTaskStore.setState({ tasks: [parent, child] });
    });

    // canAddSubtask does NOT exist yet — this will fail
    const result = useTaskStore.getState().canAddSubtask("child-1");

    expect(result).toBe(false);
  });
});
