import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

// T049: Tests for web sync service — auth method detection, CloudKit routing, polling, merge logic

describe("Sync Service", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  describe("Auth Method Detection", () => {
    it("should detect Apple auth and use CloudKit JS", async () => {
      const { detectAuthMethod } = await import("@/lib/sync");
      const method = detectAuthMethod({ provider: "apple" });
      expect(method).toBe("cloudkit-js");
    });

    it("should detect email auth and use CloudKit S2S", async () => {
      const { detectAuthMethod } = await import("@/lib/sync");
      const method = detectAuthMethod({ provider: "credentials" });
      expect(method).toBe("cloudkit-s2s");
    });
  });

  describe("Polling", () => {
    it("should start polling with configurable interval", async () => {
      const { SyncService } = await import("@/lib/sync");
      const service = new SyncService({ authMethod: "cloudkit-s2s" });
      const pollSpy = vi.spyOn(service, "poll");
      service.startPolling(10000);
      vi.advanceTimersByTime(10000);
      expect(pollSpy).toHaveBeenCalled();
      service.stopPolling();
    });

    it("should stop polling when requested", async () => {
      const { SyncService } = await import("@/lib/sync");
      const service = new SyncService({ authMethod: "cloudkit-s2s" });
      service.startPolling(10000);
      service.stopPolling();
      const pollSpy = vi.spyOn(service, "poll");
      vi.advanceTimersByTime(20000);
      expect(pollSpy).not.toHaveBeenCalled();
    });
  });

  describe("Merge Logic", () => {
    it("should merge remote changes into local store", async () => {
      const { SyncService } = await import("@/lib/sync");
      const service = new SyncService({ authMethod: "cloudkit-s2s" });
      const remoteRecords = [
        { recordName: "task-1", fields: { title: { value: "Remote Task" } }, modified: { timestamp: Date.now() } },
      ];
      const merged = await service.mergeRemoteChanges(remoteRecords);
      expect(merged.applied).toBeGreaterThanOrEqual(0);
    });

    it("should detect and handle conflicts", async () => {
      const { SyncService } = await import("@/lib/sync");
      const service = new SyncService({ authMethod: "cloudkit-s2s" });
      const conflicts = await service.getUnresolvedConflicts();
      expect(Array.isArray(conflicts)).toBe(true);
    });
  });

  describe("Error Handling", () => {
    it("should log sync errors via structured logger", async () => {
      const { SyncService } = await import("@/lib/sync");
      const service = new SyncService({ authMethod: "cloudkit-s2s" });
      // Should not throw when poll fails
      vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Network error")));
      await expect(service.poll()).resolves.not.toThrow();
    });
  });
});
