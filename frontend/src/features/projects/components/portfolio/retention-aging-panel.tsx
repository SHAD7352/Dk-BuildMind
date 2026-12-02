"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { Landmark } from "lucide-react";
import type { RetentionBucketDto } from "@/lib/api/contracts";
import type { Locale } from "@/i18n/config";
import { formatMoney } from "@/lib/format";
import { BdiText } from "@/components/data";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function RetentionAgingPanel({ buckets }: { buckets: RetentionBucketDto[] }) {
  const t = useTranslations("portfolio");
  const locale = useLocale() as Locale;
  const total = buckets.reduce((acc, b) => acc + b.amountInBase, 0);
  const baseCurrency = buckets[0]?.currencyCode ?? "AED";

  return (
    <Card className="flex flex-col justify-between">
      <CardHeader className="flex flex-row items-center justify-between gap-2">
        <div>
          <CardTitle>{t("retentionTitle")}</CardTitle>
          <CardDescription>Uncertified &amp; held subcontractor retention</CardDescription>
        </div>
        <Landmark className="size-4 text-primary" aria-hidden="true" />
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="rounded-sm border border-border bg-muted/40 p-3">
          <div className="text-xs text-muted-foreground">Total Held Retention</div>
          <div className="mt-1 text-xl font-bold text-foreground tabular-nums">
            <BdiText>{formatMoney(total, baseCurrency, { locale })}</BdiText>
          </div>
        </div>

        <div className="flex flex-col divide-y divide-border">
          {buckets.map((bucket) => (
            <div
              key={bucket.labelEn}
              className="flex items-center justify-between gap-2 py-2 text-xs"
            >
              <span className="text-muted-foreground">
                {locale === "ar" ? bucket.labelAr : bucket.labelEn}
              </span>
              <span className="font-semibold text-foreground tabular-nums">
                <BdiText>
                  {formatMoney(bucket.amountInBase, bucket.currencyCode, { locale })}
                </BdiText>
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
