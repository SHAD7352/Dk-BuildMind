"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import { useLocale, useTranslations } from "next-intl";
import { FolderKanban, GanttChartSquare, LayoutDashboard, Search } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { BdiText } from "@/components/data";
import { useUiStore } from "@/stores/ui-store";
import type { ProjectDto } from "@/lib/api/contracts";
import type { Locale } from "@/i18n/config";

export function CommandPalette({ projects }: { projects: ProjectDto[] }) {
  const tCommon = useTranslations("common");
  const tNav = useTranslations("nav");
  const locale = useLocale() as Locale;
  const router = useRouter();
  const { commandPaletteOpen, setCommandPaletteOpen, activeProjectId, setActiveProjectId } =
    useUiStore();

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandPaletteOpen(!commandPaletteOpen);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [commandPaletteOpen, setCommandPaletteOpen]);

  const navigateTo = (href: string) => {
    setCommandPaletteOpen(false);
    router.push(href);
  };

  return (
    <Dialog open={commandPaletteOpen} onOpenChange={setCommandPaletteOpen}>
      <DialogContent className="max-w-xl p-0">
        <DialogTitle className="sr-only">{tCommon("commandPaletteTitle")}</DialogTitle>
        <Command className="flex flex-col bg-card text-foreground">
          <div className="flex items-center gap-2 border-b border-border px-3 py-2">
            <Search className="size-4 text-muted-foreground" aria-hidden="true" />
            <Command.Input
              placeholder={tCommon("searchPlaceholder")}
              className="w-full bg-transparent text-xs text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
          </div>
          <Command.List className="max-h-80 overflow-y-auto p-2 text-xs">
            <Command.Empty className="py-6 text-center text-muted-foreground">
              {tCommon("commandPaletteEmpty")}
            </Command.Empty>

            <Command.Group heading={tNav("portfolioGroup")} className="mb-2 text-muted-foreground">
              <Command.Item
                onSelect={() => navigateTo("/dashboard")}
                className="flex cursor-pointer items-center gap-2 rounded-sm px-2 py-2 text-foreground aria-selected:bg-muted"
              >
                <LayoutDashboard className="size-4 text-primary" aria-hidden="true" />
                <span>{tNav("dashboard")}</span>
              </Command.Item>
              <Command.Item
                onSelect={() => navigateTo(`/projects/${activeProjectId}/gantt`)}
                className="flex cursor-pointer items-center gap-2 rounded-sm px-2 py-2 text-foreground aria-selected:bg-muted"
              >
                <GanttChartSquare className="size-4 text-primary" aria-hidden="true" />
                <span>{tNav("gantt")}</span>
              </Command.Item>
            </Command.Group>

            <Command.Group heading={tNav("projects")} className="text-muted-foreground">
              {projects.map((project) => {
                const name = locale === "ar" ? project.nameAr : project.nameEn;
                return (
                  <Command.Item
                    key={project.id}
                    value={`${project.code} ${project.nameEn} ${project.nameAr} ${project.currencyCode}`}
                    onSelect={() => {
                      setActiveProjectId(project.id);
                      navigateTo(`/projects/${project.id}`);
                    }}
                    className="flex cursor-pointer items-center justify-between gap-2 rounded-sm px-2 py-2 text-foreground aria-selected:bg-muted"
                  >
                    <span className="flex items-center gap-2">
                      <FolderKanban className="size-4 text-primary" aria-hidden="true" />
                      <span>{name}</span>
                    </span>
                    <BdiText className="text-xs text-muted-foreground">
                      {project.code} · {project.currencyCode}
                    </BdiText>
                  </Command.Item>
                );
              })}
            </Command.Group>
          </Command.List>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
