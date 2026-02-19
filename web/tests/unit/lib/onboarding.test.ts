import { describe, it, expect, vi, beforeEach } from "vitest";

// T062: Tests for onboarding service
// Service expected at: web/src/lib/onboarding.ts

// Mock the CloudKit S2S client
vi.mock("@/lib/cloudkit-s2s", () => ({
  buildRequest: vi.fn(),
  signRequest: vi.fn(),
  queryPublicRecords: vi.fn(),
}));

// Mock fetch globally for CloudKit save operations
const mockFetch = vi.fn();
vi.stubGlobal("fetch", mockFetch);

/**
 * Helper: configure mockFetch to return successful CloudKit save responses.
 * Each call returns a single record with the given recordName.
 */
function mockCloudKitSaveSuccess(recordNames: string[]) {
  for (const recordName of recordNames) {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        records: [{ recordName, fields: {} }],
      }),
    });
  }
}

describe("Onboarding Service", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    mockFetch.mockReset();
  });

  describe("performFirstLaunchSetup", () => {
    it("creates default Inbox project", async () => {
      const cloudkit = await import("@/lib/cloudkit-s2s");
      // Mock: no existing onboarding record
      vi.mocked(cloudkit.queryPublicRecords).mockResolvedValue([]);

      // Provide enough successful fetch responses for all CloudKit saves:
      // 1 project + 3 labels + 1 user settings + 1 onboarding marker
      mockCloudKitSaveSuccess([
        "project-inbox",
        "label-personal",
        "label-work",
        "label-urgent",
        "settings-default",
        "onboarding-complete",
      ]);

      const { performFirstLaunchSetup } = await import("@/lib/onboarding");

      await performFirstLaunchSetup({
        authMethod: "cloudkit-s2s",
        userId: "user-001",
      });

      // Verify that at least one fetch call created a project with name "Inbox"
      const allFetchBodies = mockFetch.mock.calls.map((call) => {
        const body = call[1]?.body;
        return typeof body === "string" ? body : "";
      });

      const inboxCreated = allFetchBodies.some(
        (body) => body.includes("Inbox") && body.includes("Project"),
      );
      expect(inboxCreated).toBe(true);
    });

    it("creates default labels", async () => {
      const cloudkit = await import("@/lib/cloudkit-s2s");
      vi.mocked(cloudkit.queryPublicRecords).mockResolvedValue([]);

      mockCloudKitSaveSuccess([
        "project-inbox",
        "label-personal",
        "label-work",
        "label-urgent",
        "settings-default",
        "onboarding-complete",
      ]);

      const { performFirstLaunchSetup } = await import("@/lib/onboarding");

      await performFirstLaunchSetup({
        authMethod: "cloudkit-s2s",
        userId: "user-002",
      });

      const allFetchBodies = mockFetch.mock.calls.map((call) => {
        const body = call[1]?.body;
        return typeof body === "string" ? body : "";
      });

      const allBodiesJoined = allFetchBodies.join(" ");
      expect(allBodiesJoined).toContain("Personal");
      expect(allBodiesJoined).toContain("Work");
      expect(allBodiesJoined).toContain("Urgent");
    });

    it("creates user settings with defaults", async () => {
      const cloudkit = await import("@/lib/cloudkit-s2s");
      vi.mocked(cloudkit.queryPublicRecords).mockResolvedValue([]);

      mockCloudKitSaveSuccess([
        "project-inbox",
        "label-personal",
        "label-work",
        "label-urgent",
        "settings-default",
        "onboarding-complete",
      ]);

      const { performFirstLaunchSetup } = await import("@/lib/onboarding");

      await performFirstLaunchSetup({
        authMethod: "cloudkit-s2s",
        userId: "user-003",
      });

      const allFetchBodies = mockFetch.mock.calls.map((call) => {
        const body = call[1]?.body;
        return typeof body === "string" ? body : "";
      });

      const settingsCreated = allFetchBodies.some(
        (body) => body.includes("UserSettings"),
      );
      expect(settingsCreated).toBe(true);
    });

    it("returns OnboardingResult with created entity IDs", async () => {
      const cloudkit = await import("@/lib/cloudkit-s2s");
      vi.mocked(cloudkit.queryPublicRecords).mockResolvedValue([]);

      mockCloudKitSaveSuccess([
        "project-inbox-id",
        "label-personal-id",
        "label-work-id",
        "label-urgent-id",
        "settings-id",
        "onboarding-marker-id",
      ]);

      const { performFirstLaunchSetup } = await import("@/lib/onboarding");

      const result = await performFirstLaunchSetup({
        authMethod: "cloudkit-s2s",
        userId: "user-004",
      });

      // OnboardingResult should contain IDs of the created entities
      expect(result).toBeDefined();
      expect(result.projectId).toBeDefined();
      expect(typeof result.projectId).toBe("string");
      expect(result.labelIds).toBeDefined();
      expect(Array.isArray(result.labelIds)).toBe(true);
      expect(result.labelIds).toHaveLength(3);
      expect(result.settingsId).toBeDefined();
      expect(typeof result.settingsId).toBe("string");
    });
  });

  describe("isOnboardingComplete", () => {
    it("returns false before setup", async () => {
      const cloudkit = await import("@/lib/cloudkit-s2s");
      // No onboarding record found
      vi.mocked(cloudkit.queryPublicRecords).mockResolvedValue([]);

      const { isOnboardingComplete } = await import("@/lib/onboarding");

      const complete = await isOnboardingComplete("user-005");
      expect(complete).toBe(false);
    });

    it("returns true after setup", async () => {
      const cloudkit = await import("@/lib/cloudkit-s2s");

      // First call: isOnboardingComplete check before setup — not complete
      // Subsequent calls during setup succeed
      vi.mocked(cloudkit.queryPublicRecords)
        .mockResolvedValueOnce([]) // initial check — not complete
        .mockResolvedValueOnce([]); // no duplicate check during setup

      mockCloudKitSaveSuccess([
        "project-inbox",
        "label-personal",
        "label-work",
        "label-urgent",
        "settings-default",
        "onboarding-complete",
      ]);

      const { performFirstLaunchSetup, isOnboardingComplete } = await import(
        "@/lib/onboarding"
      );

      await performFirstLaunchSetup({
        authMethod: "cloudkit-s2s",
        userId: "user-006",
      });

      // After setup, query returns the onboarding-complete record
      vi.mocked(cloudkit.queryPublicRecords).mockResolvedValueOnce([
        {
          recordName: "onboarding-user-006",
          fields: { userId: { value: "user-006" }, complete: { value: 1 } },
        },
      ]);

      const complete = await isOnboardingComplete("user-006");
      expect(complete).toBe(true);
    });
  });

  describe("Idempotency", () => {
    it("does not duplicate if already complete", async () => {
      const cloudkit = await import("@/lib/cloudkit-s2s");

      // Simulate onboarding already complete
      vi.mocked(cloudkit.queryPublicRecords).mockResolvedValue([
        {
          recordName: "onboarding-user-007",
          fields: { userId: { value: "user-007" }, complete: { value: 1 } },
        },
      ]);

      const { performFirstLaunchSetup } = await import("@/lib/onboarding");

      const result = await performFirstLaunchSetup({
        authMethod: "cloudkit-s2s",
        userId: "user-007",
      });

      // Should not make any CloudKit save calls since onboarding is already done
      expect(mockFetch).not.toHaveBeenCalled();

      // Result should still be defined (returns existing IDs or a no-op result)
      expect(result).toBeDefined();
    });
  });
});
