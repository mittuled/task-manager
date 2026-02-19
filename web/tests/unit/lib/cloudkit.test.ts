import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

// T014: Tests for CloudKit JS wrapper — container setup, query, save, delete helpers

describe("CloudKit JS Wrapper", () => {
  beforeEach(() => {
    vi.resetModules();

    // Mock the global CloudKit JS SDK
    const mockConfigure = vi.fn().mockImplementation((config: any) => {
      const container = {
        containerIdentifier: config.containers[0].containerIdentifier,
        environment: config.containers[0].environment,
        privateCloudDatabase: {
          performQuery: vi.fn().mockResolvedValue({ records: [], hasErrors: false }),
          saveRecords: vi.fn().mockResolvedValue({
            records: [{ recordName: "test-record-1", fields: {} }],
            hasErrors: false,
          }),
          deleteRecords: vi.fn().mockResolvedValue({ records: [], hasErrors: false }),
        },
      };
      return { getDefaultContainer: () => container };
    });

    const mockGetDefaultContainer = vi.fn().mockReturnValue({
      containerIdentifier: "iCloud.com.test.taskmanager",
      privateCloudDatabase: {
        performQuery: vi.fn().mockResolvedValue({ records: [], hasErrors: false }),
        saveRecords: vi.fn().mockResolvedValue({
          records: [{ recordName: "test-record-1", fields: {} }],
          hasErrors: false,
        }),
        deleteRecords: vi.fn().mockResolvedValue({ records: [], hasErrors: false }),
      },
    });

    vi.stubGlobal("CloudKit", {
      configure: mockConfigure,
      getDefaultContainer: mockGetDefaultContainer,
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe("Container Setup", () => {
    it("should initialize CloudKit container with correct identifier", async () => {
      const { initCloudKit } = await import("@/lib/cloudkit");
      const container = initCloudKit({
        containerIdentifier: "iCloud.com.test.taskmanager",
        environment: "development",
      });
      expect(container).toBeDefined();
      expect(container.containerIdentifier).toBe(
        "iCloud.com.test.taskmanager"
      );
    });

    it("should throw if container identifier is missing", async () => {
      const { initCloudKit } = await import("@/lib/cloudkit");
      expect(() =>
        initCloudKit({ containerIdentifier: "", environment: "development" })
      ).toThrow();
    });
  });

  describe("Query Operations", () => {
    it("should query records by type", async () => {
      const { queryRecords } = await import("@/lib/cloudkit");
      const results = await queryRecords("TMTask", {
        filterBy: [{ fieldName: "isCompleted", fieldValue: { value: 0 } }],
      });
      expect(Array.isArray(results)).toBe(true);
    });

    it("should handle empty query results", async () => {
      const { queryRecords } = await import("@/lib/cloudkit");
      const results = await queryRecords("TMTask", {
        filterBy: [
          { fieldName: "id", fieldValue: { value: "nonexistent-id" } },
        ],
      });
      expect(results).toHaveLength(0);
    });
  });

  describe("Save Operations", () => {
    it("should save a record and return the saved version", async () => {
      const { saveRecord } = await import("@/lib/cloudkit");
      const record = {
        recordType: "TMTask",
        fields: { title: { value: "Test Task" } },
      };
      const saved = await saveRecord(record);
      expect(saved).toBeDefined();
      expect((saved as any).recordName).toBeDefined();
    });
  });

  describe("Delete Operations", () => {
    it("should delete a record by recordName", async () => {
      const { deleteRecord } = await import("@/lib/cloudkit");
      await expect(
        deleteRecord("TMTask", "test-record-name")
      ).resolves.not.toThrow();
    });
  });
});
