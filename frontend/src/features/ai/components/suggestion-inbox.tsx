"use client";

import * as React from "react";
import { useLocale } from "next-intl";
import { Bot, Check, Clock, ShieldCheck, X } from "lucide-react";
import { toast } from "sonner";
import type { AiAttentionItemDto, AiDiffRowDto } from "@/lib/api/contracts";
import type { Locale } from "@/i18n/config";
import { BdiText, StatusChip } from "@/components/data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface DecisionLogItem {
  id: string;
  wbsCode: string;
  summary: string;
  decision: "accepted" | "rejected" | "snoozed" | "dismissed";
  recordedBy: string;
  timestamp: string;
}

export function AiSuggestionInbox({
  initialItems,
  decisionLog,
}: {
  initialItems: AiAttentionItemDto[];
  decisionLog: DecisionLogItem[];
}) {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const [items, setItems] = React.useState<AiAttentionItemDto[]>(initialItems);
  const [localLog, setLocalLog] = React.useState<DecisionLogItem[]>(decisionLog);

  const actOnItem = (item: AiAttentionItemDto, status: AiAttentionItemDto["status"], label: "accepted" | "snoozed" | "dismissed") => {
    setItems((prev) => prev.map((it) => (it.id === item.id ? { ...it, status } : it)));
    setLocalLog((prev) => [
      {
        id: `log-${crypto.randomUUID().slice(0, 8)}`,
        wbsCode: item.projectCode,
        summary: isAr ? item.titleAr : item.titleEn,
        decision: label,
        recordedBy: "Admin User",
        timestamp: "2026-12-02 23:50 UTC",
      },
      ...prev,
    ]);
    toast.success(
      isAr
        ? `تم تسجيل القرار (${label}) في سجل التدقيق.`
        : `Recorded decision (${label}) in AI audit log.`,
    );
  };

  return (
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
      {/* Suggestion Cards */}
      <div className="flex flex-col gap-2.5 lg:col-span-7">
        {items.map((item) => (
          <Card key={item.id}>
            <CardContent className="flex flex-col gap-2.5 p-3.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Badge variant="muted" className="font-mono">
                    <BdiText>{item.projectCode}</BdiText>
                  </Badge>
                  <StatusChip
                    status={
                      item.severity === "critical"
                        ? "critical"
                        : item.severity === "at-risk"
                          ? "at-risk"
                          : "ahead"
                    }
                    label={isAr ? item.categoryLabelAr : item.categoryLabelEn}
                  />
                </div>
                <Badge variant="atRisk">
                  <ShieldCheck className="size-3" aria-hidden="true" />
                  <span>{isAr ? "مقترح استشاري" : "Requires Approval"}</span>
                </Badge>
              </div>

              <p className="text-sm font-semibold text-foreground">
                {isAr ? item.titleAr : item.titleEn}
              </p>
              <p className="text-muted-foreground">
                {isAr ? item.rationaleAr : item.rationaleEn}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2">
                <span className="font-medium text-primary">
                  <BdiText>{isAr ? item.impactLabelAr : item.impactLabelEn}</BdiText>
                </span>
                {item.status === "active" ? (
                  <div className="flex items-center gap-1.5">
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => actOnItem(item, "dismissed", "accepted")}
                    >
                      <Check className="size-3.5" aria-hidden="true" />
                      <span>{isAr ? "اعتماد" : "Approve"}</span>
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => actOnItem(item, "snoozed", "snoozed")}
                    >
                      <Clock className="size-3.5" aria-hidden="true" />
                      <span>{isAr ? "تأجيل" : "Snooze"}</span>
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => actOnItem(item, "dismissed", "dismissed")}
                    >
                      <X className="size-3.5" aria-hidden="true" />
                      <span>{isAr ? "رفض" : "Dismiss"}</span>
                    </Button>
                  </div>
                ) : (
                  <Badge variant="muted">{item.status}</Badge>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Decision Log */}
      <Card className="lg:col-span-5">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-1.5 text-sm">
            <Bot className="size-4 text-primary" aria-hidden="true" />
            <span>{isAr ? "سجل قرارات الذكاء الاصطناعي" : "AI Decision Audit Log"}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2 text-xs">
          {localLog.length === 0 ? (
            <p className="text-muted-foreground">
              {isAr
                ? "لم تُسجل قرارات بعد في هذه الجلسة."
                : "No AI recommendations accepted or rejected yet in this session."}
            </p>
          ) : (
            localLog.map((entry) => (
              <div
                key={entry.id}
                className="flex flex-col gap-1 rounded-sm border border-border bg-muted/20 p-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-semibold text-primary">
                    <BdiText>{entry.wbsCode}</BdiText>
                  </span>
                  <StatusChip
                    status={entry.decision === "accepted" ? "approved" : "draft"}
                    label={entry.decision}
                  />
                </div>
                <p className="font-medium text-foreground">{entry.summary}</p>
                <span className="text-muted-foreground">
                  {entry.recordedBy} • <BdiText>{entry.timestamp}</BdiText>
                </span>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export function mapAppliedRowsToLogs(rows: AiDiffRowDto[], isAr: boolean): DecisionLogItem[] {
  return rows.map((r) => ({
    id: `wbs-${r.id}-${crypto.randomUUID().slice(0, 6)}`,
    wbsCode: r.wbsCode,
    summary: `${isAr ? r.taskNameAr : r.taskNameEn} (${r.baselineDays}d → ${r.proposedDays}d)`,
    decision: "accepted",
    recordedBy: "Admin User",
    timestamp: "2026-12-02 23:55 UTC",
  }));
}
