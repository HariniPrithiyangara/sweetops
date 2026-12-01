"use client";

import * as React from "react";
import { useSimStore } from "@/stores/useSimStore";
import { LeftNav } from "@/components/shell/LeftNav";
import { TopBar } from "@/components/shell/TopBar";
import { SimulatorBar } from "@/components/shell/SimulatorBar";
import { AiAssistantDrawer } from "@/components/shell/AiAssistantDrawer";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false);
  const theme = useSimStore((s) => s.theme);
  const density = useSimStore((s) => s.density);

  React.useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", theme);
    root.setAttribute("data-density", density);
  }, [theme, density]);

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Skip link for keyboard & screen reader users */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-[var(--radius-md)] focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground focus:shadow-lg"
      >
        Skip to main content
      </a>

      <LeftNav
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar onOpenMobileNav={() => setMobileNavOpen(true)} />
        <SimulatorBar />

        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 p-4 lg:p-6 focus:outline-none"
        >
          {children}
        </main>
      </div>

      <AiAssistantDrawer />
    </div>
  );
}
