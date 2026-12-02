"use client";

import * as React from "react";
import { ArrowLeftRight, FileCheck2, RotateCcw } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type {
  ActualCostDto,
  BudgetLineDto,
  CostCodeDto,
} from "@/lib/api/contracts";
import type { CurrencyCode } from "@/lib/format";
import { formatDate, formatMoney } from "@/lib/format";
import { getTerminology } from "@/i18n/terminology";
import type { CountryCode } from "@/lib/format/currencies";
import { BdiText, PlannedProgressBar, StatusChip } from "@/components/data";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

export interface CostDetailDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  costCode: CostCodeDto | null;
  budgetLine: BudgetLineDto | null;
  transactions: ActualCostDto[];
  currencyCode: CurrencyCode;
  countryCode: CountryCode;
  timeZoneId: string;
  locale: Locale;
}

export function CostDetailDrawer({
  open,
  onOpenChange,
  costCode,
  budgetLine,
  transactions,
  currencyCode,
  countryCode,
  timeZoneId,
  locale,
}: CostDetailDrawerProps) {
  const isAr = locale === "ar";
  const terms = getTerminology(countryCode, locale);

  if (!costCode || !budgetLine) {
    return null;
  }

  const variance = budgetLine.plannedToDate - budgetLine.actualAmount;
  const spentPct =
    budgetLine.currentBudget > 0
      ? (budgetLine.actualAmount / budgetLine.currentBudget) * 100
      : 0;
  const plannedPct =
    budgetLine.currentBudget > 0
      ? (budgetLine.plannedToDate / budgetLine.currentBudget) * 100
      : 0;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="end" className="w-full overflow-y-auto sm:max-w-lg">
        <SheetHeader className="border-b border-border pb-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="muted" className="font-mono">
              <BdiText>{costCode.code}</BdiText>
            </Badge>
            <StatusChip
              status={variance < 0 ? "critical" : "on-track"}
              label={
                variance < 0
                  ? isAr
                    ? "تجاوز تكلفة"
                    : "Overrun"
                  : isAr
                    ? "ضمن الميزانية"
                    : "Under Budget"
              }
            />
          </div>
          <SheetTitle className="text-base">
            {isAr ? costCode.nameAr : costCode.nameEn}
          </SheetTitle>
          <SheetDescription>
            {isAr
              ? "تفاصيل الالتزامات والقيود المحاسبية متعددة العملات والقيود العكسية"
              : "Commitment drill-through, multi-currency FX postings, tax, and immutable reversals"}
          </SheetDescription>
        </SheetHeader>

        <div className="flex flex-col gap-4 p-4 text-xs">
          {/* Summary KPI Grid */}
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-sm border border-border p-2.5">
              <p className="text-muted-foreground">
                {isAr ? "الميزانية المعتمدة" : "Current Budget"}
              </p>
              <p className="mt-0.5 font-semibold tabular-nums">
                <BdiText>
                  {formatMoney(budgetLine.currentBudget, currencyCode, { locale })}
                </BdiText>
              </p>
            </div>
            <div className="rounded-sm border border-border p-2.5">
              <p className="text-muted-foreground">
                {isAr ? "الالتزامات" : "Committed"}
              </p>
              <p className="mt-0.5 font-semibold tabular-nums">
                <BdiText>
                  {formatMoney(budgetLine.committedAmount, currencyCode, { locale })}
                </BdiText>
              </p>
            </div>
            <div className="rounded-sm border border-border p-2.5">
              <p className="text-muted-foreground">
                {isAr ? "المصروف الفعلي المعتمد" : `Certified (${terms.progressCertificateShort})`}
              </p>
              <p className="mt-0.5 font-semibold tabular-nums">
                <BdiText>
                  {formatMoney(budgetLine.actualAmount, currencyCode, { locale })}
                </BdiText>
              </p>
            </div>
            <div className="rounded-sm border border-border p-2.5">
              <p className="text-muted-foreground">
                {isAr ? "الانحراف (مخطط - فعلي)" : "Variance (Plan - Actual)"}
              </p>
              <p
                className={
                  variance < 0
                    ? "mt-0.5 font-semibold text-status-critical tabular-nums"
                    : "mt-0.5 font-semibold text-status-on-track tabular-nums"
                }
              >
                <BdiText>
                  {formatMoney(variance, currencyCode, { locale, showSign: true })}
                </BdiText>
              </p>
            </div>
          </div>

          {/* Signature Planned-vs-Actual Consumption Bar */}
          <div className="rounded-sm border border-border p-3">
            <PlannedProgressBar
              actualPct={spentPct}
              plannedPct={plannedPct}
              plannedLabel={isAr ? "المخطط حتى تاريخه" : "Planned Spend"}
              actualLabel={isAr ? "المصروف الفعلي" : "Actual Spend"}
            />
          </div>

          <Separator />

          {/* Multi-Currency Transactions */}
          <div className="flex flex-col gap-2">
            <h4 className="flex items-center gap-1.5 font-semibold text-foreground">
              <FileCheck2 className="size-4 text-primary" aria-hidden="true" />
              <span>
                {isAr ? "القيود الفعلية وسجل العملات" : "Posted Ledger Entries & FX"}
              </span>
            </h4>

            {transactions.length === 0 ? (
              <p className="rounded-sm border border-dashed border-border p-3 text-muted-foreground">
                {isAr
                  ? "لا توجد قيود تفصيلية مسجلة لهذا البند بعد في بيانات المحاكاة."
                  : "No granular multi-currency ledger entries recorded under this cost code in this fixture."}
              </p>
            ) : (
              <div className="flex flex-col gap-2">
                {transactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="flex flex-col gap-1.5 rounded-sm border border-border bg-muted/20 p-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono font-semibold text-foreground">
                        <BdiText>{tx.referenceNo}</BdiText>
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {tx.isReversal ? (
                          <Badge variant="atRisk" className="whitespace-nowrap">
                            <RotateCcw className="size-3" aria-hidden="true" />
                            <span>
                              {isAr ? "قيد عكسي غير قابل للتعديل" : "Immutable Reversal"}
                            </span>
                          </Badge>
                        ) : null}
                        <Badge variant="muted" className="font-mono">
                          <BdiText>{tx.taxCode}</BdiText>
                        </Badge>
                      </div>
                    </div>

                    <p className="font-medium text-foreground">
                      {isAr ? tx.descriptionAr : tx.descriptionEn}
                    </p>
                    <p className="text-muted-foreground">
                      {tx.vendorName} •{" "}
                      <BdiText>
                        {formatDate(tx.postedDate, { locale, timeZone: timeZoneId })}
                      </BdiText>
                    </p>

                    <div className="mt-1 grid grid-cols-2 gap-2 border-t border-border/60 pt-2">
                      <div>
                        <span className="text-muted-foreground">
                          {isAr ? "مبلغ المعاملة:" : "Transaction Amount:"}
                        </span>
                        <div className="font-semibold tabular-nums">
                          <BdiText>
                            {formatMoney(tx.transactionAmount, tx.transactionCurrency, {
                              locale,
                              showSign: tx.isReversal,
                            })}
                          </BdiText>
                        </div>
                      </div>
                      <div className="text-end">
                        <span className="text-muted-foreground">
                          {isAr ? "ب عملة المشروع:" : `Base (${currencyCode}):`}
                        </span>
                        <div className="font-semibold tabular-nums">
                          <BdiText>
                            {formatMoney(tx.baseAmount, currencyCode, {
                              locale,
                              showSign: tx.isReversal,
                            })}
                          </BdiText>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <ArrowLeftRight className="size-3" aria-hidden="true" />
                        <span>
                          FX <BdiText>{tx.exchangeRate}</BdiText> ({formatDate(tx.rateDate, { locale })})
                        </span>
                      </span>
                      <span className="tabular-nums">
                        {terms.taxName}:{" "}
                        <BdiText>
                          {formatMoney(tx.taxAmount, currencyCode, { locale })}
                        </BdiText>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
