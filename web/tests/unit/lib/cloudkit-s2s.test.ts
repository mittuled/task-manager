import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { generateKeyPairSync } from "node:crypto";

// T015: Tests for CloudKit S2S signing — ECDSA signing, request construction, error handling

const testKeyPair = generateKeyPairSync("ec", {
  namedCurve: "prime256v1",
  privateKeyEncoding: { type: "pkcs8", format: "pem" },
  publicKeyEncoding: { type: "spki", format: "pem" },
});

describe("CloudKit Server-to-Server", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubEnv("CLOUDKIT_KEY_ID", "test-key-id");
    vi.stubEnv("CLOUDKIT_PRIVATE_KEY", testKeyPair.privateKey as string);
    vi.stubEnv("CLOUDKIT_CONTAINER", "iCloud.com.test.taskmanager");
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe("ECDSA Request Signing", () => {
    it("should sign a request body with ECDSA key", async () => {
      const { signRequest } = await import("@/lib/cloudkit-s2s");
      const signature = signRequest({
        path: "/database/1/iCloud.com.test/development/public/records/query",
        body: JSON.stringify({ query: { recordType: "TMTask" } }),
        date: new Date("2026-01-01T00:00:00Z"),
      });
      expect(signature).toBeDefined();
      expect(typeof signature).toBe("string");
    });

    it("should produce different signatures for different bodies", async () => {
      const { signRequest } = await import("@/lib/cloudkit-s2s");
      const date = new Date("2026-01-01T00:00:00Z");
      const sig1 = signRequest({
        path: "/test",
        body: '{"a":1}',
        date,
      });
      const sig2 = signRequest({
        path: "/test",
        body: '{"a":2}',
        date,
      });
      expect(sig1).not.toBe(sig2);
    });
  });

  describe("Request Construction", () => {
    it("should build a query request with proper headers", async () => {
      const { buildRequest } = await import("@/lib/cloudkit-s2s");
      const req = buildRequest("records/query", {
        query: { recordType: "TMTask" },
      });
      const headers = req.init.headers as Record<string, string>;
      expect(headers).toHaveProperty("X-Apple-CloudKit-Request-KeyID");
      expect(headers).toHaveProperty(
        "X-Apple-CloudKit-Request-ISO8601Date"
      );
      expect(headers).toHaveProperty(
        "X-Apple-CloudKit-Request-SignatureV1"
      );
    });
  });

  describe("Error Handling", () => {
    it("should throw on authentication failure", async () => {
      const { queryPublicRecords } = await import("@/lib/cloudkit-s2s");
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({
          ok: false,
          status: 401,
          text: vi.fn().mockResolvedValue("Unauthorized"),
        })
      );
      await expect(
        queryPublicRecords("TMTask", {}, { keyId: "invalid" })
      ).rejects.toThrow();
    });

    it("should throw on network error", async () => {
      const { queryPublicRecords } = await import("@/lib/cloudkit-s2s");
      vi.stubGlobal(
        "fetch",
        vi.fn().mockRejectedValue(new Error("Network error"))
      );
      await expect(queryPublicRecords("TMTask", {})).rejects.toThrow(
        "Network error"
      );
      vi.unstubAllGlobals();
    });
  });
});
