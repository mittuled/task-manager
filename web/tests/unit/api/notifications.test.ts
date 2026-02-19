import { describe, it, expect, beforeEach, vi } from "vitest";
import { NextRequest } from "next/server";

// T173: Notifications API route tests — GET, PATCH for notifications
// RED phase: imports reference route handlers that do NOT exist yet.

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

vi.mock("@/lib/cloudkit-s2s", () => ({
  queryPublicRecords: vi.fn(),
  savePublicRecord: vi.fn(),
  deletePublicRecord: vi.fn(),
}));

vi.mock("next-auth", () => ({
  getServerSession: vi.fn(),
}));

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function jsonRequest(url: string, init: RequestInit = {}): NextRequest {
  return new NextRequest(new URL(url, "http://localhost:3000"), {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init.headers as Record<string, string>),
    },
  });
}

// ---------------------------------------------------------------------------
// Tests — /api/notifications
// ---------------------------------------------------------------------------

describe("Notifications API Routes", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
  });

  // -------------------------------------------------------------------------
  // GET /api/notifications — returns notifications for authenticated user
  // -------------------------------------------------------------------------

  describe("GET /api/notifications", () => {
    it("returns notifications for authenticated user", async () => {
      const { getServerSession } = await import("next-auth");
      (getServerSession as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        user: { id: "user-1", email: "test@example.com" },
      });

      const { queryPublicRecords } = await import("@/lib/cloudkit-s2s");
      (queryPublicRecords as ReturnType<typeof vi.fn>).mockResolvedValueOnce([
        {
          recordName: "notif-1",
          fields: {
            notificationType: { value: "task_assigned" },
            isRead: { value: 0 },
            actorID: { value: "user-2" },
            actorName: { value: "Jane Doe" },
            targetType: { value: "task" },
            targetID: { value: "task-1" },
            message: { value: "Jane assigned you a task" },
            recipientID: { value: "user-1" },
            createdAt: { value: "2026-02-19T10:00:00Z" },
          },
        },
        {
          recordName: "notif-2",
          fields: {
            notificationType: { value: "comment_added" },
            isRead: { value: 1 },
            actorID: { value: "user-3" },
            actorName: { value: "John Smith" },
            targetType: { value: "task" },
            targetID: { value: "task-2" },
            message: { value: "John commented on your task" },
            recipientID: { value: "user-1" },
            createdAt: { value: "2026-02-18T15:00:00Z" },
          },
        },
      ]);

      // GET does NOT exist yet — this import will fail
      const { GET } = await import("@/app/api/notifications/route");

      const req = jsonRequest("http://localhost:3000/api/notifications");
      const response = await GET(req);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.notifications).toBeDefined();
      expect(data.notifications).toHaveLength(2);
      expect(data.notifications[0].notificationType).toBe("task_assigned");
      expect(data.notifications[1].notificationType).toBe("comment_added");
    });

    it("returns 401 when unauthenticated", async () => {
      const { getServerSession } = await import("next-auth");
      (getServerSession as ReturnType<typeof vi.fn>).mockResolvedValueOnce(
        null,
      );

      // GET does NOT exist yet — this import will fail
      const { GET } = await import("@/app/api/notifications/route");

      const req = jsonRequest("http://localhost:3000/api/notifications");
      const response = await GET(req);

      expect(response.status).toBe(401);
      const data = await response.json();
      expect(data.error).toBeDefined();
    });

    it("returns only unread notifications when unread=true", async () => {
      const { getServerSession } = await import("next-auth");
      (getServerSession as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        user: { id: "user-1", email: "test@example.com" },
      });

      const { queryPublicRecords } = await import("@/lib/cloudkit-s2s");
      (queryPublicRecords as ReturnType<typeof vi.fn>).mockResolvedValueOnce([
        {
          recordName: "notif-1",
          fields: {
            notificationType: { value: "task_assigned" },
            isRead: { value: 0 },
            actorID: { value: "user-2" },
            actorName: { value: "Jane Doe" },
            targetType: { value: "task" },
            targetID: { value: "task-1" },
            message: { value: "Jane assigned you a task" },
            recipientID: { value: "user-1" },
            createdAt: { value: "2026-02-19T10:00:00Z" },
          },
        },
      ]);

      // GET does NOT exist yet — this import will fail
      const { GET } = await import("@/app/api/notifications/route");

      const req = jsonRequest(
        "http://localhost:3000/api/notifications?unread=true",
      );
      const response = await GET(req);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.notifications).toBeDefined();
      expect(data.notifications).toHaveLength(1);
      expect(data.notifications[0].isRead).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // PATCH /api/notifications/[id] — marks notification as read
  // -------------------------------------------------------------------------

  describe("PATCH /api/notifications/[id]", () => {
    it("marks notification as read and returns 200", async () => {
      const { getServerSession } = await import("next-auth");
      (getServerSession as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        user: { id: "user-1", email: "test@example.com" },
      });

      const { savePublicRecord } = await import("@/lib/cloudkit-s2s");
      (savePublicRecord as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        recordName: "notif-1",
        fields: {
          notificationType: { value: "task_assigned" },
          isRead: { value: 1 },
          actorID: { value: "user-2" },
          actorName: { value: "Jane Doe" },
          targetType: { value: "task" },
          targetID: { value: "task-1" },
          message: { value: "Jane assigned you a task" },
          recipientID: { value: "user-1" },
          createdAt: { value: "2026-02-19T10:00:00Z" },
        },
      });

      // PATCH does NOT exist yet — this import will fail
      const { PATCH } = await import("@/app/api/notifications/[id]/route");

      const req = jsonRequest(
        "http://localhost:3000/api/notifications/notif-1",
        {
          method: "PATCH",
          body: JSON.stringify({ isRead: true }),
        },
      );
      const response = await PATCH(req, { params: { id: "notif-1" } });
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.notification).toBeDefined();
      expect(data.notification.isRead).toBe(true);
    });

    it("returns 401 when unauthenticated", async () => {
      const { getServerSession } = await import("next-auth");
      (getServerSession as ReturnType<typeof vi.fn>).mockResolvedValueOnce(
        null,
      );

      // PATCH does NOT exist yet — this import will fail
      const { PATCH } = await import("@/app/api/notifications/[id]/route");

      const req = jsonRequest(
        "http://localhost:3000/api/notifications/notif-1",
        {
          method: "PATCH",
          body: JSON.stringify({ isRead: true }),
        },
      );
      const response = await PATCH(req, { params: { id: "notif-1" } });

      expect(response.status).toBe(401);
      const data = await response.json();
      expect(data.error).toBeDefined();
    });
  });

  // -------------------------------------------------------------------------
  // GET /api/notifications/count — returns unread count
  // -------------------------------------------------------------------------

  describe("GET /api/notifications/count", () => {
    it("returns unread notification count", async () => {
      const { getServerSession } = await import("next-auth");
      (getServerSession as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        user: { id: "user-1", email: "test@example.com" },
      });

      const { queryPublicRecords } = await import("@/lib/cloudkit-s2s");
      (queryPublicRecords as ReturnType<typeof vi.fn>).mockResolvedValueOnce([
        {
          recordName: "notif-1",
          fields: { isRead: { value: 0 }, recipientID: { value: "user-1" } },
        },
        {
          recordName: "notif-2",
          fields: { isRead: { value: 0 }, recipientID: { value: "user-1" } },
        },
        {
          recordName: "notif-3",
          fields: { isRead: { value: 1 }, recipientID: { value: "user-1" } },
        },
      ]);

      // GET does NOT exist yet — this import will fail
      const { GET } = await import("@/app/api/notifications/count/route");

      const req = jsonRequest(
        "http://localhost:3000/api/notifications/count",
      );
      const response = await GET(req);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.unreadCount).toBe(2);
    });
  });
});
