"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import SplashCursor from "@/components/SplashCursor";

export default function ClientBody({
  children,
}: {
  children: React.ReactNode;
}) {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const showSplash = !mounted || resolvedTheme !== "light";

  return (
    <div className="antialiased">
      {showSplash ? (
        <SplashCursor
          SPLAT_RADIUS={0.18}
          SPLAT_FORCE={5000}
          DENSITY_DISSIPATION={3}
          VELOCITY_DISSIPATION={1.8}
          CURL={5}
          COLOR_UPDATE_SPEED={8}
          TRANSPARENT={true}
        />
      ) : null}
      {children}
    </div>
  );
}
