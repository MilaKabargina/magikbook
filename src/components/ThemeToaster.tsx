"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Toaster } from "sonner";

/**
 * Sonner toaster that follows the active theme and uses semantic CSS variables for chrome.
 */
export function ThemeToaster() {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const theme =
    !mounted || resolvedTheme !== "light" ? "dark" : "light";

  return (
    <Toaster
      theme={theme}
      position="bottom-right"
      richColors
    />
  );
}
