"use client";

import * as React from "react";
import { AppProviders } from "@/providers/app-providers";
import { Sidebar } from "./sidebar";
import { TopBar, type TopBarUser } from "./top-bar";
import { CommandPalette } from "./command-palette";
import { AiDrawerShell } from "./ai-drawer-shell";
import { AiAssistantDrawerContent } from "@/features/ai";
import type { ProjectDto } from "@/lib/api/contracts";
import { useUiStore } from "@/stores/ui-store";
import { cn } from "@/lib/utils";

export function AppShell({
  projects,
  user,
  children,
}: {
  projects: ProjectDto[];
  user: TopBarUser | null;
  children: React.ReactNode;
}) {
  const sidebarCollapsed = useUiStore((s) => s.sidebarCollapsed);

  return (
    <AppProviders>
      <div className="min-h-screen bg-background text-foreground">
        <Sidebar projectCount={projects.length} />
        <div
          className={cn(
            "flex min-h-screen flex-col transition-all",
            sidebarCollapsed ? "lg:ps-16" : "lg:ps-60",
          )}
        >
          <TopBar projects={projects} user={user} />
          <main className="flex-1 p-3 md:p-4">{children}</main>
        </div>
        <CommandPalette projects={projects} />
        <AiDrawerShell>
          <AiAssistantDrawerContent />
        </AiDrawerShell>
      </div>
    </AppProviders>
  );
}
