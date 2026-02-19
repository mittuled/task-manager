import { describe, it, expect, vi, beforeEach } from "vitest";

// T061: Tests for registration API route handler
// Route expected at: web/src/app/api/auth/register/route.ts

// Mock the CloudKit S2S client before importing the route handler
vi.mock("@/lib/cloudkit-s2s", () => ({
  buildRequest: vi.fn(),
  signRequest: vi.fn(),
  queryPublicRecords: vi.fn(),
}));

// Mock bcrypt / password hashing
vi.mock("bcryptjs", () => ({
  hash: vi.fn().mockResolvedValue("$2a$10$hashedpasswordvalue"),
  compare: vi.fn(),
}));

function createRequest(body: Record<string, unknown>): Request {
  return new Request("http://localhost:3000/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /api/auth/register", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
  });

  it("returns 400 when email is missing", async () => {
    const { POST } = await import("@/app/api/auth/register/route");

    const request = createRequest({ password: "secureP@ss1" });
    const response = await POST(request);

    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.error).toBeDefined();
  });

  it("returns 400 when password is missing", async () => {
    const { POST } = await import("@/app/api/auth/register/route");

    const request = createRequest({ email: "user@example.com" });
    const response = await POST(request);

    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.error).toBeDefined();
  });

  it("returns 201 with JWT token on successful registration", async () => {
    const cloudkit = await import("@/lib/cloudkit-s2s");
    // No existing user found
    vi.mocked(cloudkit.queryPublicRecords).mockResolvedValueOnce([]);

    // Mock fetch for the CloudKit save call
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          records: [
            {
              recordName: "user-uuid-123",
              fields: {
                email: { value: "newuser@example.com" },
                name: { value: "New User" },
              },
            },
          ],
        }),
      }),
    );

    const { POST } = await import("@/app/api/auth/register/route");

    const request = createRequest({
      email: "newuser@example.com",
      password: "secureP@ss1",
      name: "New User",
    });
    const response = await POST(request);

    expect(response.status).toBe(201);
    const data = await response.json();
    expect(data.token).toBeDefined();
    expect(typeof data.token).toBe("string");
    expect(data.user).toBeDefined();
    expect(data.user.id).toBeDefined();
    expect(data.user.email).toBe("newuser@example.com");
  });

  it("hashes password before storing", async () => {
    const cloudkit = await import("@/lib/cloudkit-s2s");
    const bcrypt = await import("bcryptjs");

    // No existing user found
    vi.mocked(cloudkit.queryPublicRecords).mockResolvedValueOnce([]);

    // Mock fetch for the CloudKit save call — capture the request body
    const mockFetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        records: [
          {
            recordName: "user-uuid-456",
            fields: {
              email: { value: "hash-test@example.com" },
              name: { value: "" },
            },
          },
        ],
      }),
    });
    vi.stubGlobal("fetch", mockFetch);

    const { POST } = await import("@/app/api/auth/register/route");

    const request = createRequest({
      email: "hash-test@example.com",
      password: "plaintextPassword123",
    });
    await POST(request);

    // bcrypt.hash should have been called with the plaintext password
    expect(bcrypt.hash).toHaveBeenCalledWith(
      "plaintextPassword123",
      expect.any(Number),
    );

    // The raw password should NOT appear in any CloudKit save call
    if (mockFetch.mock.calls.length > 0) {
      const fetchBody = mockFetch.mock.calls[0][1]?.body;
      if (typeof fetchBody === "string") {
        expect(fetchBody).not.toContain("plaintextPassword123");
      }
    }
  });

  it("returns 409 when email already exists", async () => {
    const cloudkit = await import("@/lib/cloudkit-s2s");

    // Simulate existing user found in CloudKit
    vi.mocked(cloudkit.queryPublicRecords).mockResolvedValueOnce([
      {
        recordName: "existing-user-id",
        fields: {
          email: { value: "taken@example.com" },
        },
      },
    ]);

    const { POST } = await import("@/app/api/auth/register/route");

    const request = createRequest({
      email: "taken@example.com",
      password: "secureP@ss1",
    });
    const response = await POST(request);

    expect(response.status).toBe(409);
    const data = await response.json();
    expect(data.error).toBeDefined();
  });

  it("returns user object without password in response", async () => {
    const cloudkit = await import("@/lib/cloudkit-s2s");
    // No existing user
    vi.mocked(cloudkit.queryPublicRecords).mockResolvedValueOnce([]);

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          records: [
            {
              recordName: "user-uuid-789",
              fields: {
                email: { value: "safe@example.com" },
                name: { value: "Safe User" },
              },
            },
          ],
        }),
      }),
    );

    const { POST } = await import("@/app/api/auth/register/route");

    const request = createRequest({
      email: "safe@example.com",
      password: "secureP@ss1",
      name: "Safe User",
    });
    const response = await POST(request);

    expect(response.status).toBe(201);
    const data = await response.json();

    // User object must not contain password or passwordHash
    expect(data.user).toBeDefined();
    expect(data.user.email).toBe("safe@example.com");
    expect(data.user.name).toBe("Safe User");
    expect(data.user.password).toBeUndefined();
    expect(data.user.passwordHash).toBeUndefined();
  });
});
