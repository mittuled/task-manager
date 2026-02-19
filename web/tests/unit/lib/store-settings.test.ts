import { describe, it, expect, vi, beforeEach } from "vitest";
import { act } from "@testing-library/react";
import type { UserSettings } from "@/types/models";

// T211: RED phase tests for useSettingsStore
// useSettingsStore does NOT exist yet; these tests must fail to compile.

// Mock global fetch for async operations
const mockFetch = vi.fn();
global.fetch = mockFetch;

// ---------------------------------------------------------------------------
// Helper: create default settings object
// ---------------------------------------------------------------------------
function makeSettings(overrides: Partial<UserSettings> = {}): UserSettings {
  return {
    id: overrides.id ?? "settings-1",
    theme: overrides.theme ?? 3,
    fontScale: overrides.fontScale ?? 1.0,
    isSlimMode: overrides.isSlimMode ?? false,
    homeView: overrides.homeView ?? "inbox",
    clockFormat: overrides.clockFormat ?? 0,
    startOfWeek: overrides.startOfWeek ?? 0,
    defaultPriority: overrides.defaultPriority ?? 4,
    completionDelay: overrides.completionDelay ?? true,
    completionSound: overrides.completionSound ?? true,
    underlineCompleted: overrides.underlineCompleted ?? true,
    showDescriptionPreview: overrides.showDescriptionPreview ?? false,
    smartDateParsing: overrides.smartDateParsing ?? true,
    markdownEnabled: overrides.markdownEnabled ?? true,
    spellCheckEnabled: overrides.spellCheckEnabled ?? true,
    sidebarViews: overrides.sidebarViews ?? "[]",
    quickAddRememberProject: overrides.quickAddRememberProject ?? false,
    quickAddKeepAdding: overrides.quickAddKeepAdding ?? false,
    quickAddKeepProperties: overrides.quickAddKeepProperties ?? false,
    newTaskPosition: overrides.newTaskPosition ?? 1,
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("Settings Store", () => {
  beforeEach(() => {
    vi.resetModules();
    mockFetch.mockReset();
  });

  // -------------------------------------------------------------------------
  // setTheme
  // -------------------------------------------------------------------------

  describe("setTheme", () => {
    it("updates theme in settings", async () => {
      const { useSettingsStore } = await import("@/lib/store");

      act(() => {
        useSettingsStore.getState().setTheme(1);
      });

      expect(useSettingsStore.getState().settings.theme).toBe(1);
    });
  });

  // -------------------------------------------------------------------------
  // setFontScale
  // -------------------------------------------------------------------------

  describe("setFontScale", () => {
    it("updates fontScale in settings", async () => {
      const { useSettingsStore } = await import("@/lib/store");

      act(() => {
        useSettingsStore.getState().setFontScale(1.5);
      });

      expect(useSettingsStore.getState().settings.fontScale).toBe(1.5);
    });
  });

  // -------------------------------------------------------------------------
  // toggleSlimMode
  // -------------------------------------------------------------------------

  describe("toggleSlimMode", () => {
    it("toggles isSlimMode in settings", async () => {
      const { useSettingsStore } = await import("@/lib/store");

      const before = useSettingsStore.getState().settings.isSlimMode;

      act(() => {
        useSettingsStore.getState().toggleSlimMode();
      });

      expect(useSettingsStore.getState().settings.isSlimMode).toBe(!before);
    });
  });

  // -------------------------------------------------------------------------
  // fetchSettings
  // -------------------------------------------------------------------------

  describe("fetchSettings", () => {
    it("calls API and sets settings", async () => {
      const remoteSettings = makeSettings({ id: "remote-1", theme: 1, fontScale: 1.2 });

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ settings: remoteSettings }),
      });

      const { useSettingsStore } = await import("@/lib/store");

      await act(async () => {
        await useSettingsStore.getState().fetchSettings();
      });

      const settings = useSettingsStore.getState().settings;
      expect(settings.id).toBe("remote-1");
      expect(settings.theme).toBe(1);
      expect(settings.fontScale).toBe(1.2);
      expect(mockFetch).toHaveBeenCalledWith("/api/settings", expect.any(Object));
    });
  });

  // -------------------------------------------------------------------------
  // saveSettingsAsync
  // -------------------------------------------------------------------------

  describe("saveSettingsAsync", () => {
    it("calls PATCH API with current settings", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({}),
      });

      const { useSettingsStore } = await import("@/lib/store");

      // Set a theme first
      act(() => {
        useSettingsStore.getState().setTheme(2);
      });

      await act(async () => {
        await useSettingsStore.getState().saveSettingsAsync();
      });

      expect(mockFetch).toHaveBeenCalledWith("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: expect.any(String),
      });

      // Verify the body contains the updated theme
      const callArgs = mockFetch.mock.calls[0];
      const body = JSON.parse(callArgs[1].body);
      expect(body.theme).toBe(2);
    });
  });

  // -------------------------------------------------------------------------
  // resetToDefaults
  // -------------------------------------------------------------------------

  describe("resetToDefaults", () => {
    it("restores default values", async () => {
      const { useSettingsStore } = await import("@/lib/store");

      // Change some settings
      act(() => {
        useSettingsStore.getState().setTheme(1);
        useSettingsStore.getState().setFontScale(2.0);
      });

      // Reset
      act(() => {
        useSettingsStore.getState().resetToDefaults();
      });

      const settings = useSettingsStore.getState().settings;
      expect(settings.theme).toBe(3);
      expect(settings.fontScale).toBe(1.0);
      expect(settings.isSlimMode).toBe(false);
      expect(settings.homeView).toBe("inbox");
      expect(settings.completionDelay).toBe(true);
      expect(settings.completionSound).toBe(true);
      expect(settings.smartDateParsing).toBe(true);
      expect(settings.markdownEnabled).toBe(true);
    });
  });
});
