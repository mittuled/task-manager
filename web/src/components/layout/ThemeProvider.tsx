// T218: ThemeProvider stub — wraps app with theme class and font scale CSS variable

"use client";

import React from "react";
import { useSettingsStore } from "@/lib/store";
import { getThemeClass, getFontScaleCSS } from "@/lib/theme";

interface ThemeProviderProps {
  children: React.ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const { settings } = useSettingsStore();
  const themeClass = getThemeClass(settings.theme);
  const fontStyle = getFontScaleCSS(settings.fontScale);

  return (
    <div className={themeClass} style={{ cssText: fontStyle } as React.CSSProperties}>
      {children}
    </div>
  );
}
