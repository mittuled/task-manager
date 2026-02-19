import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

// T019: Tests for web logger — structured output format, error/sync/conflict categories (FR-092)

describe("Structured Logger", () => {
  let consoleSpy: {
    error: ReturnType<typeof vi.spyOn>;
    warn: ReturnType<typeof vi.spyOn>;
    info: ReturnType<typeof vi.spyOn>;
    debug: ReturnType<typeof vi.spyOn>;
  };

  beforeEach(() => {
    consoleSpy = {
      error: vi.spyOn(console, "error").mockImplementation(() => {}),
      warn: vi.spyOn(console, "warn").mockImplementation(() => {}),
      info: vi.spyOn(console, "info").mockImplementation(() => {}),
      debug: vi.spyOn(console, "debug").mockImplementation(() => {}),
    };
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should export category-specific loggers", async () => {
    const { logger } = await import("@/lib/logger");
    expect(logger.error).toBeDefined();
    expect(logger.sync).toBeDefined();
    expect(logger.conflict).toBeDefined();
    expect(logger.auth).toBeDefined();
    expect(logger.persistence).toBeDefined();
    expect(logger.notifications).toBeDefined();
    expect(logger.app).toBeDefined();
  });

  it("should log errors with structured format", async () => {
    const { logger } = await import("@/lib/logger");
    logger.error.error("Test error message", { code: 500 });
    expect(consoleSpy.error).toHaveBeenCalled();
  });

  it("should log sync events", async () => {
    const { logger } = await import("@/lib/logger");
    logger.sync.info("Sync started");
    expect(consoleSpy.info).toHaveBeenCalled();
  });

  it("should log conflict resolution events", async () => {
    const { logger } = await import("@/lib/logger");
    logger.conflict.warn("Conflict detected", {
      field: "title",
      local: "A",
      remote: "B",
    });
    expect(consoleSpy.warn).toHaveBeenCalled();
  });

  it("should support debug level logging", async () => {
    const { logger } = await import("@/lib/logger");
    logger.app.debug("Debug info");
    expect(consoleSpy.debug).toHaveBeenCalled();
  });

  it("should include category in log output", async () => {
    const { logger } = await import("@/lib/logger");
    logger.auth.info("Login attempt");
    const callArgs = consoleSpy.info.mock.calls[0];
    const output = callArgs?.join(" ") ?? "";
    expect(output).toContain("auth");
  });
});
