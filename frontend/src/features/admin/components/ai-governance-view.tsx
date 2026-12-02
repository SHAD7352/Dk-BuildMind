"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Cpu, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout";
import { BdiText, KpiTile, StatusChip } from "@/components/data";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function AiGovernanceView() {
  const t = useTranslations("admin");
  const tNav = useTranslations("nav");
  const [aiEnabled, setAiEnabled] = React.useState(true);
  const [endpointRegion, setEndpointRegion] = React.useState("uae-north");
  const usedTokens = 1_140_000;
  const monthlyQuota = 2_000_000;

  return (
    <div className="flex flex-col gap-3">
      <PageHeader
        title={t("aiTitle")}
        description={t("aiSubtitle")}
        breadcrumbs={[{ label: tNav("adminGroup") }, { label: tNav("aiSettings") }]}
      />

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <KpiTile
          label="Monthly Token Consumption"
          value={
            <BdiText>
              {(usedTokens / 1_000_000).toFixed(2)}M / {(monthlyQuota / 1_000_000).toFixed(1)}M
            </BdiText>
          }
          subtitle="57.0% of organisation quota"
          icon={<Cpu className="size-4" aria-hidden="true" />}
          tone="primary"
        />
        <KpiTile
          label="Human Approval Policy"
          value="Enforced"
          subtitle="Drafts require PM/Planner sign-off"
          icon={<ShieldCheck className="size-4 text-status-on-track" aria-hidden="true" />}
          tone="on-track"
        />
        <KpiTile
          label="AI Status"
          value={
            aiEnabled ? (
              <StatusChip status="on-track" label="Active" />
            ) : (
              <StatusChip status="at-risk" label="Paused by Org Admin" />
            )
          }
          subtitle="Per-organisation kill switch"
          tone={aiEnabled ? "on-track" : "at-risk"}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Residency &amp; Safety Controls</CardTitle>
          <CardDescription>
            Project data remains pinned to the organisation&apos;s selected regional endpoint.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex items-center gap-2.5">
            <Checkbox
              id="ai-org-switch"
              checked={aiEnabled}
              onCheckedChange={(checked) => {
                const next = checked === true;
                setAiEnabled(next);
                toast.success(next ? "AI assistant enabled" : "AI assistant paused for organisation");
              }}
            />
            <Label htmlFor="ai-org-switch" className="cursor-pointer">
              {t("aiEnabledLabel")}
            </Label>
          </div>

          <div className="flex max-w-sm flex-col gap-1.5">
            <Label htmlFor="ai-region-select">{t("aiRegionLabel")}</Label>
            <Select
              value={endpointRegion}
              onValueChange={(val) => {
                setEndpointRegion(val);
                toast.success(`Regional AI endpoint pinned to ${val}`);
              }}
            >
              <SelectTrigger id="ai-region-select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="uae-north">UAE North (Dubai Cell)</SelectItem>
                <SelectItem value="ksa-central">Saudi Arabia Central (Riyadh Cell)</SelectItem>
                <SelectItem value="india-west">India West (Mumbai Cell)</SelectItem>
                <SelectItem value="local-ollama">On-Premise Ollama Endpoint</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
