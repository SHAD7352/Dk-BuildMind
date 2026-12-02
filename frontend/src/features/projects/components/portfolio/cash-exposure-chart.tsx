"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { CashExposurePointDto } from "@/lib/api/contracts";
import type { CurrencyCode } from "@/lib/format/currencies";
import type { Locale } from "@/i18n/config";
import { formatMoney } from "@/lib/format";
import { ChartContainer } from "@/components/charts";
import { BdiText } from "@/components/data";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export function CashExposureChart({
  data,
  currencyCode,
}: {
  data: CashExposurePointDto[];
  currencyCode: CurrencyCode;
}) {
  const t = useTranslations("portfolio");
  const tCommon = useTranslations("common");
  const locale = useLocale() as Locale;

  const series = [
    {
      key: "plannedPv",
      label: tCommon("planned"),
      lineStyle: "dashed" as const,
      colorClassName: "border-chart-planned bg-chart-planned",
    },
    {
      key: "certifiedBilling",
      label: "Certified Billing",
      lineStyle: "solid" as const,
      colorClassName: "bg-chart-earned",
    },
    {
      key: "actualCollected",
      label: "Actual Collected",
      lineStyle: "dotted" as const,
      colorClassName: "border-chart-actual bg-chart-actual",
    },
  ];

  const tableFallback = (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Month</TableHead>
          <TableHead className="text-end">Planned PV</TableHead>
          <TableHead className="text-end">Certified Billing</TableHead>
          <TableHead className="text-end">Actual Collected</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.map((pt) => (
          <TableRow key={pt.month}>
            <TableCell>{pt.month}</TableCell>
            <TableCell className="text-end tabular-nums">
              <BdiText>{formatMoney(pt.plannedPv, currencyCode, { locale, compact: true })}</BdiText>
            </TableCell>
            <TableCell className="text-end tabular-nums">
              <BdiText>
                {formatMoney(pt.certifiedBilling, currencyCode, { locale, compact: true })}
              </BdiText>
            </TableCell>
            <TableCell className="text-end tabular-nums">
              <BdiText>
                {formatMoney(pt.actualCollected, currencyCode, { locale, compact: true })}
              </BdiText>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );

  return (
    <ChartContainer
      title={t("cashTitle")}
      description={t("cashSubtitle")}
      series={series}
      tableFallback={tableFallback}
      showTableLabel={tCommon("showDataTable")}
      hideTableLabel={tCommon("hideDataTable")}
    >
      <div className="h-64 w-full" dir="ltr">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 16, left: 8, bottom: 4 }}>
            <CartesianGrid stroke="var(--color-chart-grid)" strokeDasharray="3 3" />
            <XAxis dataKey="month" tick={{ fontSize: 12, fill: "var(--color-muted-foreground)" }} />
            <YAxis
              tick={{ fontSize: 12, fill: "var(--color-muted-foreground)" }}
              tickFormatter={(v: number) => formatMoney(v, currencyCode, { compact: true })}
              width={86}
            />
            <Tooltip
              formatter={(value) =>
                formatMoney(Number(value ?? 0), currencyCode, { locale, compact: true })
              }
              contentStyle={{
                backgroundColor: "var(--color-popover)",
                borderColor: "var(--color-border-strong)",
                fontSize: "12px",
              }}
            />
            <Line
              type="monotone"
              dataKey="plannedPv"
              stroke="var(--color-chart-planned)"
              strokeWidth={2}
              strokeDasharray="6 3"
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="certifiedBilling"
              stroke="var(--color-chart-earned)"
              strokeWidth={2.5}
              dot={{ r: 3 }}
            />
            <Line
              type="monotone"
              dataKey="actualCollected"
              stroke="var(--color-chart-actual)"
              strokeWidth={2}
              strokeDasharray="2 3"
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </ChartContainer>
  );
}
