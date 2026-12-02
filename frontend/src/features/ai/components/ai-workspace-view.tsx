"use client";

import * as React from "react";
import { useLocale } from "next-intl";
import { Bot } from "lucide-react";
import type {
  AiAttentionItemDto,
  AiDiffRowDto,
  AiPlanDraftDto,
  ProjectDto,
} from "@/lib/api/contracts";
import type { Locale } from "@/i18n/config";
import { useUiStore } from "@/stores/ui-store";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PlanGeneratorWizard } from "./plan-wizard";
import {
  AiSuggestionInbox,
  mapAppliedRowsToLogs,
  type DecisionLogItem,
} from "./suggestion-inbox";

export function AiWorkspaceView({
  project,
  planDraft,
  attentionItems,
}: {
  project: ProjectDto;
  planDraft: AiPlanDraftDto;
  attentionItems: AiAttentionItemDto[];
}) {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const setAiDrawerOpen = useUiStore((s) => s.setAiDrawerOpen);
  const [decisionLog, setDecisionLog] = React.useState<DecisionLogItem[]>([]);

  const handleDecisionRecorded = (rows: AiDiffRowDto[]) => {
    setDecisionLog((prev) => [...mapAppliedRowsToLogs(rows, isAr), ...prev]);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-foreground">
            {isAr ? "مختبر تخطيط الذكاء الاصطناعي" : "AI Construction Planning Suite"}
          </h2>
          <p className="text-xs text-muted-foreground">
            {isAr
              ? "مقترحات مجدولة بالذكاء الاصطناعي وتوصيات قابلة للتدقيق البشري."
              : "BOQ synthesis wizard, cited assistant, and human-in-the-loop decision audit log."}
          </p>
        </div>

        <Button type="button" size="sm" variant="outline" onClick={() => setAiDrawerOpen(true)}>
          <Bot className="size-4" aria-hidden="true" />
          <span>{isAr ? "فتح المساعد الذكي" : "Open AI Copilot Drawer"}</span>
        </Button>
      </div>

      <Tabs defaultValue="wizard">
        <TabsList>
          <TabsTrigger value="wizard">
            {isAr ? "معالج توليد الخطة (3 خطوات)" : "Plan Generator Wizard"}
          </TabsTrigger>
          <TabsTrigger value="inbox">
            {isAr ? "صندوق المقترحات والسجل" : "Suggestion Inbox & Decision Log"} (
            {attentionItems.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="wizard" className="mt-3">
          <PlanGeneratorWizard
            project={project}
            initialDraft={planDraft}
            onDecisionRecorded={handleDecisionRecorded}
          />
        </TabsContent>

        <TabsContent value="inbox" className="mt-3">
          <AiSuggestionInbox initialItems={attentionItems} decisionLog={decisionLog} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
