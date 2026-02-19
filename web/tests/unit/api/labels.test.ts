import { describe, it, expect, beforeEach, vi } from "vitest";
import { NextRequest } from "next/server";

// T139: Labels API route tests — GET, POST, PATCH, DELETE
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
// Tests — /api/labels (collection route)
// ---------------------------------------------------------------------------

describe("Labels API Routes", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
  });

  // -------------------------------------------------------------------------
  // GET /api/labels
  // -------------------------------------------------------------------------

  describe("GET /api/labels", () => {
    it("returns all labels when authenticated", async () => {
      const { getServerSession } = await import("next-auth");
      (getServerSession as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        user: { id: "user-1", email: "test@example.com" },
      });

      const { queryPublicRecords } = await import("@/lib/cloudkit-s2s");
      (queryPublicRecords as ReturnType<typeof vi.fn>).mockResolvedValueOnce([
        {
          recordName: "label-1",
          fields: {
            name: { value: "Bug" },
            colorHex: { value: "#FF0000" },
            isPublic: { value: 1 },
            sortOrder: { value: 0 },
            ownerID: { value: "user-1" },
          },
        },
        {
          recordName: "label-2",
          fields: {
            name: { value: "Feature" },
            colorHex: { value: "#00FF00" },
            isPublic: { value: 0 },
            sortOrder: { value: 1 },
            ownerID: { value: "user-1" },
          },
        },
      ]);

      // GET does NOT exist yet — this import will fail
      const { GET } = await import("@/app/api/labels/route");

      const req = jsonRequest("http://localhost:3000/api/labels");
      const response = await GET(req);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.labels).toBeDefined();
      expect(data.labels).toHaveLength(2);
      expect(data.labels[0].name).toBe("Bug");
      expect(data.labels[1].name).toBe("Feature");
    });

    it("returns 401 when unauthenticated", async () => {
      const { getServerSession } = await import("next-auth");
      (getServerSession as ReturnType<typeof vi.fn>).mockResolvedValueOnce(
        null,
      );

      // GET does NOT exist yet — this import will fail
      const { GET } = await import("@/app/api/labels/route");

      const req = jsonRequest("http://localhost:3000/api/labels");
      const response = await GET(req);

      expect(response.status).toBe(401);
      const data = await response.json();
      expect(data.error).toBeDefined();
    });
  });

  // -------------------------------------------------------------------------
  // POST /api/labels
  // -------------------------------------------------------------------------

  describe("POST /api/labels", () => {
    it("creates a label and returns 201", async () => {
      const { getServerSession } = await import("next-auth");
      (getServerSession as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        user: { id: "user-1", email: "test@example.com" },
      });

      const { savePublicRecord } = await import("@/lib/cloudkit-s2s");
      (savePublicRecord as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        recordName: "label-new",
        fields: {
          name: { value: "Urgent" },
          colorHex: { value: "#FF5500" },
          isPublic: { value: 0 },
          sortOrder: { value: 0 },
          ownerID: { value: "user-1" },
        },
      });

      // POST does NOT exist yet — this import will fail
      const { POST } = await import("@/app/api/labels/route");

      const req = jsonRequest("http://localhost:3000/api/labels", {
        method: "POST",
        body: JSON.stringify({
          name: "Urgent",
          colorHex: "#FF5500",
        }),
      });
      const response = await POST(req);
      const data = await response.json();

      expect(response.status).toBe(201);
      expect(data.label).toBeDefined();
      expect(data.label.name).toBe("Urgent");
      expect(data.label.colorHex).toBe("#FF5500");
    });

    it("returns 400 when name is missing", async () => {
      const { getServerSession } = await import("next-auth");
      (getServerSession as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        user: { id: "user-1", email: "test@example.com" },
      });

      // POST does NOT exist yet — this import will fail
      const { POST } = await import("@/app/api/labels/route");

      const req = jsonRequest("http://localhost:3000/api/labels", {
        method: "POST",
        body: JSON.stringify({
          colorHex: "#FF5500",
          // name intentionally omitted
        }),
      });
      const response = await POST(req);

      expect(response.status).toBe(400);
      const data = await response.json();
      expect(data.error).toMatch(/name/i);
    });
  });

  // -------------------------------------------------------------------------
  // PATCH /api/labels/[id]
  // -------------------------------------------------------------------------

  describe("PATCH /api/labels/[id]", () => {
    it("updates label and returns 200", async () => {
      const { getServerSession } = await import("next-auth");
      (getServerSession as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        user: { id: "user-1", email: "test@example.com" },
      });

      const { savePublicRecord } = await import("@/lib/cloudkit-s2s");
      (savePublicRecord as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        recordName: "label-1",
        fields: {
          name: { value: "Critical Bug" },
          colorHex: { value: "#CC0000" },
          isPublic: { value: 1 },
          sortOrder: { value: 0 },
          ownerID: { value: "user-1" },
        },
      });

      // PATCH does NOT exist yet — this import will fail
      const { PATCH } = await import("@/app/api/labels/[id]/route");

      const req = jsonRequest("http://localhost:3000/api/labels/label-1", {
        method: "PATCH",
        body: JSON.stringify({
          name: "Critical Bug",
          colorHex: "#CC0000",
        }),
      });
      const response = await PATCH(req, { params: { id: "label-1" } });
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.label).toBeDefined();
      expect(data.label.name).toBe("Critical Bug");
      expect(data.label.colorHex).toBe("#CC0000");
    });
  });

  // -------------------------------------------------------------------------
  // DELETE /api/labels/[id]
  // -------------------------------------------------------------------------

  describe("DELETE /api/labels/[id]", () => {
    it("deletes label and returns 200", async () => {
      const { getServerSession } = await import("next-auth");
      (getServerSession as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        user: { id: "user-1", email: "test@example.com" },
      });

      const { deletePublicRecord } = await import("@/lib/cloudkit-s2s");
      (deletePublicRecord as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        success: true,
      });

      // DELETE does NOT exist yet — this import will fail
      const { DELETE } = await import("@/app/api/labels/[id]/route");

      const req = jsonRequest("http://localhost:3000/api/labels/label-1", {
        method: "DELETE",
      });
      const response = await DELETE(req, { params: { id: "label-1" } });
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
    });
  });
});
