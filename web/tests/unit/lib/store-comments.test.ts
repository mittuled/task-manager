import { describe, it, expect, vi, beforeEach } from "vitest";
import { act } from "@testing-library/react";
import type { Comment } from "@/types/models";

// T236: Comment store tests — CRUD, filter by task, async ops
// RED phase: tests reference useCommentStore that does NOT exist yet.

// Mock global fetch for async operations
const mockFetch = vi.fn();
global.fetch = mockFetch;

// ---------------------------------------------------------------------------
// Helper: create a minimal valid Comment object
// ---------------------------------------------------------------------------
function makeComment(overrides: Partial<Comment> = {}): Comment {
  return {
    id: overrides.id ?? "comment-1",
    content: overrides.content ?? "This is a test comment",
    authorID: overrides.authorID ?? "user-1",
    authorName: overrides.authorName ?? "Alice",
    createdAt: overrides.createdAt ?? new Date().toISOString(),
    taskId: overrides.taskId ?? "task-1",
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("Comment Store", () => {
  beforeEach(() => {
    vi.resetModules();
    mockFetch.mockReset();
  });

  // -------------------------------------------------------------------------
  // addComment — adds to comments array
  // -------------------------------------------------------------------------

  describe("addComment", () => {
    it("adds a comment to the list", async () => {
      const { useCommentStore } = await import("@/lib/store");

      const comment = makeComment({ id: "c-new", content: "Hello world" });

      act(() => {
        useCommentStore.getState().addComment(comment);
      });

      const comments = useCommentStore.getState().comments;
      expect(comments).toHaveLength(1);
      expect(comments[0].id).toBe("c-new");
      expect(comments[0].content).toBe("Hello world");
    });
  });

  // -------------------------------------------------------------------------
  // removeComment — removes by id
  // -------------------------------------------------------------------------

  describe("removeComment", () => {
    it("removes a comment by id", async () => {
      const { useCommentStore } = await import("@/lib/store");

      act(() => {
        useCommentStore.setState({
          comments: [
            makeComment({ id: "c-1" }),
            makeComment({ id: "c-2" }),
          ],
        });
      });

      act(() => {
        useCommentStore.getState().removeComment("c-1");
      });

      const comments = useCommentStore.getState().comments;
      expect(comments).toHaveLength(1);
      expect(comments[0].id).toBe("c-2");
    });
  });

  // -------------------------------------------------------------------------
  // getCommentsForTask — filters by taskId
  // -------------------------------------------------------------------------

  describe("getCommentsForTask", () => {
    it("filters comments by taskId", async () => {
      const { useCommentStore } = await import("@/lib/store");

      act(() => {
        useCommentStore.setState({
          comments: [
            makeComment({ id: "c-1", taskId: "task-1" }),
            makeComment({ id: "c-2", taskId: "task-2" }),
            makeComment({ id: "c-3", taskId: "task-1" }),
          ],
        });
      });

      const result = useCommentStore.getState().getCommentsForTask("task-1");
      expect(result).toHaveLength(2);
      expect(result.map((c) => c.id)).toEqual(["c-1", "c-3"]);
    });
  });

  // -------------------------------------------------------------------------
  // fetchComments — calls API and sets list
  // -------------------------------------------------------------------------

  describe("fetchComments", () => {
    it("calls API and sets comments list", async () => {
      const remoteComments = [
        makeComment({ id: "remote-1", taskId: "task-1" }),
        makeComment({ id: "remote-2", taskId: "task-1" }),
      ];

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ comments: remoteComments }),
      });

      const { useCommentStore } = await import("@/lib/store");

      await act(async () => {
        await useCommentStore.getState().fetchComments("task-1");
      });

      const comments = useCommentStore.getState().comments;
      expect(comments).toHaveLength(2);
      expect(comments[0].id).toBe("remote-1");
      expect(mockFetch).toHaveBeenCalledWith(
        "/api/tasks/task-1/comments",
        expect.any(Object),
      );
    });
  });

  // -------------------------------------------------------------------------
  // addCommentAsync — optimistic add + POST API
  // -------------------------------------------------------------------------

  describe("addCommentAsync", () => {
    it("optimistically adds and rolls back on API failure", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: async () => ({ error: "Create failed" }),
      });

      const { useCommentStore } = await import("@/lib/store");

      const comment = makeComment({ id: "c-opt", content: "Optimistic" });

      await act(async () => {
        await useCommentStore.getState().addCommentAsync(comment);
      });

      // Should be rolled back because API failed
      const found = useCommentStore
        .getState()
        .comments.find((c) => c.id === "c-opt");
      expect(found).toBeUndefined();
    });
  });

  // -------------------------------------------------------------------------
  // deleteCommentAsync — optimistic delete + DELETE API
  // -------------------------------------------------------------------------

  describe("deleteCommentAsync", () => {
    it("optimistically deletes and rolls back on API failure", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: async () => ({ error: "Delete failed" }),
      });

      const { useCommentStore } = await import("@/lib/store");

      // Seed a comment
      act(() => {
        useCommentStore.setState({
          comments: [makeComment({ id: "c-del", content: "To be deleted" })],
        });
      });

      await act(async () => {
        await useCommentStore.getState().deleteCommentAsync("c-del");
      });

      // Should be restored after rollback because API failed
      const comment = useCommentStore
        .getState()
        .comments.find((c) => c.id === "c-del");
      expect(comment).toBeDefined();
      expect(comment?.content).toBe("To be deleted");
    });
  });
});
