"use client";

import * as React from "react";
import { useLocale } from "next-intl";
import {
  ArrowRight,
  Bot,
  Check,
  CheckCircle2,
  Edit3,
  FileSpreadsheet,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { toast } from "sonner";
import type { AiDiffRowDto, AiPlanDraftDto, ProjectDto } from "@/lib/api/contracts";
import type { Locale } from "@/i18n/config";
import { formatMoney } from "@/lib/format";
import { BdiText, KpiTile, StatusChip } from "@/components/data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export interface PlanGeneratorWizardProps {
  project: ProjectDto;
  initialDraft: AiPlanDraftDto;
  onDecisionRecorded?: (appliedRows: AiDiffRowDto[]) => void;
}

type DiffFilter = "all" | "critical" | "bottlenecks" | "leadtime";

function getRegionalCodeStandard(countryCode: ProjectDto["countryCode"]): string {
  if (countryCode === "AE") return "Dubai Municipality / Abu Dhabi Building Code";
  if (countryCode === "SA") return "Saudi Building Code (SBC 201 / 304)";
  if (countryCode === "KW") return "Kuwait Municipality / MPW Specs";
  if (countryCode === "IN") return "IS 456 / CPWD Norms";
  return "GCC Regional Engineering Standards";
}

const SYNTHESIS_STAGES = [
  { id: "ctx", en: "Context Retrieval & Regional Calendar Rules", ar: "استرجاع السياق وقواعد التقويم الإقليمي" },
  { id: "boq", en: "BOQ Quantity & Trade Schema Mapping", ar: "مطابقة جدول الكميات والحرف" },
  { id: "cpm", en: "CPM Dependency Validation & Float Check", ar: "التحقق من المسار الحرج والسماحية" },
  { id: "lvl", en: "Crew Leveling & Precedence Optimization", ar: "تسوية العمالة وتحسين التداخل" },
];

export function PlanGeneratorWizard({
  project,
  initialDraft,
  onDecisionRecorded,
}: PlanGeneratorWizardProps) {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";

  const [step, setStep] = React.useState<1 | 2 | 3>(1);
  const [brief, setBrief] = React.useState(
    isAr
      ? "ضغط الجدول الزمني للأعمال الإنشائية والكهروميكانيكية مع مراعاة تقويم العمل الإقليمي وتجنب ذروة الرافعة."
      : "Recover 3 weeks on tower superstructure & MEP risers while respecting regional WorkCalendar limits and single crane hook capacity.",
  );
  const [targetHandover, setTargetHandover] = React.useState(
    project.targetFinishDate.slice(0, 10),
  );
  const [boqSample, setBoqSample] = React.useState(
    "03-100\tRCC Core & Slabs\tm3\t28500\n08-400\tUnitized Curtain Wall\tsqm\t42000\n15-100\tMEP Risers\tlot\t1",
  );
  const [synthesisProgress, setSynthesisProgress] = React.useState(0);
  const [rows, setRows] = React.useState<AiDiffRowDto[]>(initialDraft.rows);
  const [editingRowId, setEditingRowId] = React.useState<string | null>(null);
  const [diffFilter, setDiffFilter] = React.useState<DiffFilter>("all");
  const [appliedFinalized, setAppliedFinalized] = React.useState(false);

  const regionalStandard = getRegionalCodeStandard(project.countryCode);

  const startSynthesis = () => {
    setStep(2);
    setSynthesisProgress(25);
    setTimeout(() => setSynthesisProgress(55), 180);
    setTimeout(() => setSynthesisProgress(85), 360);
    setTimeout(() => {
      setSynthesisProgress(100);
      setStep(3);
    }, 550);
  };

  const setRowDecision = (rowId: string, decision: AiDiffRowDto["decision"]) => {
    setRows((prev) => prev.map((r) => (r.id === rowId ? { ...r, decision } : r)));
  };

  const updateRowProposedDays = (rowId: string, days: number) => {
    setRows((prev) =>
      prev.map((r) =>
        r.id === rowId ? { ...r, proposedDays: Math.max(1, days), decision: "accepted" } : r,
      ),
    );
  };

  const filteredRows = React.useMemo(() => {
    if (diffFilter === "critical") return rows.filter((r) => r.confidencePct >= 90);
    if (diffFilter === "bottlenecks") return rows.filter((r) => r.proposedDays < r.baselineDays);
    if (diffFilter === "leadtime") return rows.filter((r) => r.wbsCode.startsWith("3.") || r.wbsCode.startsWith("4."));
    return rows;
  }, [diffFilter, rows]);

  const acceptedCount = rows.filter((r) => r.decision === "accepted").length;
  const rejectedCount = rows.filter((r) => r.decision === "rejected").length;
  const daysSavedTotal = rows
    .filter((r) => r.decision !== "rejected")
    .reduce((acc, r) => acc + Math.max(0, r.baselineDays - r.proposedDays), 0);

  const handleApplyChanges = () => {
    const accepted = rows.filter((r) => r.decision === "accepted");
    if (accepted.length === 0) {
      toast.error(
        isAr
          ? "يرجى قبول تعديل واحد على الأقل قبل التطبيق."
          : "Accept at least one proposed schedule adjustment before applying.",
      );
      return;
    }
    setAppliedFinalized(true);
    onDecisionRecorded?.(accepted);
    toast.success(
      isAr
        ? `تم تطبيق ${accepted.length} تعديلاً على مسودة الجدول.`
        : `Applied ${accepted.length} human-approved AI edits to WBS draft.`,
    );
  };

  return (
    <div className="relative flex flex-col gap-4 pb-24">
      {/* Stepper Header + Explicit Human-in-the-Loop Badge */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-border bg-card px-3 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { num: 1, en: "01 Brief & BOQ Ingestion", ar: "01 الملخص وجدول الكميات" },
            { num: 2, en: "02 Synthesis & Leveling", ar: "02 التحليل والموازنة" },
            { num: 3, en: "03 Schedule Diff & Approval", ar: "03 مقارنة الفروقات والاعتماد" },
          ].map((s) => (
            <button
              key={s.num}
              type="button"
              onClick={() => {
                if (s.num !== 2) setStep(s.num as 1 | 3);
              }}
              className={cn(
                "rounded-xs border px-2.5 py-1 text-xs font-semibold transition-colors",
                step === s.num
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-muted/40 text-muted-foreground hover:text-foreground",
              )}
            >
              {isAr ? s.ar : s.en}
            </button>
          ))}
        </div>

        <Badge variant="atRisk" className="whitespace-nowrap">
          <ShieldCheck className="size-3.5 shrink-0" aria-hidden="true" />
          <span>
            {isAr
              ? "اقتراح ذكاء اصطناعي · يتطلب موافقة بشرية"
              : "AI Suggestion · Requires Human Approval"}
          </span>
        </Badge>
      </div>

      {/* STEP 01: Brief & BOQ Ingestion */}
      {step === 1 ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <FileSpreadsheet className="size-4 text-primary" aria-hidden="true" />
              <span>
                {isAr
                  ? "الخطوة 01: معلمات التخطيط واستيراد BOQ"
                  : "Step 01 — Project Brief & BOQ Column Mapping"}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 text-xs">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <div className="flex flex-col gap-1 md:col-span-2">
                <Label htmlFor="ai-brief">
                  {isAr ? "الهدف الهندسي والتوجيهات" : "Optimization Objective & Constraints"}
                </Label>
                <Textarea
                  id="ai-brief"
                  dir="auto"
                  rows={3}
                  value={brief}
                  onChange={(e) => setBrief(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-2">
                <div className="flex flex-col gap-1">
                  <Label htmlFor="ai-handover">
                    {isAr ? "تاريخ التسليم المستهدف" : "Target Handover Date"}
                  </Label>
                  <Input
                    id="ai-handover"
                    type="date"
                    value={targetHandover}
                    onChange={(e) => setTargetHandover(e.target.value)}
                  />
                </div>
                <div className="rounded-sm border border-border bg-muted/30 p-2.5">
                  <span className="text-muted-foreground">
                    {isAr ? "المعيار الإقليمي المطبق:" : "Regional Code Context:"}
                  </span>
                  <p className="mt-0.5 font-semibold text-foreground">{regionalStandard}</p>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="ai-boq">
                {isAr
                  ? "معاينة BOQ (صيغة CSV / TSV: الكود | الوصف | الوحدة | الكمية)"
                  : "BOQ Input Preview (Tab-separated: Cost Code | Scope | Unit | Qty)"}
              </Label>
              <Textarea
                id="ai-boq"
                rows={4}
                className="font-mono text-xs"
                value={boqSample}
                onChange={(e) => setBoqSample(e.target.value)}
              />
            </div>

            <div className="flex items-center justify-end gap-2">
              <Button type="button" onClick={startSynthesis}>
                <Sparkles className="size-4" aria-hidden="true" />
                <span>
                  {isAr ? "تشغيل محرك التوليد والتحقق CPM" : "Synthesize Schedule & Run CPM Check"}
                </span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {/* STEP 02: Simulated Staged Synthesis Progress */}
      {step === 2 ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Bot className="size-4 text-primary" aria-hidden="true" />
              <span>
                {isAr
                  ? "الخطوة 02: جاري التحليل وموازنة الموارد..."
                  : "Step 02 — Synthesizing Precedence & Leveling Crews"}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 text-xs">
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full bg-primary transition-all duration-200"
                style={{ width: `${synthesisProgress}%` }}
              />
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {SYNTHESIS_STAGES.map((st, idx) => {
                const done = synthesisProgress >= (idx + 1) * 25;
                return (
                  <div
                    key={st.id}
                    className={cn(
                      "flex items-center gap-2 rounded-sm border p-2.5",
                      done ? "border-status-on-track/50 bg-status-on-track/10" : "border-border",
                    )}
                  >
                    <CheckCircle2
                      className={cn(
                        "size-4 shrink-0",
                        done ? "text-status-on-track" : "text-muted-foreground",
                      )}
                      aria-hidden="true"
                    />
                    <span className="font-medium text-foreground">
                      {isAr ? st.ar : st.en}
                    </span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      ) : null}

      {/* STEP 03: Rich Diff & Reconciliation Screen (Fixes Stitch Clipping & Logical CSS) */}
      {step === 3 ? (
        <div className="flex flex-col gap-3 scroll-pb-24">
          {/* 4 Summary Tiles */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <KpiTile
              label={isAr ? "المدة الأساسية" : "Manual Baseline"}
              value={`${initialDraft.baselineTotalDays}d`}
              subtitle={regionalStandard}
              tone="default"
            />
            <KpiTile
              label={isAr ? "المدة المقترحة بالذكاء الاصطناعي" : "AI Synthesized Span"}
              value={`${initialDraft.baselineTotalDays - daysSavedTotal}d`}
              subtitle={`-${daysSavedTotal}d net savings`}
              tone="primary"
            />
            <KpiTile
              label={isAr ? "الوفر المقدر في المصاريف" : "Estimated Savings"}
              value={
                <BdiText>
                  {formatMoney(initialDraft.estimatedSavingsAmount, project.currencyCode, {
                    compact: true,
                    locale,
                  })}
                </BdiText>
              }
              subtitle={
                <BdiText>
                  {formatMoney(initialDraft.estimatedSavingsAmount, project.currencyCode, { locale })}
                </BdiText>
              }
              tone="on-track"
            />
            <KpiTile
              label={isAr ? "ثقة النموذج" : "Plan Confidence"}
              value={`${initialDraft.confidencePct}%`}
              subtitle={`${acceptedCount} ${isAr ? "مقبول" : "accepted"} · ${rejectedCount} ${isAr ? "مرفوض" : "rejected"}`}
              tone="at-risk"
            />
          </div>

          {/* Side-by-Side Comparison with Logical ms-4 / ms-8 Overlap Cards */}
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">
                  {isAr ? "التسلسل اليدوي الحالي (خط الأساس)" : "Manual Baseline Sequence"}
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-2 text-xs">
                <div className="w-3/4 rounded-xs border border-border bg-muted/50 px-2.5 py-1.5">
                  03-100 RCC Slab Pour (Sequential)
                </div>
                <div className="ms-4 w-3/4 rounded-xs border border-border bg-muted/50 px-2.5 py-1.5">
                  15-100 MEP Risers Rough-In (Waits for 100%)
                </div>
                <div className="ms-8 w-3/4 rounded-xs border border-border bg-muted/50 px-2.5 py-1.5">
                  09-200 Facade Plaster & Paint
                </div>
              </CardContent>
            </Card>

            <Card className="border-primary/40">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center justify-between text-sm">
                  <span>
                    {isAr ? "التداخل المقترح (Fast-Track + موازنة)" : "AI Synthesized Overlap & Leveling"}
                  </span>
                  <Badge variant="muted">{isAr ? "مسودة" : "Draft Preview"}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-2 text-xs">
                <div className="w-3/4 rounded-xs border border-primary/40 bg-primary/10 px-2.5 py-1.5 font-medium">
                  03-100 Accelerated Boom + M45 Cure (-3d)
                </div>
                <div className="ms-4 w-3/4 rounded-xs border border-status-on-track/40 bg-status-on-track/10 px-2.5 py-1.5 font-medium">
                  15-100 Pre-Fab MEP Spools (SS +4d overlap, -8d)
                </div>
                <div className="ms-8 w-3/4 rounded-xs border border-primary/40 bg-primary/10 px-2.5 py-1.5 font-medium">
                  09-200 6x Suspended Cradles (-5d)
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: "all", en: "All Proposed", ar: "كل المقترحات" },
                  { id: "critical", en: "Critical Path", ar: "المسار الحرج" },
                  { id: "bottlenecks", en: "Resource Bottlenecks", ar: "اختناق الموارد" },
                  { id: "leadtime", en: "Supply Lead Times", ar: "مهل التوريد" },
                ] as Array<{ id: DiffFilter; en: string; ar: string }>
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setDiffFilter(tab.id)}
                  className={cn(
                    "rounded-xs border px-2.5 py-1 text-xs font-medium",
                    diffFilter === tab.id
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-muted-foreground hover:text-foreground",
                  )}
                >
                  {isAr ? tab.ar : tab.en}
                </button>
              ))}
            </div>
            {appliedFinalized ? (
              <StatusChip
                status="approved"
                label={isAr ? "تم اعتماد التعديلات" : "Human Approval Recorded"}
              />
            ) : null}
          </div>

          {/* Non-Clipped WBS Reconciliation Table */}
          <div className="min-w-0 overflow-x-auto rounded-sm border border-border bg-card">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border bg-muted/50 text-muted-foreground">
                  <th className="px-3 py-2 text-start">{isAr ? "WBS والنشاط" : "WBS & Activity"}</th>
                  <th className="px-3 py-2 text-end">{isAr ? "الأساس" : "Baseline"}</th>
                  <th className="px-3 py-2 text-end">{isAr ? "المقترح" : "Proposed"}</th>
                  <th className="px-3 py-2 text-start">{isAr ? "الثقة" : "Confidence"}</th>
                  <th className="px-3 py-2 text-start">{isAr ? "الأساس الهندسي" : "Rationale"}</th>
                  <th className="px-3 py-2 text-end">{isAr ? "إجراء المراجعة" : "Reconciliation Action"}</th>
                </tr>
              </thead>
              <tbody>
                {filteredRows.map((row) => {
                  const isEditing = editingRowId === row.id;
                  return (
                    <tr key={row.id} className="border-b border-border/60 hover:bg-muted/30">
                      <td className="px-3 py-2.5">
                        <div className="flex flex-col">
                          <span className="font-mono font-semibold text-primary">
                            <BdiText>{row.wbsCode}</BdiText>
                          </span>
                          <span className="font-medium text-foreground">
                            {isAr ? row.taskNameAr : row.taskNameEn}
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-2.5 text-end font-mono tabular-nums">
                        {row.baselineDays}d
                      </td>
                      <td className="px-3 py-2.5 text-end font-mono font-semibold tabular-nums">
                        {isEditing ? (
                          <Input
                            type="number"
                            min={1}
                            value={row.proposedDays}
                            onChange={(e) =>
                              updateRowProposedDays(row.id, Number(e.target.value) || 1)
                            }
                            onBlur={() => setEditingRowId(null)}
                            className="ms-auto h-7 w-16 text-end text-xs"
                            aria-label={`Edit duration for ${row.wbsCode}`}
                          />
                        ) : (
                          <span className="text-primary">{row.proposedDays}d</span>
                        )}
                      </td>
                      <td className="px-3 py-2.5">
                        <StatusChip
                          status={row.confidencePct >= 90 ? "on-track" : "at-risk"}
                          label={`${row.confidencePct}%`}
                        />
                      </td>
                      <td className="max-w-xs px-3 py-2.5 text-muted-foreground">
                        {isAr ? row.impactNoteAr : row.impactNoteEn}
                      </td>
                      <td className="px-3 py-2.5 text-end">
                        <div className="inline-flex items-center gap-1 whitespace-nowrap">
                          <Button
                            type="button"
                            size="sm"
                            variant={row.decision === "accepted" ? "default" : "outline"}
                            onClick={() => setRowDecision(row.id, "accepted")}
                            aria-label={`Accept ${row.wbsCode}`}
                          >
                            <Check className="size-3.5" aria-hidden="true" />
                            <span>{isAr ? "قبول" : "Accept"}</span>
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              setEditingRowId(isEditing ? null : row.id)
                            }
                            aria-label={`Edit ${row.wbsCode}`}
                          >
                            <Edit3 className="size-3.5" aria-hidden="true" />
                            <span>{isAr ? "تعديل" : "Edit"}</span>
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant={row.decision === "rejected" ? "destructive" : "ghost"}
                            onClick={() => setRowDecision(row.id, "rejected")}
                            aria-label={`Reject ${row.wbsCode}`}
                          >
                            <X className="size-3.5" aria-hidden="true" />
                            <span>{isAr ? "رفض" : "Reject"}</span>
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Sticky Bottom Reconciliation Dock (Focus-safe) */}
          <div className="sticky bottom-2 z-20 flex flex-wrap items-center justify-between gap-2 rounded-sm border border-border bg-card/95 px-3 py-2.5 shadow-md backdrop-blur-xs">
            <span className="text-xs font-medium text-muted-foreground tabular-nums">
              {isAr
                ? `المعتمد للتطبيق: ${acceptedCount} من ${rows.length} بنود`
                : `Ready to apply: ${acceptedCount} of ${rows.length} proposed edits`}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  setRows(initialDraft.rows);
                  setAppliedFinalized(false);
                }}
              >
                <RotateCcw className="size-3.5" aria-hidden="true" />
                <span>{isAr ? "تجاهل" : "Discard"}</span>
              </Button>
              <Button type="button" size="sm" variant="outline" onClick={() => setStep(1)}>
                {isAr ? "تعديل وإعادة تشغيل" : "Edit & Re-run"}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  toast.info(
                    isAr
                      ? "تم تصدير مقارنة الفروقات (محاكاة)"
                      : "Diff comparison exported (mock preview)",
                  )
                }
              >
                {isAr ? "تصدير الفروقات" : "Export Diff"}
              </Button>
              <Button type="button" size="sm" onClick={handleApplyChanges}>
                <CheckCircle2 className="size-3.5" aria-hidden="true" />
                <span>{isAr ? "تطبيق التعديلات المعتمدة" : "Apply Accepted Changes"}</span>
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
