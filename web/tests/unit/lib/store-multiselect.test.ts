import { describe, it, expect, vi, beforeEach } from "vitest";
import { act } from "@testing-library/react";

// T225: Multi-select store tests — toggle, clear, count, range selection
// RED phase: tests reference useMultiSelectStore that does NOT exist yet.

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("Multi-Select Store", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  // -------------------------------------------------------------------------
  // toggleSelection — adds task ID to selection set
  // -------------------------------------------------------------------------

  describe("toggleSelection", () => {
    it("adds task ID to selection", async () => {
      const { useMultiSelectStore } = await import("@/lib/store");

      act(() => {
        useMultiSelectStore.getState().toggleSelection("task-1");
      });

      const ids = useMultiSelectStore.getState().selectedIds;
      expect(ids).toContain("task-1");
      expect(ids).toHaveLength(1);
    });

    it("deselects an already-selected ID", async () => {
      const { useMultiSelectStore } = await import("@/lib/store");

      act(() => {
        useMultiSelectStore.getState().toggleSelection("task-1");
      });

      // Toggle again — should deselect
      act(() => {
        useMultiSelectStore.getState().toggleSelection("task-1");
      });

      const ids = useMultiSelectStore.getState().selectedIds;
      expect(ids).not.toContain("task-1");
      expect(ids).toHaveLength(0);
    });
  });

  // -------------------------------------------------------------------------
  // clearSelection — empties selection
  // -------------------------------------------------------------------------

  describe("clearSelection", () => {
    it("empties selection", async () => {
      const { useMultiSelectStore } = await import("@/lib/store");

      act(() => {
        useMultiSelectStore.getState().toggleSelection("task-1");
        useMultiSelectStore.getState().toggleSelection("task-2");
        useMultiSelectStore.getState().toggleSelection("task-3");
      });

      expect(useMultiSelectStore.getState().selectedIds).toHaveLength(3);

      act(() => {
        useMultiSelectStore.getState().clearSelection();
      });

      expect(useMultiSelectStore.getState().selectedIds).toHaveLength(0);
    });
  });

  // -------------------------------------------------------------------------
  // getSelectedCount — returns number of selected
  // -------------------------------------------------------------------------

  describe("getSelectedCount", () => {
    it("returns number of selected IDs", async () => {
      const { useMultiSelectStore } = await import("@/lib/store");

      act(() => {
        useMultiSelectStore.getState().toggleSelection("task-1");
        useMultiSelectStore.getState().toggleSelection("task-2");
      });

      expect(useMultiSelectStore.getState().getSelectedCount()).toBe(2);
    });
  });

  // -------------------------------------------------------------------------
  // isSelected — returns true/false for given ID
  // -------------------------------------------------------------------------

  describe("isSelected", () => {
    it("returns true for selected ID and false for unselected", async () => {
      const { useMultiSelectStore } = await import("@/lib/store");

      act(() => {
        useMultiSelectStore.getState().toggleSelection("task-1");
      });

      expect(useMultiSelectStore.getState().isSelected("task-1")).toBe(true);
      expect(useMultiSelectStore.getState().isSelected("task-99")).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // getSelectedIds — returns array of selected IDs
  // -------------------------------------------------------------------------

  describe("getSelectedIds", () => {
    it("returns array of selected IDs", async () => {
      const { useMultiSelectStore } = await import("@/lib/store");

      act(() => {
        useMultiSelectStore.getState().toggleSelection("task-1");
        useMultiSelectStore.getState().toggleSelection("task-2");
      });

      const ids = useMultiSelectStore.getState().getSelectedIds();
      expect(ids).toEqual(expect.arrayContaining(["task-1", "task-2"]));
      expect(ids).toHaveLength(2);
    });
  });

  // -------------------------------------------------------------------------
  // selectRange — selects all IDs in given array
  // -------------------------------------------------------------------------

  describe("selectRange", () => {
    it("selects all IDs in given array", async () => {
      const { useMultiSelectStore } = await import("@/lib/store");

      act(() => {
        useMultiSelectStore
          .getState()
          .selectRange(["task-1", "task-2", "task-3"]);
      });

      const ids = useMultiSelectStore.getState().selectedIds;
      expect(ids).toHaveLength(3);
      expect(ids).toContain("task-1");
      expect(ids).toContain("task-2");
      expect(ids).toContain("task-3");
    });
  });
});
