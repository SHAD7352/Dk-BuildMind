"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  Bot,
  CalendarClock,
  ChevronsLeft,
  ClipboardCheck,
  DollarSign,
  FileText,
  FolderKanban,
  GanttChartSquare,
  LayoutDashboard,
  ListTree,
  PackageCheck,
  ShieldCheck,
  Users,
  CalendarDays,
  Cpu,
  History,
  BarChart3,
} from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BrandMark } from "./brand-mark";
import { useUiStore } from "@/stores/ui-store";
import { cn } from "@/lib/utils";

interface NavItem {
  key: string;
  href: string;
  labelKey: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

export function Sidebar({ projectCount }: { projectCount: number }) {
  const tNav = useTranslations("nav");
  const tApp = useTranslations("app");
  const tCommon = useTranslations("common");
  const pathname = usePathname();
  const { sidebarCollapsed, toggleSidebar, mobileNavOpen, setMobileNavOpen, activeProjectId } =
    useUiStore();

  const projectBase = `/projects/${activeProjectId}`;

  const portfolioItems: NavItem[] = [
    {
      key: "dashboard",
      href: "/dashboard",
      labelKey: "dashboard",
      icon: LayoutDashboard,
      badge: String(projectCount),
    },
    {
      key: "projects",
      href: "/projects",
      labelKey: "projects",
      icon: FolderKanban,
    },
  ];

  const projectItems: NavItem[] = [
    { key: "overview", href: projectBase, labelKey: "overview", icon: BarChart3 },
    { key: "plan", href: `${projectBase}/plan`, labelKey: "plan", icon: ListTree },
    { key: "gantt", href: `${projectBase}/gantt`, labelKey: "gantt", icon: GanttChartSquare },
    { key: "cost", href: `${projectBase}/cost`, labelKey: "cost", icon: DollarSign },
    {
      key: "procurement",
      href: `${projectBase}/procurement`,
      labelKey: "procurement",
      icon: PackageCheck,
    },
    {
      key: "progress",
      href: `${projectBase}/progress`,
      labelKey: "progress",
      icon: ClipboardCheck,
    },
    { key: "ai", href: `${projectBase}/ai`, labelKey: "ai", icon: Bot },
    {
      key: "lookAhead",
      href: `${projectBase}/look-ahead`,
      labelKey: "lookAhead",
      icon: CalendarClock,
    },
    { key: "resources", href: `${projectBase}/resources`, labelKey: "resources", icon: Users },
    { key: "documents", href: `${projectBase}/documents`, labelKey: "documents", icon: FileText },
    { key: "reports", href: `${projectBase}/reports`, labelKey: "reports", icon: FileText },
  ];

  const adminItems: NavItem[] = [
    { key: "users", href: "/admin/users", labelKey: "users", icon: ShieldCheck },
    { key: "calendars", href: "/admin/calendars", labelKey: "calendars", icon: CalendarDays },
    { key: "aiSettings", href: "/admin/ai", labelKey: "aiSettings", icon: Cpu },
    { key: "audit", href: "/admin/audit", labelKey: "audit", icon: History },
  ];

  const renderGroup = (groupLabel: string, items: NavItem[], collapsed: boolean) => (
    <div className="flex flex-col gap-1">
      {!collapsed ? (
        <div className="px-2.5 pb-1 text-xs font-semibold uppercase tracking-wider text-sidebar-muted">
          {groupLabel}
        </div>
      ) : null}
      <nav aria-label={groupLabel} className="flex flex-col gap-0.5">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === projectBase || item.href === "/projects"
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.key}
              href={item.href}
              onClick={() => setMobileNavOpen(false)}
              aria-current={isActive ? "page" : undefined}
              title={collapsed ? tNav(item.labelKey) : undefined}
              className={cn(
                "flex h-9 items-center justify-between gap-2 rounded-sm px-2.5 text-xs font-medium transition-colors",
                isActive
                  ? "border-s-4 border-s-sidebar-active-border bg-sidebar-active text-primary-foreground"
                  : "text-sidebar-foreground hover:bg-white/10",
                collapsed && "justify-center px-0",
              )}
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                {!collapsed ? <span className="truncate">{tNav(item.labelKey)}</span> : null}
              </span>
              {!collapsed && item.badge ? (
                <Badge variant="muted" className="border-sidebar-border bg-white/10 text-sidebar-foreground">
                  {item.badge}
                </Badge>
              ) : null}
            </Link>
          );
        })}
      </nav>
    </div>
  );

  const sidebarContent = (collapsed: boolean) => (
    <div className="flex h-full flex-col justify-between bg-sidebar text-sidebar-foreground">
      <div className="flex flex-col overflow-y-auto">
        <div className="flex h-14 items-center justify-between border-b border-sidebar-border px-3">
          <Link href="/dashboard" className="flex min-w-0 items-center gap-2.5">
            <BrandMark />
            {!collapsed ? (
              <span className="truncate text-sm font-bold tracking-tight text-sidebar-foreground">
                {tApp("name")}
              </span>
            ) : null}
          </Link>
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            aria-label={tCommon("toggleSidebar")}
            className="hidden text-sidebar-muted hover:bg-white/10 hover:text-sidebar-foreground lg:inline-flex"
          >
            <ChevronsLeft
              className={cn(
                "size-4 transition-transform rtl:rotate-180",
                collapsed && "rotate-180 rtl:rotate-0",
              )}
              aria-hidden="true"
            />
          </Button>
        </div>

        <div className="flex flex-col gap-4 p-2.5">
          {renderGroup(tNav("portfolioGroup"), portfolioItems, collapsed)}
          {renderGroup(tNav("projectGroup"), projectItems, collapsed)}
          {renderGroup(tNav("adminGroup"), adminItems, collapsed)}
        </div>
      </div>

      <div className="border-t border-sidebar-border px-3 py-2 text-xs text-sidebar-muted">
        {!collapsed ? <span>{tApp("modeMock")}</span> : <span className="sr-only">{tApp("modeMock")}</span>}
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={cn(
          "fixed inset-y-0 start-0 z-30 hidden border-e border-sidebar-border transition-all lg:block",
          sidebarCollapsed ? "w-16" : "w-60",
        )}
      >
        {sidebarContent(sidebarCollapsed)}
      </aside>

      <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
        <SheetContent side="start" className="w-72 bg-sidebar p-0 text-sidebar-foreground">
          <SheetHeader className="sr-only">
            <SheetTitle>{tApp("name")}</SheetTitle>
          </SheetHeader>
          {sidebarContent(false)}
        </SheetContent>
      </Sheet>
    </>
  );
}
