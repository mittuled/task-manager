import { describe, it, expect, vi, beforeEach } from "vitest";

// T050: Tests for auth API routes — Apple provider, Credentials provider, JWT issuance

describe("Auth API Routes", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  describe("NextAuth Configuration", () => {
    it("should expose NextAuth route handlers", async () => {
      const { GET, POST } = await import("@/app/api/auth/[...nextauth]/route");
      expect(GET).toBeDefined();
      expect(POST).toBeDefined();
    });
  });

  describe("Apple Provider", () => {
    it("should include Apple provider in config", async () => {
      const { authConfig } = await import("@/lib/auth");
      const appleProvider = authConfig.providers.find(
        (p: any) => p.id === "apple"
      );
      expect(appleProvider).toBeDefined();
    });
  });

  describe("Credentials Provider", () => {
    it("should include Credentials provider in config", async () => {
      const { authConfig } = await import("@/lib/auth");
      const credentialsProvider = authConfig.providers.find(
        (p: any) => p.id === "credentials"
      );
      expect(credentialsProvider).toBeDefined();
    });
  });

  describe("JWT Configuration", () => {
    it("should use JWT session strategy", async () => {
      const { authConfig } = await import("@/lib/auth");
      expect(authConfig.session?.strategy).toBe("jwt");
    });

    it("should set maxAge to 30 days", async () => {
      const { authConfig } = await import("@/lib/auth");
      expect(authConfig.session?.maxAge).toBe(30 * 24 * 60 * 60);
    });
  });

  describe("Callbacks", () => {
    it("should include user ID in JWT callback", async () => {
      const { authConfig } = await import("@/lib/auth");
      const jwtCallback = authConfig.callbacks?.jwt;
      expect(jwtCallback).toBeDefined();
      const result = await jwtCallback!({
        token: { sub: "old-id" },
        user: { id: "user-123" },
      } as any);
      expect(result.sub).toBe("user-123");
    });
  });
});
