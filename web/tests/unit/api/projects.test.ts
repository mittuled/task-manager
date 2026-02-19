import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import type { Project } from "@/types/models";

// T093: Projects API route tests — GET, POST, PATCH, DELETE + project tasks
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

function makeProject(overrides: Partial<Project> = {}): Project {
  return {
    id: overrides.id ?? "proj-1",
    name: overrides.name ?? "Test Project",
    colorHex: "#FF0000",
    icon: "📁",
    iconType: 1,
    viewMode: 0,
    isArchived: false,
    isInbox: false,
    isShared: false,
    sortOrder: 0,
    createdAt: new Date().toISOString(),
    modifiedAt: new Date().toISOString(),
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

describe("Projects API Routes", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
  });

  // -----------------------------------------------------------------------
  // GET /api/projects
  // -----------------------------------------------------------------------

  describe("GET /api/projects", () => {
    it("should return projects for an authenticated user", async () => {
      const { getServerSession } = await import("next-auth");
      (getServerSession as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        user: { id: "user-1", email: "test@example.com" },
      });

      const { queryPublicRecords } = await import("@/lib/cloudkit-s2s");
      (queryPublicRecords as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        records: [
          {
            recordName: "proj-1",
            fields: {
              name: { value: "My Project" },
              colorHex: { value: "#FF0000" },
              icon: { value: "📁" },
              iconType: { value: 1 },
              viewMode: { value: 0 },
              isArchived: { value: 0 },
              isInbox: { value: 0 },
              isShared: { value: 0 },
              sortOrder: { value: 0 },
            },
          },
        ],
      });

      // GET does NOT exist yet — this import will fail
      const { GET } = await import("@/app/api/projects/route");

      const req = jsonRequest("http://localhost:3000/api/projects");
      const response = await GET(req);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.projects).toBeDefined();
      expect(data.projects).toHaveLength(1);
      expect(data.projects[0].name).toBe("My Project");
    });

    it("should return 401 for unauthenticated request", async () => {
      const { getServerSession } = await import("next-auth");
      (getServerSession as ReturnType<typeof vi.fn>).mockResolvedValueOnce(null);

      // GET does NOT exist yet — this import will fail
      const { GET } = await import("@/app/api/projects/route");

      const req = jsonRequest("http://localhost:3000/api/projects");
      const response = await GET(req);

      expect(response.status).toBe(401);
      const data = await response.json();
      expect(data.error).toBeDefined();
    });
  });

  // -----------------------------------------------------------------------
  // POST /api/projects
  // -----------------------------------------------------------------------

  describe("POST /api/projects", () => {
    it("should create a project with name and colorHex", async () => {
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
              recordName: "new-proj-1",
              fields: {
                name: { value: "New Project" },
                colorHex: { value: "#00FF00" },
                icon: { value: "📁" },
                iconType: { value: 1 },
                viewMode: { value: 0 },
                isArchived: { value: 0 },
                isInbox: { value: 0 },
                isShared: { value: 0 },
                sortOrder: { value: 0 },
              },
            },
          ],
        }),
      });

      // POST does NOT exist yet — this import will fail
      const { POST } = await import("@/app/api/projects/route");

      const req = jsonRequest("http://localhost:3000/api/projects", {
        method: "POST",
        body: JSON.stringify({
          name: "New Project",
          colorHex: "#00FF00",
        }),
      });
      const response = await POST(req);
      const data = await response.json();

      expect(response.status).toBe(201);
      expect(data.project).toBeDefined();
      expect(data.project.name).toBe("New Project");
      expect(data.project.colorHex).toBe("#00FF00");
    });

    it("should return 400 when name is missing", async () => {
      const { getServerSession } = await import("next-auth");
      (getServerSession as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        user: { id: "user-1", email: "test@example.com" },
      });

      // POST does NOT exist yet — this import will fail
      const { POST } = await import("@/app/api/projects/route");

      const req = jsonRequest("http://localhost:3000/api/projects", {
        method: "POST",
        body: JSON.stringify({
          colorHex: "#00FF00",
          // name intentionally omitted
        }),
      });
      const response = await POST(req);

      expect(response.status).toBe(400);
      const data = await response.json();
      expect(data.error).toMatch(/name/i);
    });
  });

  // -----------------------------------------------------------------------
  // PATCH /api/projects/[id]
  // -----------------------------------------------------------------------

  describe("PATCH /api/projects/[id]", () => {
    it("should update project fields", async () => {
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
              recordName: "proj-1",
              fields: {
                name: { value: "Updated Project" },
                colorHex: { value: "#0000FF" },
                icon: { value: "🚀" },
                iconType: { value: 1 },
                viewMode: { value: 1 },
                isArchived: { value: 0 },
                isInbox: { value: 0 },
                isShared: { value: 0 },
                sortOrder: { value: 0 },
              },
            },
          ],
        }),
      });

      // PATCH does NOT exist yet — this import will fail
      const { PATCH } = await import("@/app/api/projects/[id]/route");

      const req = jsonRequest("http://localhost:3000/api/projects/proj-1", {
        method: "PATCH",
        body: JSON.stringify({
          name: "Updated Project",
          colorHex: "#0000FF",
          viewMode: 1,
        }),
      });
      const response = await PATCH(req, { params: { id: "proj-1" } });
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.project.name).toBe("Updated Project");
      expect(data.project.colorHex).toBe("#0000FF");
    });
  });

  // -----------------------------------------------------------------------
  // DELETE /api/projects/[id]
  // -----------------------------------------------------------------------

  describe("DELETE /api/projects/[id]", () => {
    it("should delete a project and return 200", async () => {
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
      const { DELETE } = await import("@/app/api/projects/[id]/route");

      const req = jsonRequest("http://localhost:3000/api/projects/proj-1", {
        method: "DELETE",
      });
      const response = await DELETE(req, { params: { id: "proj-1" } });

      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.success).toBe(true);
    });
  });

  // -----------------------------------------------------------------------
  // GET /api/projects/[id]/tasks
  // -----------------------------------------------------------------------

  describe("GET /api/projects/[id]/tasks", () => {
    it("should return tasks for a specific project", async () => {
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
              title: { value: "Task in Project" },
              isCompleted: { value: 0 },
              priority: { value: 3 },
              projectId: { value: "proj-1" },
            },
          },
          {
            recordName: "task-2",
            fields: {
              title: { value: "Another Task" },
              isCompleted: { value: 1 },
              priority: { value: 1 },
              projectId: { value: "proj-1" },
            },
          },
        ],
      });

      // GET does NOT exist yet — this import will fail
      const { GET } = await import("@/app/api/projects/[id]/tasks/route");

      const req = jsonRequest("http://localhost:3000/api/projects/proj-1/tasks");
      const response = await GET(req, { params: { id: "proj-1" } });
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.tasks).toBeDefined();
      expect(data.tasks).toHaveLength(2);
      expect(data.tasks[0].projectId).toBe("proj-1");
      expect(data.tasks[1].projectId).toBe("proj-1");
    });
  });
});
