// Theme utility functions for Settings & Personalization (T218)

import type { AppTheme } from "@/types/models";

/**
 * Maps an AppTheme numeric value to a CSS class name.
 */
export function getThemeClass(theme: AppTheme): string {
  switch (theme) {
    case 0:
      return "light";
    case 1:
      return "dark";
    case 2:
      return "dark-blue";
    case 3:
      return "system";
    default:
      return "system";
  }
}

/**
 * Returns a CSS variable string for the given font scale value.
 */
export function getFontScaleCSS(scale: number): string {
  return `--font-scale: ${scale}`;
}
