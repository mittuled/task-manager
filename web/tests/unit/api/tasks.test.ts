import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import type { Task } from "@/types/models";

// T074: Tasks API route tests — GET, POST, PATCH, DELETE
// RED phase: imports reference route handlers that do NOT exist yet.

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

vi.mock("@/lib/cloudkit-s2s", () => ({
  queryPublicRecords: vi.fn(),
  buildRequest: vi.fn(),
  signRequest: vi.fn(),
}));

vi.mock("next-auth", () => ({
  getServerSession: vi.fn(),
}));

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeTask(overrides: Partial<Task> = {}): Task {
  return {
    id: overrides.id ?? "task-1",
    title: overrides.title ?? "Test Task",
    itemType: 0,
    isCompleted: false,
    priority: 3,
    hasTime: false,
    isPinned: false,
    sortOrder: 0,
    createdAt: new Date().toISOString(),
    modifiedAt: new Date().toISOString(),
    projectId: "proj-1",
    ...overrides,
  };
}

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
// Tests
// ---------------------------------------------------------------------------

describe("Tasks API Routes", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
  });

  // -----------------------------------------------------------------------
  // GET /api/tasks
  // -----------------------------------------------------------------------

  describe("GET /api/tasks", () => {
    it("should return tasks for an authenticated user", async () => {
      const { getServerSession } = await import("next-auth");
      (getServerSession as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        user: { id: "user-1", email: "test@example.com" },
      });

      const { queryPublicRecords } = await import("@/lib/cloudkit-s2s");
      (queryPublicRecords as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        records: [
          {
            recordName: "task-1",
            fields: {
              title: { value: "My Task" },
              isCompleted: { value: 0 },
              priority: { value: 3 },
              projectId: { value: "proj-1" },
            },
          },
        ],
      });

      // GET does NOT exist yet — this import will fail
      const { GET } = await import("@/app/api/tasks/route");

      const req = jsonRequest("http://localhost:3000/api/tasks");
      const response = await GET(req);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.tasks).toBeDefined();
      expect(data.tasks).toHaveLength(1);
      expect(data.tasks[0].title).toBe("My Task");
    });

    it("should return 401 for unauthenticated request", async () => {
      const { getServerSession } = await import("next-auth");
      (getServerSession as ReturnType<typeof vi.fn>).mockResolvedValueOnce(null);

      // GET does NOT exist yet — this import will fail
      const { GET } = await import("@/app/api/tasks/route");

      const req = jsonRequest("http://localhost:3000/api/tasks");
      const response = await GET(req);

      expect(response.status).toBe(401);
      const data = await response.json();
      expect(data.error).toBeDefined();
    });
  });

  // -----------------------------------------------------------------------
  // POST /api/tasks
  // -----------------------------------------------------------------------

  describe("POST /api/tasks", () => {
    it("should create a task with required fields", async () => {
      const { getServerSession } = await import("next-auth");
      (getServerSession as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        user: { id: "user-1", email: "test@example.com" },
      });

      const { buildRequest, signRequest } = await import("@/lib/cloudkit-s2s");
      (buildRequest as ReturnType<typeof vi.fn>).mockReturnValue({
        url: "https://api.apple-cloudkit.com/...",
        body: {},
      });
      (signRequest as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          records: [
            {
              recordName: "new-task-1",
              fields: {
                title: { value: "Created Task" },
                projectId: { value: "proj-1" },
              },
            },
          ],
        }),
      });

      // POST does NOT exist yet — this import will fail
      const { POST } = await import("@/app/api/tasks/route");

      const req = jsonRequest("http://localhost:3000/api/tasks", {
        method: "POST",
        body: JSON.stringify({
          title: "Created Task",
          projectId: "proj-1",
        }),
      });
      const response = await POST(req);
      const data = await response.json();

      expect(response.status).toBe(201);
      expect(data.task).toBeDefined();
      expect(data.task.title).toBe("Created Task");
    });

    it("should return 400 when title is missing", async () => {
      const { getServerSession } = await import("next-auth");
      (getServerSession as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        user: { id: "user-1", email: "test@example.com" },
      });

      // POST does NOT exist yet — this import will fail
      const { POST } = await import("@/app/api/tasks/route");

      const req = jsonRequest("http://localhost:3000/api/tasks", {
        method: "POST",
        body: JSON.stringify({
          projectId: "proj-1",
          // title intentionally omitted
        }),
      });
      const response = await POST(req);

      expect(response.status).toBe(400);
      const data = await response.json();
      expect(data.error).toMatch(/title/i);
    });

    it("should return 400 when projectId is missing", async () => {
      const { getServerSession } = await import("next-auth");
      (getServerSession as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        user: { id: "user-1", email: "test@example.com" },
      });

      // POST does NOT exist yet — this import will fail
      const { POST } = await import("@/app/api/tasks/route");

      const req = jsonRequest("http://localhost:3000/api/tasks", {
        method: "POST",
        body: JSON.stringify({
          title: "A task without project",
          // projectId intentionally omitted
        }),
      });
      const response = await POST(req);

      expect(response.status).toBe(400);
      const data = await response.json();
      expect(data.error).toMatch(/projectId/i);
    });
  });

  // -----------------------------------------------------------------------
  // PATCH /api/tasks/[id]
  // -----------------------------------------------------------------------

  describe("PATCH /api/tasks/[id]", () => {
    it("should update task fields", async () => {
      const { getServerSession } = await import("next-auth");
      (getServerSession as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        user: { id: "user-1", email: "test@example.com" },
      });

      const { buildRequest, signRequest } = await import("@/lib/cloudkit-s2s");
      (buildRequest as ReturnType<typeof vi.fn>).mockReturnValue({
        url: "https://api.apple-cloudkit.com/...",
        body: {},
      });
      (signRequest as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          records: [
            {
              recordName: "task-1",
              fields: {
                title: { value: "Updated Title" },
                priority: { value: 1 },
              },
            },
          ],
        }),
      });

      // PATCH does NOT exist yet — this import will fail
      const { PATCH } = await import("@/app/api/tasks/[id]/route");

      const req = jsonRequest("http://localhost:3000/api/tasks/task-1", {
        method: "PATCH",
        body: JSON.stringify({
          title: "Updated Title",
          priority: 1,
        }),
      });
      const response = await PATCH(req, { params: { id: "task-1" } });
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.task.title).toBe("Updated Title");
    });

    it("should return 404 for non-existent task", async () => {
      const { getServerSession } = await import("next-auth");
      (getServerSession as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        user: { id: "user-1", email: "test@example.com" },
      });

      const { queryPublicRecords } = await import("@/lib/cloudkit-s2s");
      (queryPublicRecords as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        records: [],
      });

      // PATCH does NOT exist yet — this import will fail
      const { PATCH } = await import("@/app/api/tasks/[id]/route");

      const req = jsonRequest("http://localhost:3000/api/tasks/nonexistent", {
        method: "PATCH",
        body: JSON.stringify({ title: "Nope" }),
      });
      const response = await PATCH(req, { params: { id: "nonexistent" } });

      expect(response.status).toBe(404);
      const data = await response.json();
      expect(data.error).toBeDefined();
    });
  });

  // -----------------------------------------------------------------------
  // DELETE /api/tasks/[id]
  // -----------------------------------------------------------------------

  describe("DELETE /api/tasks/[id]", () => {
    it("should delete a task and return 200", async () => {
      const { getServerSession } = await import("next-auth");
      (getServerSession as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        user: { id: "user-1", email: "test@example.com" },
      });

      const { buildRequest, signRequest } = await import("@/lib/cloudkit-s2s");
      (buildRequest as ReturnType<typeof vi.fn>).mockReturnValue({
        url: "https://api.apple-cloudkit.com/...",
        body: {},
      });
      (signRequest as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ records: [] }),
      });

      // DELETE does NOT exist yet — this import will fail
      const { DELETE } = await import("@/app/api/tasks/[id]/route");

      const req = jsonRequest("http://localhost:3000/api/tasks/task-1", {
        method: "DELETE",
      });
      const response = await DELETE(req, { params: { id: "task-1" } });

      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.success).toBe(true);
    });
  });
});
