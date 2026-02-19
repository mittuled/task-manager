import { describe, it, expect, vi, beforeEach } from "vitest";
import { act } from "@testing-library/react";
import type { Attachment } from "@/types/models";

// T203: Attachment store tests — CRUD, file size validation, async ops
// RED phase: tests reference useAttachmentStore that does NOT exist yet.

// Mock global fetch for async operations
const mockFetch = vi.fn();
global.fetch = mockFetch;

// ---------------------------------------------------------------------------
// Helper: create a minimal valid Attachment object
// ---------------------------------------------------------------------------
function makeAttachment(overrides: Partial<Attachment> = {}): Attachment {
  return {
    id: overrides.id ?? "att-1",
    name: overrides.name ?? "test-file.txt",
    attachmentType: overrides.attachmentType ?? 0,
    url: overrides.url,
    fileData: overrides.fileData,
    createdAt: overrides.createdAt ?? new Date().toISOString(),
    taskId: overrides.taskId ?? "task-1",
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("Attachment Store", () => {
  beforeEach(() => {
    vi.resetModules();
    mockFetch.mockReset();
  });

  // -------------------------------------------------------------------------
  // addAttachment
  // -------------------------------------------------------------------------

  describe("addAttachment", () => {
    it("adds an attachment to the list", async () => {
      const { useAttachmentStore } = await import("@/lib/store");

      const attachment = makeAttachment({ id: "att-new", name: "doc.pdf" });

      act(() => {
        useAttachmentStore.getState().addAttachment(attachment);
      });

      const attachments = useAttachmentStore.getState().attachments;
      expect(attachments).toHaveLength(1);
      expect(attachments[0].id).toBe("att-new");
      expect(attachments[0].name).toBe("doc.pdf");
    });
  });

  // -------------------------------------------------------------------------
  // removeAttachment
  // -------------------------------------------------------------------------

  describe("removeAttachment", () => {
    it("removes an attachment from the list", async () => {
      const { useAttachmentStore } = await import("@/lib/store");

      // Seed two attachments
      act(() => {
        useAttachmentStore.setState({
          attachments: [
            makeAttachment({ id: "att-1" }),
            makeAttachment({ id: "att-2" }),
          ],
        });
      });

      act(() => {
        useAttachmentStore.getState().removeAttachment("att-1");
      });

      const attachments = useAttachmentStore.getState().attachments;
      expect(attachments).toHaveLength(1);
      expect(attachments[0].id).toBe("att-2");
    });
  });

  // -------------------------------------------------------------------------
  // getAttachmentsForTask
  // -------------------------------------------------------------------------

  describe("getAttachmentsForTask", () => {
    it("filters attachments by taskId", async () => {
      const { useAttachmentStore } = await import("@/lib/store");

      act(() => {
        useAttachmentStore.setState({
          attachments: [
            makeAttachment({ id: "att-1", taskId: "task-1" }),
            makeAttachment({ id: "att-2", taskId: "task-2" }),
            makeAttachment({ id: "att-3", taskId: "task-1" }),
          ],
        });
      });

      const result = useAttachmentStore.getState().getAttachmentsForTask("task-1");
      expect(result).toHaveLength(2);
      expect(result.map((a) => a.id)).toEqual(["att-1", "att-3"]);
    });
  });

  // -------------------------------------------------------------------------
  // validateFileSize
  // -------------------------------------------------------------------------

  describe("validateFileSize", () => {
    it("rejects file over 25MB", async () => {
      const { useAttachmentStore } = await import("@/lib/store");

      const maxSize = 25 * 1024 * 1024;

      // Exactly at limit should pass
      expect(useAttachmentStore.getState().validateFileSize(maxSize)).toBe(true);

      // Over limit should fail
      expect(useAttachmentStore.getState().validateFileSize(maxSize + 1)).toBe(false);

      // Under limit should pass
      expect(useAttachmentStore.getState().validateFileSize(1024)).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // fetchAttachments
  // -------------------------------------------------------------------------

  describe("fetchAttachments", () => {
    it("calls API and sets attachments list", async () => {
      const remoteAttachments = [
        makeAttachment({ id: "remote-1", taskId: "task-1" }),
        makeAttachment({ id: "remote-2", taskId: "task-1" }),
      ];

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ attachments: remoteAttachments }),
      });

      const { useAttachmentStore } = await import("@/lib/store");

      await act(async () => {
        await useAttachmentStore.getState().fetchAttachments("task-1");
      });

      const attachments = useAttachmentStore.getState().attachments;
      expect(attachments).toHaveLength(2);
      expect(attachments[0].id).toBe("remote-1");
      expect(mockFetch).toHaveBeenCalledWith(
        "/api/tasks/task-1/attachments",
        expect.any(Object),
      );
    });
  });

  // -------------------------------------------------------------------------
  // deleteAttachmentAsync (optimistic delete + API call)
  // -------------------------------------------------------------------------

  describe("deleteAttachmentAsync", () => {
    it("optimistically deletes and rolls back on API failure", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: async () => ({ error: "Delete failed" }),
      });

      const { useAttachmentStore } = await import("@/lib/store");

      // Seed an attachment
      act(() => {
        useAttachmentStore.setState({
          attachments: [makeAttachment({ id: "del-1", name: "to-delete.txt" })],
        });
      });

      await act(async () => {
        await useAttachmentStore.getState().deleteAttachmentAsync("del-1");
      });

      // Should be restored after rollback because API failed
      const attachment = useAttachmentStore
        .getState()
        .attachments.find((a) => a.id === "del-1");
      expect(attachment).toBeDefined();
      expect(attachment?.name).toBe("to-delete.txt");
    });
  });
});
