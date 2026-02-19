import { describe, it, expect, beforeEach, vi } from "vitest";
import { NextRequest } from "next/server";

// T172: Share API route tests — POST, GET, PATCH, DELETE for project sharing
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
// Tests — /api/projects/[id]/share (collection route)
// ---------------------------------------------------------------------------

describe("Share API Routes", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
  });

  // -------------------------------------------------------------------------
  // POST /api/projects/[id]/share — creates invitation
  // -------------------------------------------------------------------------

  describe("POST /api/projects/[id]/share", () => {
    it("creates an invitation and returns 201", async () => {
      const { getServerSession } = await import("next-auth");
      (getServerSession as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        user: { id: "user-1", email: "owner@example.com" },
      });

      const { savePublicRecord } = await import("@/lib/cloudkit-s2s");
      (savePublicRecord as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        recordName: "share-1",
        fields: {
          projectID: { value: "project-1" },
          inviteeEmail: { value: "collaborator@example.com" },
          role: { value: "editor" },
          status: { value: "pending" },
          inviterID: { value: "user-1" },
        },
      });

      // POST does NOT exist yet — this import will fail
      const { POST } = await import(
        "@/app/api/projects/[id]/share/route"
      );

      const req = jsonRequest(
        "http://localhost:3000/api/projects/project-1/share",
        {
          method: "POST",
          body: JSON.stringify({
            email: "collaborator@example.com",
            role: "editor",
          }),
        },
      );
      const response = await POST(req, { params: { id: "project-1" } });
      const data = await response.json();

      expect(response.status).toBe(201);
      expect(data.invitation).toBeDefined();
      expect(data.invitation.inviteeEmail).toBe("collaborator@example.com");
      expect(data.invitation.role).toBe("editor");
    });

    it("returns 401 when unauthenticated", async () => {
      const { getServerSession } = await import("next-auth");
      (getServerSession as ReturnType<typeof vi.fn>).mockResolvedValueOnce(
        null,
      );

      // POST does NOT exist yet — this import will fail
      const { POST } = await import(
        "@/app/api/projects/[id]/share/route"
      );

      const req = jsonRequest(
        "http://localhost:3000/api/projects/project-1/share",
        {
          method: "POST",
          body: JSON.stringify({
            email: "collaborator@example.com",
            role: "editor",
          }),
        },
      );
      const response = await POST(req, { params: { id: "project-1" } });

      expect(response.status).toBe(401);
      const data = await response.json();
      expect(data.error).toBeDefined();
    });

    it("returns 400 when email is missing", async () => {
      const { getServerSession } = await import("next-auth");
      (getServerSession as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        user: { id: "user-1", email: "owner@example.com" },
      });

      // POST does NOT exist yet — this import will fail
      const { POST } = await import(
        "@/app/api/projects/[id]/share/route"
      );

      const req = jsonRequest(
        "http://localhost:3000/api/projects/project-1/share",
        {
          method: "POST",
          body: JSON.stringify({
            role: "editor",
            // email intentionally omitted
          }),
        },
      );
      const response = await POST(req, { params: { id: "project-1" } });

      expect(response.status).toBe(400);
      const data = await response.json();
      expect(data.error).toMatch(/email/i);
    });
  });

  // -------------------------------------------------------------------------
  // GET /api/projects/[id]/share — returns member list
  // -------------------------------------------------------------------------

  describe("GET /api/projects/[id]/share", () => {
    it("returns member list for project", async () => {
      const { getServerSession } = await import("next-auth");
      (getServerSession as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        user: { id: "user-1", email: "owner@example.com" },
      });

      const { queryPublicRecords } = await import("@/lib/cloudkit-s2s");
      (queryPublicRecords as ReturnType<typeof vi.fn>).mockResolvedValueOnce([
        {
          recordName: "member-1",
          fields: {
            userID: { value: "user-1" },
            email: { value: "owner@example.com" },
            role: { value: "owner" },
            projectID: { value: "project-1" },
          },
        },
        {
          recordName: "member-2",
          fields: {
            userID: { value: "user-2" },
            email: { value: "collaborator@example.com" },
            role: { value: "editor" },
            projectID: { value: "project-1" },
          },
        },
      ]);

      // GET does NOT exist yet — this import will fail
      const { GET } = await import(
        "@/app/api/projects/[id]/share/route"
      );

      const req = jsonRequest(
        "http://localhost:3000/api/projects/project-1/share",
      );
      const response = await GET(req, { params: { id: "project-1" } });
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.members).toBeDefined();
      expect(data.members).toHaveLength(2);
      expect(data.members[0].role).toBe("owner");
      expect(data.members[1].role).toBe("editor");
    });
  });

  // -------------------------------------------------------------------------
  // PATCH /api/projects/[id]/share/[memberId] — updates member role
  // -------------------------------------------------------------------------

  describe("PATCH /api/projects/[id]/share/[memberId]", () => {
    it("updates member role and returns 200", async () => {
      const { getServerSession } = await import("next-auth");
      (getServerSession as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        user: { id: "user-1", email: "owner@example.com" },
      });

      const { savePublicRecord } = await import("@/lib/cloudkit-s2s");
      (savePublicRecord as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        recordName: "member-2",
        fields: {
          userID: { value: "user-2" },
          email: { value: "collaborator@example.com" },
          role: { value: "viewer" },
          projectID: { value: "project-1" },
        },
      });

      // PATCH does NOT exist yet — this import will fail
      const { PATCH } = await import(
        "@/app/api/projects/[id]/share/[memberId]/route"
      );

      const req = jsonRequest(
        "http://localhost:3000/api/projects/project-1/share/member-2",
        {
          method: "PATCH",
          body: JSON.stringify({ role: "viewer" }),
        },
      );
      const response = await PATCH(req, {
        params: { id: "project-1", memberId: "member-2" },
      });
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.member).toBeDefined();
      expect(data.member.role).toBe("viewer");
    });
  });

  // -------------------------------------------------------------------------
  // DELETE /api/projects/[id]/share/[memberId] — removes member
  // -------------------------------------------------------------------------

  describe("DELETE /api/projects/[id]/share/[memberId]", () => {
    it("removes member and returns 200", async () => {
      const { getServerSession } = await import("next-auth");
      (getServerSession as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        user: { id: "user-1", email: "owner@example.com" },
      });

      const { deletePublicRecord } = await import("@/lib/cloudkit-s2s");
      (deletePublicRecord as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        success: true,
      });

      // DELETE does NOT exist yet — this import will fail
      const { DELETE } = await import(
        "@/app/api/projects/[id]/share/[memberId]/route"
      );

      const req = jsonRequest(
        "http://localhost:3000/api/projects/project-1/share/member-2",
        {
          method: "DELETE",
        },
      );
      const response = await DELETE(req, {
        params: { id: "project-1", memberId: "member-2" },
      });
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
    });

    it("cannot remove owner and returns 403", async () => {
      const { getServerSession } = await import("next-auth");
      (getServerSession as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        user: { id: "user-2", email: "editor@example.com" },
      });

      const { queryPublicRecords } = await import("@/lib/cloudkit-s2s");
      (queryPublicRecords as ReturnType<typeof vi.fn>).mockResolvedValueOnce([
        {
          recordName: "member-1",
          fields: {
            userID: { value: "user-1" },
            email: { value: "owner@example.com" },
            role: { value: "owner" },
            projectID: { value: "project-1" },
          },
        },
      ]);

      // DELETE does NOT exist yet — this import will fail
      const { DELETE } = await import(
        "@/app/api/projects/[id]/share/[memberId]/route"
      );

      const req = jsonRequest(
        "http://localhost:3000/api/projects/project-1/share/member-1",
        {
          method: "DELETE",
        },
      );
      const response = await DELETE(req, {
        params: { id: "project-1", memberId: "member-1" },
      });

      expect(response.status).toBe(403);
      const data = await response.json();
      expect(data.error).toMatch(/owner/i);
    });
  });
});
