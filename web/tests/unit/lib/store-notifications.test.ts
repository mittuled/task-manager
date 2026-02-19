import { describe, it, expect, vi, beforeEach } from "vitest";
import { act } from "@testing-library/react";

// T174: Notification store tests — CRUD, async fetch, mark-read, counts
// RED phase: tests reference methods that do NOT exist on useNotificationStore yet.

// Mock global fetch for async operations
const mockFetch = vi.fn();
global.fetch = mockFetch;

// ---------------------------------------------------------------------------
// Helper: create a minimal valid Notification object
// ---------------------------------------------------------------------------

interface Notification {
  id: string;
  notificationType: string;
  isRead: boolean;
  actorID?: string;
  actorName?: string;
  targetType: "task" | "project" | "comment";
  targetID: string;
  message: string;
  createdAt: string;
}

function makeNotification(overrides: Partial<Notification> = {}): Notification {
  return {
    id: overrides.id ?? "notif-1",
    notificationType: overrides.notificationType ?? "task_assigned",
    isRead: overrides.isRead ?? false,
    actorID: overrides.actorID ?? "user-2",
    actorName: overrides.actorName ?? "Jane Doe",
    targetType: overrides.targetType ?? "task",
    targetID: overrides.targetID ?? "task-1",
    message: overrides.message ?? "Jane assigned you a task",
    createdAt: overrides.createdAt ?? new Date().toISOString(),
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("Notification Store", () => {
  beforeEach(() => {
    vi.resetModules();
    mockFetch.mockReset();
  });

  // -------------------------------------------------------------------------
  // addNotification
  // -------------------------------------------------------------------------

  describe("addNotification", () => {
    it("adds a notification to the list", async () => {
      // useNotificationStore does NOT exist yet — this import will fail
      const { useNotificationStore } = await import("@/lib/store");

      const notif = makeNotification({ id: "notif-new" });

      act(() => {
        useNotificationStore.getState().addNotification(notif);
      });

      const notifications = useNotificationStore.getState().notifications;
      expect(notifications).toHaveLength(1);
      expect(notifications[0].id).toBe("notif-new");
      expect(notifications[0].notificationType).toBe("task_assigned");
    });
  });

  // -------------------------------------------------------------------------
  // markRead
  // -------------------------------------------------------------------------

  describe("markRead", () => {
    it("sets isRead to true for the given notification", async () => {
      const { useNotificationStore } = await import("@/lib/store");

      // Seed an unread notification
      act(() => {
        useNotificationStore.setState({
          notifications: [
            makeNotification({ id: "notif-1", isRead: false }),
          ],
        });
      });

      // markRead does NOT exist yet — this will fail
      act(() => {
        useNotificationStore.getState().markRead("notif-1");
      });

      const notif = useNotificationStore
        .getState()
        .notifications.find((n: Notification) => n.id === "notif-1");
      expect(notif?.isRead).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // getUnreadCount
  // -------------------------------------------------------------------------

  describe("getUnreadCount", () => {
    it("returns count of unread notifications", async () => {
      const { useNotificationStore } = await import("@/lib/store");

      act(() => {
        useNotificationStore.setState({
          notifications: [
            makeNotification({ id: "notif-1", isRead: false }),
            makeNotification({ id: "notif-2", isRead: true }),
            makeNotification({ id: "notif-3", isRead: false }),
          ],
        });
      });

      // getUnreadCount does NOT exist yet — this will fail
      const count = useNotificationStore.getState().getUnreadCount();
      expect(count).toBe(2);
    });
  });

  // -------------------------------------------------------------------------
  // fetchNotifications
  // -------------------------------------------------------------------------

  describe("fetchNotifications", () => {
    it("calls API and sets notification list", async () => {
      const remoteNotifications = [
        makeNotification({ id: "remote-1", message: "You were mentioned" }),
        makeNotification({ id: "remote-2", message: "Task completed" }),
      ];

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ notifications: remoteNotifications }),
      });

      const { useNotificationStore } = await import("@/lib/store");

      // fetchNotifications does NOT exist yet — this will fail
      await act(async () => {
        await useNotificationStore.getState().fetchNotifications();
      });

      const notifications = useNotificationStore.getState().notifications;
      expect(notifications).toHaveLength(2);
      expect(notifications[0].id).toBe("remote-1");
      expect(notifications[1].message).toBe("Task completed");
      expect(mockFetch).toHaveBeenCalledWith(
        "/api/notifications",
        expect.any(Object),
      );
    });
  });

  // -------------------------------------------------------------------------
  // markReadAsync
  // -------------------------------------------------------------------------

  describe("markReadAsync", () => {
    it("calls PATCH API to mark notification as read", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          notification: makeNotification({ id: "notif-1", isRead: true }),
        }),
      });

      const { useNotificationStore } = await import("@/lib/store");

      // Seed an unread notification
      act(() => {
        useNotificationStore.setState({
          notifications: [
            makeNotification({ id: "notif-1", isRead: false }),
          ],
        });
      });

      // markReadAsync does NOT exist yet — this will fail
      await act(async () => {
        await useNotificationStore.getState().markReadAsync("notif-1");
      });

      expect(mockFetch).toHaveBeenCalledWith(
        "/api/notifications/notif-1",
        expect.objectContaining({ method: "PATCH" }),
      );

      const notif = useNotificationStore
        .getState()
        .notifications.find((n: Notification) => n.id === "notif-1");
      expect(notif?.isRead).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // getUnreadNotifications
  // -------------------------------------------------------------------------

  describe("getUnreadNotifications", () => {
    it("returns only unread notifications", async () => {
      const { useNotificationStore } = await import("@/lib/store");

      act(() => {
        useNotificationStore.setState({
          notifications: [
            makeNotification({ id: "notif-1", isRead: false }),
            makeNotification({ id: "notif-2", isRead: true }),
            makeNotification({ id: "notif-3", isRead: false }),
          ],
        });
      });

      // getUnreadNotifications does NOT exist yet — this will fail
      const unread = useNotificationStore
        .getState()
        .getUnreadNotifications();
      expect(unread).toHaveLength(2);
      expect(unread.every((n: Notification) => n.isRead === false)).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // clearAll
  // -------------------------------------------------------------------------

  describe("clearAll", () => {
    it("removes all notifications", async () => {
      const { useNotificationStore } = await import("@/lib/store");

      act(() => {
        useNotificationStore.setState({
          notifications: [
            makeNotification({ id: "notif-1" }),
            makeNotification({ id: "notif-2" }),
            makeNotification({ id: "notif-3" }),
          ],
        });
      });

      // clearAll does NOT exist yet — this will fail
      act(() => {
        useNotificationStore.getState().clearAll();
      });

      const notifications = useNotificationStore.getState().notifications;
      expect(notifications).toHaveLength(0);
    });
  });
});
