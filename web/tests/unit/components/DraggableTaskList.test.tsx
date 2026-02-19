import { describe, it, expect, beforeEach } from "vitest";
import { useTaskStore } from "@/lib/store";
import type { Task } from "@/types/models";

// Helper to create a minimal task fixture
function makeTask(overrides: Partial<Task> = {}): Task {
  return {
    id: crypto.randomUUID(),
    title: "Test Task",
    itemType: 0,
    isCompleted: false,
    priority: 4,
    hasTime: false,
    isPinned: false,
    sortOrder: 0,
    createdAt: new Date().toISOString(),
    modifiedAt: new Date().toISOString(),
    projectId: "proj-1",
    ...overrides,
  };
}

describe("DraggableTaskList – reorder logic (T194)", () => {
  beforeEach(() => {
    useTaskStore.setState({ tasks: [], loading: false, error: null });
  });

  it("reorderTask updates sortOrder based on position between items", () => {
    const t1 = makeTask({ id: "t1", sortOrder: 1 });
    const t2 = makeTask({ id: "t2", sortOrder: 3 });
    const t3 = makeTask({ id: "t3", sortOrder: 5 });
    useTaskStore.setState({ tasks: [t1, t2, t3] });

    const sectionTasks = [t1, t2, t3]; // sorted by sortOrder
    // Move t3 to index 1 (between t1 and t2)
    useTaskStore.getState().reorderTask("t3", 1, sectionTasks);

    const updated = useTaskStore.getState().tasks.find((t) => t.id === "t3");
    expect(updated).toBeDefined();
    // Should be midpoint of t1.sortOrder(1) and t2.sortOrder(3) = 2
    expect(updated!.sortOrder).toBe(2);
  });

  it("reorderTask moves to beginning with sortOrder less than first item", () => {
    const t1 = makeTask({ id: "t1", sortOrder: 2 });
    const t2 = makeTask({ id: "t2", sortOrder: 4 });
    useTaskStore.setState({ tasks: [t1, t2] });

    const sectionTasks = [t1, t2];
    // Move t2 to index 0 (beginning)
    useTaskStore.getState().reorderTask("t2", 0, sectionTasks);

    const updated = useTaskStore.getState().tasks.find((t) => t.id === "t2");
    expect(updated).toBeDefined();
    // Should be first.sortOrder - 1 = 2 - 1 = 1
    expect(updated!.sortOrder).toBe(1);
  });

  it("reorderTask moves to end with sortOrder greater than last item", () => {
    const t1 = makeTask({ id: "t1", sortOrder: 2 });
    const t2 = makeTask({ id: "t2", sortOrder: 4 });
    useTaskStore.setState({ tasks: [t1, t2] });

    const sectionTasks = [t1, t2];
    // Move t1 to index 2 (end, after last item)
    useTaskStore.getState().reorderTask("t1", 2, sectionTasks);

    const updated = useTaskStore.getState().tasks.find((t) => t.id === "t1");
    expect(updated).toBeDefined();
    // Should be last.sortOrder + 1 = 4 + 1 = 5
    expect(updated!.sortOrder).toBe(5);
  });

  it("moveTaskToSection updates task sectionId", () => {
    const t1 = makeTask({ id: "t1", sectionId: "sec-1" });
    useTaskStore.setState({ tasks: [t1] });

    useTaskStore.getState().moveTaskToSection("t1", "sec-2");

    const updated = useTaskStore.getState().tasks.find((t) => t.id === "t1");
    expect(updated).toBeDefined();
    expect(updated!.sectionId).toBe("sec-2");
  });

  it("moveTaskToProject updates task projectId", () => {
    const t1 = makeTask({ id: "t1", projectId: "proj-1" });
    useTaskStore.setState({ tasks: [t1] });

    useTaskStore.getState().moveTaskToProject("t1", "proj-2");

    const updated = useTaskStore.getState().tasks.find((t) => t.id === "t1");
    expect(updated).toBeDefined();
    expect(updated!.projectId).toBe("proj-2");
  });

  it("makeSubtask sets parentTaskId and returns false if parent is already a subtask", () => {
    const parent = makeTask({ id: "parent", parentTaskId: undefined });
    const child = makeTask({ id: "child", parentTaskId: undefined });
    const nested = makeTask({ id: "nested", parentTaskId: "grandparent" });
    useTaskStore.setState({ tasks: [parent, child, nested] });

    // Valid: make child a subtask of parent
    const result1 = useTaskStore.getState().makeSubtask("child", "parent");
    expect(result1).toBe(true);

    const updatedChild = useTaskStore.getState().tasks.find((t) => t.id === "child");
    expect(updatedChild!.parentTaskId).toBe("parent");

    // Invalid: nested is already a subtask, cannot be a parent
    const result2 = useTaskStore.getState().makeSubtask("child", "nested");
    expect(result2).toBe(false);
  });
});
