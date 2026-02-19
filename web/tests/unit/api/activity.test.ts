import { describe, it, expect, beforeEach, vi } from "vitest";
import { NextRequest } from "next/server";

// T235: Activity API route tests — GET /api/projects/[id]/activity
// RED phase: imports reference route handlers that do NOT exist yet.

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

vi.mock("@/lib/cloudkit-s2s", () => ({
  queryPublicRecords: vi.fn(),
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
// Tests — /api/projects/[id]/activity
// ---------------------------------------------------------------------------

describe("Activity API Routes", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
  });

  // -------------------------------------------------------------------------
  // GET /api/projects/[id]/activity — returns activity feed (200)
  // -------------------------------------------------------------------------

  describe("GET /api/projects/[id]/activity", () => {
    it("returns activity feed for authenticated user", async () => {
      const { getServerSession } = await import("next-auth");
      (getServerSession as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        user: { id: "user-1", email: "test@example.com" },
      });

      const { queryPublicRecords } = await import("@/lib/cloudkit-s2s");
      (queryPublicRecords as ReturnType<typeof vi.fn>).mockResolvedValueOnce([
        {
          recordName: "act-1",
          fields: {
            actionType: { value: "created" },
            actorID: { value: "user-1" },
            actorName: { value: "Alice" },
            targetType: { value: "task" },
            targetID: { value: "task-1" },
            targetTitle: { value: "Buy groceries" },
            details: { value: "" },
            createdAt: { value: "2026-02-19T10:00:00Z" },
            projectId: { value: "proj-1" },
          },
        },
        {
          recordName: "act-2",
          fields: {
            actionType: { value: "completed" },
            actorID: { value: "user-2" },
            actorName: { value: "Bob" },
            targetType: { value: "task" },
            targetID: { value: "task-2" },
            targetTitle: { value: "Clean house" },
            details: { value: "" },
            createdAt: { value: "2026-02-19T11:00:00Z" },
            projectId: { value: "proj-1" },
          },
        },
      ]);

      const { GET } = await import(
        "@/app/api/projects/[id]/activity/route"
      );

      const req = jsonRequest(
        "http://localhost:3000/api/projects/proj-1/activity",
      );
      const response = await GET(req, { params: { id: "proj-1" } });
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.activities).toBeDefined();
      expect(data.activities).toHaveLength(2);
      expect(data.activities[0].actionType).toBe("created");
      expect(data.activities[1].actionType).toBe("completed");
    });

    // -----------------------------------------------------------------------
    // returns 401 unauthenticated
    // -----------------------------------------------------------------------

    it("returns 401 when unauthenticated", async () => {
      const { getServerSession } = await import("next-auth");
      (getServerSession as ReturnType<typeof vi.fn>).mockResolvedValueOnce(
        null,
      );

      const { GET } = await import(
        "@/app/api/projects/[id]/activity/route"
      );

      const req = jsonRequest(
        "http://localhost:3000/api/projects/proj-1/activity",
      );
      const response = await GET(req, { params: { id: "proj-1" } });

      expect(response.status).toBe(401);
      const data = await response.json();
      expect(data.error).toBeDefined();
    });

    // -----------------------------------------------------------------------
    // respects pagination limit
    // -----------------------------------------------------------------------

    it("respects pagination limit query param", async () => {
      const { getServerSession } = await import("next-auth");
      (getServerSession as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        user: { id: "user-1", email: "test@example.com" },
      });

      const { queryPublicRecords } = await import("@/lib/cloudkit-s2s");
      // Return 3 records, but limit=2 should only return 2
      (queryPublicRecords as ReturnType<typeof vi.fn>).mockResolvedValueOnce([
        {
          recordName: "act-1",
          fields: {
            actionType: { value: "created" },
            actorID: { value: "user-1" },
            actorName: { value: "Alice" },
            targetType: { value: "task" },
            targetID: { value: "task-1" },
            targetTitle: { value: "Task 1" },
            details: { value: "" },
            createdAt: { value: "2026-02-19T10:00:00Z" },
            projectId: { value: "proj-1" },
          },
        },
        {
          recordName: "act-2",
          fields: {
            actionType: { value: "completed" },
            actorID: { value: "user-2" },
            actorName: { value: "Bob" },
            targetType: { value: "task" },
            targetID: { value: "task-2" },
            targetTitle: { value: "Task 2" },
            details: { value: "" },
            createdAt: { value: "2026-02-19T11:00:00Z" },
            projectId: { value: "proj-1" },
          },
        },
        {
          recordName: "act-3",
          fields: {
            actionType: { value: "moved" },
            actorID: { value: "user-1" },
            actorName: { value: "Alice" },
            targetType: { value: "task" },
            targetID: { value: "task-3" },
            targetTitle: { value: "Task 3" },
            details: { value: "" },
            createdAt: { value: "2026-02-19T12:00:00Z" },
            projectId: { value: "proj-1" },
          },
        },
      ]);

      const { GET } = await import(
        "@/app/api/projects/[id]/activity/route"
      );

      const req = jsonRequest(
        "http://localhost:3000/api/projects/proj-1/activity?limit=2",
      );
      const response = await GET(req, { params: { id: "proj-1" } });
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.activities).toHaveLength(2);
    });

    // -----------------------------------------------------------------------
    // filters by action type
    // -----------------------------------------------------------------------

    it("filters by action type query param", async () => {
      const { getServerSession } = await import("next-auth");
      (getServerSession as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        user: { id: "user-1", email: "test@example.com" },
      });

      const { queryPublicRecords } = await import("@/lib/cloudkit-s2s");
      (queryPublicRecords as ReturnType<typeof vi.fn>).mockResolvedValueOnce([
        {
          recordName: "act-1",
          fields: {
            actionType: { value: "completed" },
            actorID: { value: "user-1" },
            actorName: { value: "Alice" },
            targetType: { value: "task" },
            targetID: { value: "task-1" },
            targetTitle: { value: "Task 1" },
            details: { value: "" },
            createdAt: { value: "2026-02-19T10:00:00Z" },
            projectId: { value: "proj-1" },
          },
        },
        {
          recordName: "act-2",
          fields: {
            actionType: { value: "created" },
            actorID: { value: "user-2" },
            actorName: { value: "Bob" },
            targetType: { value: "task" },
            targetID: { value: "task-2" },
            targetTitle: { value: "Task 2" },
            details: { value: "" },
            createdAt: { value: "2026-02-19T11:00:00Z" },
            projectId: { value: "proj-1" },
          },
        },
      ]);

      const { GET } = await import(
        "@/app/api/projects/[id]/activity/route"
      );

      const req = jsonRequest(
        "http://localhost:3000/api/projects/proj-1/activity?action=completed",
      );
      const response = await GET(req, { params: { id: "proj-1" } });
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.activities).toHaveLength(1);
      expect(data.activities[0].actionType).toBe("completed");
    });

    // -----------------------------------------------------------------------
    // returns empty array for no activity
    // -----------------------------------------------------------------------

    it("returns empty array for no activity", async () => {
      const { getServerSession } = await import("next-auth");
      (getServerSession as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        user: { id: "user-1", email: "test@example.com" },
      });

      const { queryPublicRecords } = await import("@/lib/cloudkit-s2s");
      (queryPublicRecords as ReturnType<typeof vi.fn>).mockResolvedValueOnce(
        [],
      );

      const { GET } = await import(
        "@/app/api/projects/[id]/activity/route"
      );

      const req = jsonRequest(
        "http://localhost:3000/api/projects/proj-1/activity",
      );
      const response = await GET(req, { params: { id: "proj-1" } });
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.activities).toBeDefined();
      expect(data.activities).toHaveLength(0);
    });
  });
});
