import { describe, it, expect, vi } from "vitest";

// T017: Tests for Auth.js configuration — session strategy, JWT callbacks

describe("Auth Configuration", () => {
  describe("Session Strategy", () => {
    it("should use JWT session strategy", async () => {
      const { authConfig } = await import("@/lib/auth");
      expect(authConfig.session?.strategy).toBe("jwt");
    });

    it("should configure session max age", async () => {
      const { authConfig } = await import("@/lib/auth");
      expect(authConfig.session?.maxAge).toBeGreaterThan(0);
    });
  });

  describe("Providers", () => {
    it("should include Apple provider", async () => {
      const { authConfig } = await import("@/lib/auth");
      const providers = authConfig.providers ?? [];
      const hasApple = providers.some(
        (p: { id?: string; name?: string }) =>
          p.id === "apple" || p.name === "Apple"
      );
      expect(hasApple).toBe(true);
    });

    it("should include Credentials provider for email/password", async () => {
      const { authConfig } = await import("@/lib/auth");
      const providers = authConfig.providers ?? [];
      const hasCreds = providers.some(
        (p: { id?: string; type?: string }) =>
          p.id === "credentials" || p.type === "credentials"
      );
      expect(hasCreds).toBe(true);
    });
  });

  describe("JWT Callbacks", () => {
    it("should include user ID in JWT token", async () => {
      const { authConfig } = await import("@/lib/auth");
      const jwtCallback = authConfig.callbacks?.jwt;
      expect(jwtCallback).toBeDefined();

      if (jwtCallback) {
        const result = await jwtCallback({
          token: { sub: "user-1" },
          user: { id: "user-1", email: "test@example.com" },
          account: null,
          trigger: "signIn",
        } as Parameters<typeof jwtCallback>[0]);
        expect(result.sub).toBe("user-1");
      }
    });

    it("should include user data in session callback", async () => {
      const { authConfig } = await import("@/lib/auth");
      const sessionCallback = authConfig.callbacks?.session;
      expect(sessionCallback).toBeDefined();
    });
  });
});
