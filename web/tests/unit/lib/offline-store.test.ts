import { describe, it, expect, beforeEach, vi } from "vitest";

// T016: Tests for offline store — IndexedDB operations, sync queue

describe("Offline Store", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  describe("IndexedDB Operations", () => {
    it("should store a task and retrieve it by id", async () => {
      const { offlineStore } = await import("@/lib/offline-store");
      const task = {
        id: "test-1",
        title: "Test Task",
        isCompleted: false,
        priority: 4 as const,
        itemType: 0 as const,
        hasTime: false,
        isPinned: false,
        sortOrder: 0,
        projectId: "proj-1",
        createdAt: new Date().toISOString(),
        modifiedAt: new Date().toISOString(),
      };
      await offlineStore.tasks.put(task);
      const retrieved = await offlineStore.tasks.get("test-1");
      expect(retrieved).toBeDefined();
      expect(retrieved!.title).toBe("Test Task");
    });

    it("should list all tasks", async () => {
      const { offlineStore } = await import("@/lib/offline-store");
      const tasks = await offlineStore.tasks.getAll();
      expect(Array.isArray(tasks)).toBe(true);
    });

    it("should delete a task by id", async () => {
      const { offlineStore } = await import("@/lib/offline-store");
      await offlineStore.tasks.put({
        id: "del-1",
        title: "To Delete",
        isCompleted: false,
        priority: 4 as const,
        itemType: 0 as const,
        hasTime: false,
        isPinned: false,
        sortOrder: 0,
        projectId: "proj-1",
        createdAt: new Date().toISOString(),
        modifiedAt: new Date().toISOString(),
      });
      await offlineStore.tasks.delete("del-1");
      const result = await offlineStore.tasks.get("del-1");
      expect(result).toBeUndefined();
    });

    it("should store and retrieve projects", async () => {
      const { offlineStore } = await import("@/lib/offline-store");
      const project = {
        id: "proj-1",
        name: "My Project",
        colorHex: "#FF0000",
        icon: "folder",
        iconType: 0 as const,
        viewMode: 0 as const,
        isArchived: false,
        isInbox: false,
        isShared: false,
        sortOrder: 0,
        createdAt: new Date().toISOString(),
        modifiedAt: new Date().toISOString(),
      };
      await offlineStore.projects.put(project);
      const retrieved = await offlineStore.projects.get("proj-1");
      expect(retrieved!.name).toBe("My Project");
    });
  });

  describe("Sync Queue", () => {
    it("should enqueue a pending change", async () => {
      const { syncQueue } = await import("@/lib/offline-store");
      await syncQueue.enqueue({
        type: "create",
        entity: "task",
        recordId: "task-new",
        data: { title: "New Task" },
      });
      const pending = await syncQueue.getPending();
      expect(pending.length).toBeGreaterThan(0);
    });

    it("should dequeue after successful sync", async () => {
      const { syncQueue } = await import("@/lib/offline-store");
      await syncQueue.enqueue({
        type: "update",
        entity: "task",
        recordId: "task-1",
        data: { title: "Updated" },
      });
      const pending = await syncQueue.getPending();
      const entry = pending[pending.length - 1];
      await syncQueue.dequeue(entry.id!);
      const afterDequeue = await syncQueue.getPending();
      const found = afterDequeue.find((p) => p.id === entry.id);
      expect(found).toBeUndefined();
    });

    it("should preserve queue order (FIFO)", async () => {
      const { syncQueue } = await import("@/lib/offline-store");
      await syncQueue.clear();
      await syncQueue.enqueue({
        type: "create",
        entity: "task",
        recordId: "a",
        data: {},
      });
      await syncQueue.enqueue({
        type: "create",
        entity: "task",
        recordId: "b",
        data: {},
      });
      const pending = await syncQueue.getPending();
      expect(pending[0].recordId).toBe("a");
      expect(pending[1].recordId).toBe("b");
    });
  });
});
