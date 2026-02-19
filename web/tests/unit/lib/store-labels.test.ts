import { describe, it, expect, vi, beforeEach } from "vitest";
import { act } from "@testing-library/react";
import type { Label, TaskLabel } from "@/types/models";

// T140: Label store tests — async CRUD, task-label relationships, togglePublic
// RED phase: tests reference methods that do NOT exist on useLabelStore yet.

// Mock global fetch for async operations
const mockFetch = vi.fn();
global.fetch = mockFetch;

// ---------------------------------------------------------------------------
// Helper: create a minimal valid Label object
// ---------------------------------------------------------------------------
function makeLabel(overrides: Partial<Label> = {}): Label {
  return {
    id: overrides.id ?? "label-1",
    name: overrides.name ?? "Test Label",
    colorHex: overrides.colorHex ?? "#FF0000",
    isPublic: overrides.isPublic ?? false,
    sortOrder: overrides.sortOrder ?? 0,
    ownerID: overrides.ownerID ?? "user-1",
    createdAt: overrides.createdAt ?? new Date().toISOString(),
    ...overrides,
  };
}

function makeTaskLabel(overrides: Partial<TaskLabel> = {}): TaskLabel {
  return {
    id: overrides.id ?? "tl-1",
    taskId: overrides.taskId ?? "task-1",
    labelId: overrides.labelId ?? "label-1",
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("Label Store — Async Operations & Task Relationships", () => {
  beforeEach(() => {
    vi.resetModules();
    mockFetch.mockReset();
  });

  // -------------------------------------------------------------------------
  // fetchLabels
  // -------------------------------------------------------------------------

  describe("fetchLabels", () => {
    it("fetches labels from API and sets them in store", async () => {
      const remoteLabels = [
        makeLabel({ id: "remote-1", name: "Bug" }),
        makeLabel({ id: "remote-2", name: "Feature" }),
      ];

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ labels: remoteLabels }),
      });

      const { useLabelStore } = await import("@/lib/store");

      // fetchLabels does NOT exist yet — this will fail
      await act(async () => {
        await useLabelStore.getState().fetchLabels();
      });

      const labels = useLabelStore.getState().labels;
      expect(labels).toHaveLength(2);
      expect(labels[0].id).toBe("remote-1");
      expect(labels[0].name).toBe("Bug");
      expect(labels[1].id).toBe("remote-2");
      expect(mockFetch).toHaveBeenCalledWith("/api/labels", expect.any(Object));
    });
  });

  // -------------------------------------------------------------------------
  // createLabelAsync (optimistic with rollback)
  // -------------------------------------------------------------------------

  describe("createLabelAsync", () => {
    it("optimistically adds label, rolls back on failure", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: async () => ({ error: "Internal Server Error" }),
      });

      const { useLabelStore } = await import("@/lib/store");

      const newLabel = makeLabel({ id: "opt-1", name: "Optimistic Label" });

      // createLabelAsync does NOT exist yet — this will fail
      await act(async () => {
        await useLabelStore.getState().createLabelAsync(newLabel);
      });

      // After rollback due to API failure, label should be removed
      const labels = useLabelStore.getState().labels;
      expect(labels.find((l) => l.id === "opt-1")).toBeUndefined();
    });
  });

  // -------------------------------------------------------------------------
  // deleteLabelAsync (optimistic with rollback)
  // -------------------------------------------------------------------------

  describe("deleteLabelAsync", () => {
    it("optimistically removes label, rolls back on failure", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: async () => ({ error: "Delete failed" }),
      });

      const { useLabelStore } = await import("@/lib/store");

      // Seed a label into the store
      act(() => {
        useLabelStore.getState().addLabel(
          makeLabel({ id: "del-1", name: "To Delete" }),
        );
      });

      // deleteLabelAsync does NOT exist yet — this will fail
      await act(async () => {
        await useLabelStore.getState().deleteLabelAsync("del-1");
      });

      // Should be restored after rollback because API failed
      const label = useLabelStore
        .getState()
        .labels.find((l) => l.id === "del-1");
      expect(label).toBeDefined();
      expect(label?.name).toBe("To Delete");
    });
  });

  // -------------------------------------------------------------------------
  // assignLabelToTask
  // -------------------------------------------------------------------------

  describe("assignLabelToTask", () => {
    it("adds a TaskLabel entry to taskLabels", async () => {
      const { useLabelStore } = await import("@/lib/store");

      // assignLabelToTask does NOT exist yet — this will fail
      act(() => {
        useLabelStore.getState().assignLabelToTask("task-1", "label-1");
      });

      const taskLabels = useLabelStore.getState().taskLabels;
      expect(taskLabels).toHaveLength(1);
      expect(taskLabels[0].taskId).toBe("task-1");
      expect(taskLabels[0].labelId).toBe("label-1");
    });
  });

  // -------------------------------------------------------------------------
  // removeLabelFromTask
  // -------------------------------------------------------------------------

  describe("removeLabelFromTask", () => {
    it("removes a TaskLabel entry from taskLabels", async () => {
      const { useLabelStore } = await import("@/lib/store");

      // Seed a task-label relationship
      act(() => {
        useLabelStore.setState({
          taskLabels: [
            makeTaskLabel({ id: "tl-1", taskId: "task-1", labelId: "label-1" }),
            makeTaskLabel({ id: "tl-2", taskId: "task-1", labelId: "label-2" }),
          ],
        });
      });

      // removeLabelFromTask does NOT exist yet — this will fail
      act(() => {
        useLabelStore.getState().removeLabelFromTask("task-1", "label-1");
      });

      const taskLabels = useLabelStore.getState().taskLabels;
      expect(taskLabels).toHaveLength(1);
      expect(taskLabels[0].labelId).toBe("label-2");
    });
  });

  // -------------------------------------------------------------------------
  // getTaskCountForLabel
  // -------------------------------------------------------------------------

  describe("getTaskCountForLabel", () => {
    it("returns count of TaskLabels with matching labelId", async () => {
      const { useLabelStore } = await import("@/lib/store");

      // Seed task-label relationships
      act(() => {
        useLabelStore.setState({
          taskLabels: [
            makeTaskLabel({ id: "tl-1", taskId: "task-1", labelId: "label-1" }),
            makeTaskLabel({ id: "tl-2", taskId: "task-2", labelId: "label-1" }),
            makeTaskLabel({ id: "tl-3", taskId: "task-3", labelId: "label-2" }),
          ],
        });
      });

      // getTaskCountForLabel does NOT exist yet — this will fail
      const count = useLabelStore.getState().getTaskCountForLabel("label-1");
      expect(count).toBe(2);

      const count2 = useLabelStore.getState().getTaskCountForLabel("label-2");
      expect(count2).toBe(1);

      const count3 = useLabelStore
        .getState()
        .getTaskCountForLabel("label-nonexistent");
      expect(count3).toBe(0);
    });
  });

  // -------------------------------------------------------------------------
  // togglePublic
  // -------------------------------------------------------------------------

  describe("togglePublic", () => {
    it("toggles the isPublic flag of a label", async () => {
      const { useLabelStore } = await import("@/lib/store");

      // Seed a label with isPublic = false
      act(() => {
        useLabelStore
          .getState()
          .addLabel(makeLabel({ id: "toggle-1", isPublic: false }));
      });

      // togglePublic does NOT exist yet — this will fail
      act(() => {
        useLabelStore.getState().togglePublic("toggle-1");
      });

      const label = useLabelStore
        .getState()
        .labels.find((l) => l.id === "toggle-1");
      expect(label?.isPublic).toBe(true);

      // Toggle back
      act(() => {
        useLabelStore.getState().togglePublic("toggle-1");
      });

      const labelAfter = useLabelStore
        .getState()
        .labels.find((l) => l.id === "toggle-1");
      expect(labelAfter?.isPublic).toBe(false);
    });
  });
});
