"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { type ColumnDef } from "@tanstack/react-table";
import type { AuditLogEntryDto } from "@/lib/api/contracts";
import type { Locale } from "@/i18n/config";
import { formatDate } from "@/lib/format";
import { PageHeader } from "@/components/layout";
import { BdiText, DataTable } from "@/components/data";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

export function AuditLogView({ entries }: { entries: AuditLogEntryDto[] }) {
  const t = useTranslations("admin");
  const tNav = useTranslations("nav");
  const locale = useLocale() as Locale;
  const [query, setQuery] = React.useState("");

  const filtered = entries.filter((item) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      item.actorName.toLowerCase().includes(q) ||
      item.module.toLowerCase().includes(q) ||
      item.action.toLowerCase().includes(q) ||
      item.entitySummary.toLowerCase().includes(q)
    );
  });

  const columns: ColumnDef<AuditLogEntryDto>[] = [
    {
      accessorKey: "timestamp",
      header: "Date",
      cell: ({ row }) => (
        <BdiText className="whitespace-nowrap">
          {formatDate(row.original.timestamp, { locale })}
        </BdiText>
      ),
    },
    { accessorKey: "actorName", header: "Actor" },
    {
      accessorKey: "module",
      header: "Module",
      cell: ({ row }) => <Badge variant="muted">{row.original.module}</Badge>,
    },
    { accessorKey: "action", header: "Action" },
    {
      accessorKey: "entitySummary",
      header: "Record",
      cell: ({ row }) => <BdiText className="font-mono">{row.original.entitySummary}</BdiText>,
    },
    { accessorKey: "diffSummary", header: "Diff Summary" },
  ];

  return (
    <div className="flex flex-col gap-3">
      <PageHeader
        title={t("auditTitle")}
        description={t("auditSubtitle")}
        breadcrumbs={[{ label: tNav("adminGroup") }, { label: tNav("audit") }]}
        actions={
          <Input
            type="search"
            aria-label="Filter audit entries"
            placeholder="Filter by actor, module, or record..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-64"
          />
        }
      />
      <DataTable
        data={filtered}
        columns={columns}
        onResetFilters={() => setQuery("")}
      />
    </div>
  );
}
