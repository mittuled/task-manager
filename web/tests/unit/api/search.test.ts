import { describe, it, expect, beforeEach, vi } from "vitest";
import { NextRequest } from "next/server";

vi.mock("@/lib/cloudkit-s2s", () => ({
  queryPublicRecords: vi.fn(),
}));

vi.mock("next-auth", () => ({
  getServerSession: vi.fn(),
}));

describe("GET /api/search", () => {
  let GET: typeof import("@/app/api/search/route").GET;
  let queryPublicRecords: ReturnType<typeof vi.fn>;
  let getServerSession: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    vi.resetModules();
    vi.clearAllMocks();

    const ck = await import("@/lib/cloudkit-s2s");
    queryPublicRecords = ck.queryPublicRecords as ReturnType<typeof vi.fn>;

    const auth = await import("next-auth");
    getServerSession = auth.getServerSession as ReturnType<typeof vi.fn>;

    const route = await import("@/app/api/search/route");
    GET = route.GET;
  });

  it("returns matching results when authenticated with query", async () => {
    getServerSession.mockResolvedValue({ user: { email: "user@test.com" } });
    queryPublicRecords.mockResolvedValue([
      {
        recordName: "task-1",
        recordType: "Task",
        fields: { title: { value: "Test task" } },
      },
      {
        recordName: "proj-1",
        recordType: "Project",
        fields: { title: { value: "Test project" } },
      },
    ]);

    const req = new NextRequest(
      new URL("http://localhost:3000/api/search?q=test")
    );
    const res = await GET(req);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.results).toBeDefined();
    expect(Array.isArray(body.results)).toBe(true);
    expect(body.results.length).toBeGreaterThan(0);
    for (const result of body.results) {
      expect(result).toHaveProperty("type");
      expect(result).toHaveProperty("id");
      expect(result).toHaveProperty("title");
    }
  });

  it("returns 401 when unauthenticated", async () => {
    getServerSession.mockResolvedValue(null);

    const req = new NextRequest(
      new URL("http://localhost:3000/api/search?q=test")
    );
    const res = await GET(req);

    expect(res.status).toBe(401);
  });

  it("returns 400 when query param is missing", async () => {
    getServerSession.mockResolvedValue({ user: { email: "user@test.com" } });

    const req = new NextRequest(
      new URL("http://localhost:3000/api/search")
    );
    const res = await GET(req);
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error).toBeDefined();
  });

  it("returns results grouped by type with tasks and projects", async () => {
    getServerSession.mockResolvedValue({ user: { email: "user@test.com" } });
    queryPublicRecords.mockResolvedValue([
      {
        recordName: "task-1",
        recordType: "Task",
        fields: { title: { value: "Design review" } },
      },
      {
        recordName: "proj-1",
        recordType: "Project",
        fields: { title: { value: "Design system" } },
      },
    ]);

    const req = new NextRequest(
      new URL("http://localhost:3000/api/search?q=design")
    );
    const res = await GET(req);
    const body = await res.json();

    expect(res.status).toBe(200);
    const types = body.results.map((r: { type: string }) => r.type);
    expect(types).toContain("task");
    expect(types).toContain("project");
  });

  it("returns empty results for empty query string", async () => {
    getServerSession.mockResolvedValue({ user: { email: "user@test.com" } });

    const req = new NextRequest(
      new URL("http://localhost:3000/api/search?q=")
    );
    const res = await GET(req);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.results).toEqual([]);
  });
});
