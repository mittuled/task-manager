import { describe, it, expect, beforeEach } from "vitest";
import { useProjectStore, useTaskStore, useSectionStore } from "@/lib/store";
import type { Task, Section } from "@/types/models";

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

function makeSection(overrides: Partial<Section> = {}): Section {
  return {
    id: crypto.randomUUID(),
    name: "Test Section",
    sortOrder: 0,
    createdAt: new Date().toISOString(),
    projectId: "proj-1",
    ...overrides,
  };
}

describe("DraggableBoard – board DnD logic (T195)", () => {
  beforeEach(() => {
    useTaskStore.setState({ tasks: [], loading: false, error: null });
    useSectionStore.setState({ sections: [] });
    useProjectStore.setState({ projects: [], loading: false, error: null });
  });

  it("moveCardBetweenColumns moves task to different sectionId and updates sortOrder", () => {
    const t1 = makeTask({ id: "t1", sectionId: "sec-1", sortOrder: 1 });
    useTaskStore.setState({ tasks: [t1] });

    useProjectStore.getState().moveCardBetweenColumns("t1", "sec-2", 5);

    const updated = useTaskStore.getState().tasks.find((t) => t.id === "t1");
    expect(updated).toBeDefined();
    expect(updated!.sectionId).toBe("sec-2");
    expect(updated!.sortOrder).toBe(5);
  });

  it("reorderColumn updates section sortOrder between items", () => {
    const s1 = makeSection({ id: "s1", sortOrder: 1 });
    const s2 = makeSection({ id: "s2", sortOrder: 3 });
    const s3 = makeSection({ id: "s3", sortOrder: 5 });
    useSectionStore.setState({ sections: [s1, s2, s3] });

    const allSections = [s1, s2, s3]; // sorted by sortOrder
    // Move s3 to index 1 (between s1 and s2)
    useProjectStore.getState().reorderColumn("s3", 1, allSections);

    const updated = useSectionStore.getState().sections.find((s) => s.id === "s3");
    expect(updated).toBeDefined();
    // Should be midpoint of s1.sortOrder(1) and s2.sortOrder(3) = 2
    expect(updated!.sortOrder).toBe(2);
  });

  it("reorderColumn to beginning gives sortOrder less than first", () => {
    const s1 = makeSection({ id: "s1", sortOrder: 2 });
    const s2 = makeSection({ id: "s2", sortOrder: 4 });
    useSectionStore.setState({ sections: [s1, s2] });

    const allSections = [s1, s2];
    // Move s2 to index 0 (beginning)
    useProjectStore.getState().reorderColumn("s2", 0, allSections);

    const updated = useSectionStore.getState().sections.find((s) => s.id === "s2");
    expect(updated).toBeDefined();
    // Should be first.sortOrder - 1 = 2 - 1 = 1
    expect(updated!.sortOrder).toBe(1);
  });

  it("reorderColumn to end gives sortOrder greater than last", () => {
    const s1 = makeSection({ id: "s1", sortOrder: 2 });
    const s2 = makeSection({ id: "s2", sortOrder: 4 });
    useSectionStore.setState({ sections: [s1, s2] });

    const allSections = [s1, s2];
    // Move s1 to index 2 (end)
    useProjectStore.getState().reorderColumn("s1", 2, allSections);

    const updated = useSectionStore.getState().sections.find((s) => s.id === "s1");
    expect(updated).toBeDefined();
    // Should be last.sortOrder + 1 = 4 + 1 = 5
    expect(updated!.sortOrder).toBe(5);
  });

  it("moveCardWithinColumn reorders task within same column", () => {
    const t1 = makeTask({ id: "t1", sectionId: "sec-1", sortOrder: 1 });
    const t2 = makeTask({ id: "t2", sectionId: "sec-1", sortOrder: 3 });
    const t3 = makeTask({ id: "t3", sectionId: "sec-1", sortOrder: 5 });
    useTaskStore.setState({ tasks: [t1, t2, t3] });

    const columnTasks = [t1, t2, t3]; // sorted by sortOrder
    // Move t1 to index 1 (between t2 and t3)
    useProjectStore.getState().moveCardWithinColumn("t1", 1, columnTasks);

    const updated = useTaskStore.getState().tasks.find((t) => t.id === "t1");
    expect(updated).toBeDefined();
    // Midpoint between t2.sortOrder(3) and t3.sortOrder(5) = 4
    // But we need to think about this: the item is removed first, so the remaining
    // list is [t2(3), t3(5)], and inserting at index 1 means between t2 and t3 = 4
    expect(updated!.sortOrder).toBe(4);
  });
});
