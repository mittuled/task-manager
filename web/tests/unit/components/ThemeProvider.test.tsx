import { describe, it, expect } from "vitest";

// T210: RED phase tests for theme utility functions
// @/lib/theme does NOT exist yet; these tests must fail to compile.

import { getThemeClass, getFontScaleCSS } from "@/lib/theme";

describe("Theme Utilities", () => {
  // -------------------------------------------------------------------------
  // getThemeClass
  // -------------------------------------------------------------------------

  describe("getThemeClass", () => {
    it("returns 'light' for theme 0", () => {
      expect(getThemeClass(0)).toBe("light");
    });

    it("returns 'dark' for theme 1", () => {
      expect(getThemeClass(1)).toBe("dark");
    });

    it("returns 'dark-blue' for theme 2", () => {
      expect(getThemeClass(2)).toBe("dark-blue");
    });

    it("returns 'system' for theme 3", () => {
      expect(getThemeClass(3)).toBe("system");
    });
  });

  // -------------------------------------------------------------------------
  // getFontScaleCSS
  // -------------------------------------------------------------------------

  describe("getFontScaleCSS", () => {
    it("returns correct CSS variable string for font scale", () => {
      const css = getFontScaleCSS(1.2);
      expect(css).toBe("--font-scale: 1.2");
    });

    it("returns correct CSS variable string for default scale", () => {
      const css = getFontScaleCSS(1.0);
      expect(css).toBe("--font-scale: 1");
    });
  });
});
