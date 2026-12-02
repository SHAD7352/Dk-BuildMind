"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { type ColumnDef } from "@tanstack/react-table";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import type { UserDto, UserRole } from "@/lib/api/contracts";
import type { Locale } from "@/i18n/config";
import { PageHeader } from "@/components/layout";
import { DataTable, StatusChip } from "@/components/data";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const ROLES: UserRole[] = ["Owner", "PM", "Planner", "QS", "SiteEngineer", "Viewer"];

export function UsersAdminView({ initialUsers }: { initialUsers: UserDto[] }) {
  const t = useTranslations("admin");
  const tNav = useTranslations("nav");
  const locale = useLocale() as Locale;
  const [users, setUsers] = React.useState(initialUsers);

  const handleRoleChange = (userId: string, nextRole: UserRole) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId
          ? { ...u, role: nextRole, canViewCosts: nextRole !== "SiteEngineer" && nextRole !== "Viewer" }
          : u,
      ),
    );
    toast.success(`Updated role to ${nextRole}`);
  };

  const columns: ColumnDef<UserDto>[] = [
    {
      accessorKey: "name",
      header: "User",
      cell: ({ row }) => (
        <div className="flex flex-col">
          <span className="font-semibold text-foreground">{row.original.name}</span>
          <span className="text-xs text-muted-foreground">{row.original.email}</span>
        </div>
      ),
    },
    {
      id: "title",
      header: "Title",
      cell: ({ row }) => (
        <span className="text-xs text-muted-foreground">
          {locale === "ar" ? row.original.titleAr : row.original.titleEn}
        </span>
      ),
    },
    {
      accessorKey: "role",
      header: "Role",
      cell: ({ row }) => (
        <Select
          value={row.original.role}
          onValueChange={(val) => handleRoleChange(row.original.id, val as UserRole)}
        >
          <SelectTrigger aria-label={`Role for ${row.original.name}`} className="h-8 w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ROLES.map((role) => (
              <SelectItem key={role} value={role}>
                {role}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ),
    },
    {
      accessorKey: "canViewCosts",
      header: "Cost Visibility",
      cell: ({ row }) =>
        row.original.canViewCosts ? (
          <StatusChip status="on-track" label="Visible" />
        ) : (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <EyeOff className="size-3.5" aria-hidden="true" />
            <span>Hidden (Site-only)</span>
          </span>
        ),
    },
    {
      id: "permissions",
      header: "Schedule & AI",
      cell: ({ row }) => (
        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
          <Eye className="size-3.5 text-primary" aria-hidden="true" />
          <span>{row.original.role === "Viewer" ? "Read-only" : "Full workspace"}</span>
        </span>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-3">
      <PageHeader
        title={t("usersTitle")}
        description={t("usersSubtitle")}
        breadcrumbs={[{ label: tNav("adminGroup") }, { label: tNav("users") }]}
      />
      <DataTable data={users} columns={columns} />
    </div>
  );
}
