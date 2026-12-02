"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Bot, LogOut, Menu, Search, UserCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ProjectSwitcher } from "./project-switcher";
import { LocaleThemeControls } from "./locale-theme-controls";
import { useUiStore } from "@/stores/ui-store";
import type { ProjectDto, UserRole } from "@/lib/api/contracts";

export interface TopBarUser {
  name: string;
  email: string;
  role: UserRole;
}

export function TopBar({
  projects,
  user,
}: {
  projects: ProjectDto[];
  user: TopBarUser | null;
}) {
  const tCommon = useTranslations("common");
  const tAuth = useTranslations("auth");
  const router = useRouter();
  const { setMobileNavOpen, setAiDrawerOpen, setCommandPaletteOpen } = useUiStore();
  const [signingOut, setSigningOut] = React.useState(false);

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-border bg-card px-4">
      <div className="flex min-w-0 items-center gap-2.5">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setMobileNavOpen(true)}
          aria-label={tCommon("openMenu")}
          className="lg:hidden"
        >
          <Menu className="size-4" aria-hidden="true" />
        </Button>

        <ProjectSwitcher projects={projects} />

        <Button
          variant="outline"
          size="sm"
          onClick={() => setCommandPaletteOpen(true)}
          className="hidden w-64 justify-between bg-background text-muted-foreground md:inline-flex"
        >
          <span className="flex items-center gap-2 truncate">
            <Search className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{tCommon("searchPlaceholder")}</span>
          </span>
          <kbd className="rounded-sm border border-border bg-card px-1.5 py-0.5 font-mono text-xs text-muted-foreground">
            Ctrl+K
          </kbd>
        </Button>
      </div>

      <div className="flex items-center gap-2">
        <LocaleThemeControls />

        <Button
          variant="default"
          size="sm"
          onClick={() => setAiDrawerOpen(true)}
          className="bg-navy text-navy-foreground hover:bg-navy/90"
        >
          <Bot className="size-3.5 text-accent-indicator" aria-hidden="true" />
          <span className="hidden sm:inline">{tCommon("aiAssistant")}</span>
        </Button>

        {user ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                aria-label={user.email}
                className="gap-2 bg-card"
              >
                <UserCircle2 className="size-4 text-primary" aria-hidden="true" />
                <span className="hidden max-w-[140px] truncate text-xs font-semibold md:inline">
                  {user.name}
                </span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60">
              <DropdownMenuLabel className="flex flex-col gap-0.5">
                <span className="text-xs font-semibold text-foreground">{user.name}</span>
                <span className="text-xs font-normal text-muted-foreground">{user.email}</span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                disabled={signingOut}
                onClick={() => void handleSignOut()}
                className="text-status-critical focus:text-status-critical"
              >
                <LogOut className="size-4" aria-hidden="true" />
                <span>{tAuth("signOutAction")}</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}
      </div>
    </header>
  );
}
