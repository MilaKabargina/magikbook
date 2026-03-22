"use client";

import { useEffect } from "react";
import SplashCursor from "@/components/SplashCursor";

export default function ClientBody({
  children,
}: {
  children: React.ReactNode;
}) {
  useEffect(() => {
    document.body.className = "antialiased";
  }, []);

  return (
    <div className="antialiased">
      <SplashCursor
        SPLAT_RADIUS={0.18}
        SPLAT_FORCE={5000}
        DENSITY_DISSIPATION={3}
        VELOCITY_DISSIPATION={1.8}
        CURL={5}
        COLOR_UPDATE_SPEED={8}
        TRANSPARENT={true}
      />
      {children}
    </div>
  );
}
