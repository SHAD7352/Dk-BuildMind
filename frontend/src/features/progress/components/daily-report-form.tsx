"use client";

import * as React from "react";
import { useLocale } from "next-intl";
import {
  Camera,
  CheckCircle2,
  CloudOff,
  RefreshCw,
  Send,
  Users,
  Wifi,
  WifiOff,
} from "lucide-react";
import { toast } from "sonner";
import type {
  DailySiteReportDto,
  ProjectDto,
  WbsTaskDto,
} from "@/lib/api/contracts";
import type { Locale } from "@/i18n/config";
import { formatDate } from "@/lib/format";
import {
  enqueueOfflineDpr,
  flushProjectOfflineDpr,
  getOfflineDprRawSnapshot,
  subscribeOfflineDprQueue,
  type QueuedDprItem,
} from "../lib/offline-queue";
import { BdiText, PlannedProgressBar, StatusChip } from "@/components/data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export interface DailySiteReportFormProps {
  project: ProjectDto;
  initialReports: DailySiteReportDto[];
  leafTasks: WbsTaskDto[];
}

function buildDprPayload(params: {
  projectId: string;
  reportDate: string;
  weather: string;
  headcount: number;
  summary: string;
  shift: "Day" | "Night" | "Split";
  hindranceNotes: string;
  photoName: string;
  photoAlt: string;
  offline: boolean;
}): QueuedDprItem {
  const report: DailySiteReportDto = {
    id: `dsr-${crypto.randomUUID().slice(0, 8)}`,
    projectId: params.projectId,
    reportDate: params.reportDate,
    weatherEn: `${params.shift} Shift · ${params.weather}`,
    weatherAr: `${params.shift} · ${params.weather}`,
    headcount: params.headcount,
    summaryEn: params.summary.trim(),
    summaryAr: params.summary.trim(),
    submittedBy: "Site Engineer (Mobile)",
    syncStatus: params.offline ? "PendingSync" : "Synced",
  };
  return {
    report,
    shift: params.shift,
    hindranceNotes: params.hindranceNotes.trim(),
    photo: params.photoName
      ? {
          fileName: params.photoName,
          altCaption: params.photoAlt.trim(),
          sizeLabel: "1.8 MB",
        }
      : null,
  };
}

export function DailySiteReportForm({
  project,
  initialReports,
  leafTasks,
}: DailySiteReportFormProps) {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";

  const [reports, setReports] = React.useState<DailySiteReportDto[]>(initialReports);
  const rawQueueSnapshot = React.useSyncExternalStore(
    subscribeOfflineDprQueue,
    getOfflineDprRawSnapshot,
    () => "[]",
  );
  const queued = React.useMemo<QueuedDprItem[]>(() => {
    try {
      const parsed = JSON.parse(rawQueueSnapshot) as QueuedDprItem[];
      return Array.isArray(parsed)
        ? parsed.filter((i) => i.report.projectId === project.id)
        : [];
    } catch {
      return [];
    }
  }, [project.id, rawQueueSnapshot]);
  const [simulateOffline, setSimulateOffline] = React.useState(false);

  const [reportDate, setReportDate] = React.useState("2026-12-02");
  const [shift, setShift] = React.useState<"Day" | "Night" | "Split">("Day");
  const [weather, setWeather] = React.useState("28°C Clear — Good site access");
  const [headcount, setHeadcount] = React.useState("185");
  const [summary, setSummary] = React.useState("");
  const [hindranceNotes, setHindranceNotes] = React.useState("");
  const [photoName, setPhotoName] = React.useState("");
  const [photoAlt, setPhotoAlt] = React.useState("");

  const [taskProgress, setTaskProgress] = React.useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    for (const t of leafTasks.slice(0, 4)) {
      init[t.id] = t.actualPercent;
    }
    return init;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!summary.trim()) {
      toast.error(isAr ? "يرجى إدخال ملخص الأعمال الميدانية." : "Enter site progress summary.");
      return;
    }
    if (photoName && !photoAlt.trim()) {
      toast.error(
        isAr
          ? "يجب إدخال وصف نصي للصورة (Alt caption) للامتثال لإمكانية الوصول."
          : "Enter a descriptive photo alt caption before submitting.",
      );
      return;
    }

    const item = buildDprPayload({
      projectId: project.id,
      reportDate,
      weather,
      headcount: Math.max(0, Number(headcount) || 0),
      summary,
      shift,
      hindranceNotes,
      photoName,
      photoAlt,
      offline: simulateOffline,
    });

    if (simulateOffline) {
      enqueueOfflineDpr(item);
      toast.warning(
        isAr
          ? "لا يوجد اتصال: تم حفظ التقرير في قائمة الانتظار المحلية (localStorage)."
          : "Offline mode: DPR saved to local offline queue and persists across reload.",
      );
    } else {
      setReports((prev) => [item.report, ...prev]);
      toast.success(
        isAr ? "تم إرسال التقرير اليومي ومزامنته." : "Daily site report submitted and synced.",
      );
    }

    setSummary("");
    setHindranceNotes("");
    setPhotoName("");
    setPhotoAlt("");
  };

  const handleSyncNow = () => {
    if (simulateOffline) {
      toast.error(
        isAr
          ? "قم بتعطيل محاكاة عدم الاتصال أولاً للمزامنة."
          : "Switch network back Online before syncing queued DPRs.",
      );
      return;
    }
    const { flushed } = flushProjectOfflineDpr(project.id);
    if (flushed.length === 0) return;
    setReports((prev) => [...flushed, ...prev]);
    toast.success(
      isAr
        ? `تمت مزامنة ${flushed.length} تقرير معلق بنجاح.`
        : `Synced ${flushed.length} offline queued DPR item(s).`,
    );
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Network & Offline Queue Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-border bg-card px-3 py-2.5">
        <div className="flex items-center gap-2">
          <StatusChip
            status={simulateOffline ? "at-risk" : "on-track"}
            label={
              simulateOffline
                ? isAr
                  ? "وضع عدم الاتصال (محاكاة)"
                  : "Offline Mode (Simulated)"
                : isAr
                  ? "متصل بالموقع"
                  : "Online · Field Sync Ready"
            }
          />
          {queued.length > 0 ? (
            <Badge variant="atRisk" className="tabular-nums">
              <CloudOff className="size-3.5" aria-hidden="true" />
              <span>
                {queued.length} {isAr ? "في انتظار المزامنة" : "Pending Offline Sync"}
              </span>
            </Badge>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant={simulateOffline ? "destructive" : "outline"}
            onClick={() => setSimulateOffline((prev) => !prev)}
            className="min-h-11"
          >
            {simulateOffline ? (
              <WifiOff className="size-4" aria-hidden="true" />
            ) : (
              <Wifi className="size-4" aria-hidden="true" />
            )}
            <span>
              {simulateOffline
                ? isAr
                  ? "إعادة الاتصال"
                  : "Go Online"
                : isAr
                  ? "محاكاة عدم الاتصال"
                  : "Simulate Offline"}
            </span>
          </Button>

          {queued.length > 0 ? (
            <Button type="button" onClick={handleSyncNow} className="min-h-11">
              <RefreshCw className="size-4" aria-hidden="true" />
              <span>{isAr ? "مزامنة الآن" : `Sync Now (${queued.length})`}</span>
            </Button>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Mobile-First Daily Progress Entry Form (>= 44px touch targets) */}
        <Card className="lg:col-span-7">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">
              {isAr ? "نموذج التقرير اليومي للموقع (DPR)" : "Mobile Daily Site Progress (DPR)"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="flex flex-col gap-3 text-xs">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="flex flex-col gap-1">
                  <Label htmlFor="dpr-date">{isAr ? "التاريخ" : "Report Date"}</Label>
                  <Input
                    id="dpr-date"
                    type="date"
                    value={reportDate}
                    onChange={(e) => setReportDate(e.target.value)}
                    className="h-11"
                    required
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <Label htmlFor="dpr-shift">{isAr ? "الوردية" : "Shift"}</Label>
                  <Select
                    value={shift}
                    onValueChange={(v) => setShift(v as "Day" | "Night" | "Split")}
                  >
                    <SelectTrigger id="dpr-shift" className="h-11">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Day">Day Shift</SelectItem>
                      <SelectItem value="Night">Night Shift</SelectItem>
                      <SelectItem value="Split">Split (Ramadan / Summer)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-1">
                  <Label htmlFor="dpr-headcount">
                    {isAr ? "عدد العمالة" : "Total Crew Headcount"}
                  </Label>
                  <Input
                    id="dpr-headcount"
                    type="number"
                    min={0}
                    value={headcount}
                    onChange={(e) => setHeadcount(e.target.value)}
                    className="h-11"
                    required
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <Label htmlFor="dpr-weather">{isAr ? "حالة الطقس والموقع" : "Weather & Site Condition"}</Label>
                <Input
                  id="dpr-weather"
                  dir="auto"
                  value={weather}
                  onChange={(e) => setWeather(e.target.value)}
                  className="h-11"
                />
              </div>

              {/* Leaf Task Progress Updates with Planned vs Actual Tick */}
              <div className="flex flex-col gap-2 rounded-sm border border-border bg-muted/20 p-3">
                <span className="font-semibold text-foreground">
                  {isAr ? "تحديث نسب الإنجاز للأنشطة الجارية" : "Active Task Progress vs Planned Tick"}
                </span>
                {leafTasks.slice(0, 4).map((task) => {
                  const pct = taskProgress[task.id] ?? task.actualPercent;
                  return (
                    <div key={task.id} className="flex flex-col gap-1.5 border-b border-border/50 pb-2 last:border-b-0 last:pb-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate font-medium text-foreground">
                          <BdiText>{task.wbsCode}</BdiText> — {isAr ? task.nameAr : task.nameEn}
                        </span>
                        <Input
                          type="number"
                          min={0}
                          max={100}
                          value={pct}
                          onChange={(e) =>
                            setTaskProgress((prev) => ({
                              ...prev,
                              [task.id]: Math.min(100, Math.max(0, Number(e.target.value) || 0)),
                            }))
                          }
                          aria-label={`Actual percent for ${task.wbsCode}`}
                          className="h-11 w-20 text-end tabular-nums"
                        />
                      </div>
                      <PlannedProgressBar
                        actualPct={pct}
                        plannedPct={task.plannedPercent}
                        plannedLabel={isAr ? "المخطط" : "Plan"}
                        actualLabel={isAr ? "الفعلي" : "Actual"}
                      />
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-col gap-1">
                <Label htmlFor="dpr-summary">{isAr ? "ملخص الأعمال المنجزة *" : "Work Accomplished Summary *"}</Label>
                <Textarea
                  id="dpr-summary"
                  dir="auto"
                  rows={3}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder={
                    isAr
                      ? "مثال: تم صب بلاطة الطابق ٣٢ وإغلاق ملاحظات الفحص..."
                      : "e.g. Completed L32 core pour, 14 curtain wall brackets installed..."
                  }
                  required
                />
              </div>

              <div className="flex flex-col gap-1">
                <Label htmlFor="dpr-hindrance">
                  {isAr ? "المعوقات أو مخاطر السلامة" : "Hindrances / Permit / Crane Bottlenecks"}
                </Label>
                <Textarea
                  id="dpr-hindrance"
                  dir="auto"
                  rows={2}
                  value={hindranceNotes}
                  onChange={(e) => setHindranceNotes(e.target.value)}
                />
              </div>

              {/* Photo Attachment UI with mandatory alt caption */}
              <div className="grid grid-cols-1 gap-2 rounded-sm border border-dashed border-border p-3 sm:grid-cols-2">
                <label
                  htmlFor="dpr-photo-file"
                  className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xs bg-muted/40 px-3 py-2 font-medium text-foreground hover:bg-muted"
                >
                  <Camera className="size-4 text-primary" aria-hidden="true" />
                  <span className="truncate">
                    {photoName || (isAr ? "إرفاق صورة موقع (محاكاة)" : "Attach Site Photo (Mock)")}
                  </span>
                  <input
                    id="dpr-photo-file"
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => setPhotoName(e.target.files?.[0]?.name ?? "")}
                  />
                </label>
                <Input
                  value={photoAlt}
                  onChange={(e) => setPhotoAlt(e.target.value)}
                  placeholder={
                    isAr
                      ? "وصف الصورة (Alt caption إلزامي)"
                      : "Descriptive photo alt caption (required if photo attached)"
                  }
                  aria-label={isAr ? "وصف الصورة البديل" : "Photo alt caption"}
                  className="h-11"
                />
              </div>

              <Button type="submit" className="min-h-11 w-full sm:w-fit">
                <Send className="size-4" aria-hidden="true" />
                <span>
                  {simulateOffline
                    ? isAr
                      ? "حفظ في الانتظار المحلي"
                      : "Queue DPR Locally (Offline)"
                    : isAr
                      ? "إرسال التقرير اليومي"
                      : "Submit Daily Site Report"}
                </span>
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Queued & Submitted Feed */}
        <div className="flex flex-col gap-3 lg:col-span-5">
          {queued.length > 0 ? (
            <Card className="border-status-at-risk/50">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-1.5 text-sm text-status-at-risk">
                  <CloudOff className="size-4" aria-hidden="true" />
                  <span>{isAr ? "قائمة الانتظار المحلية" : "Offline LocalStorage Queue"}</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-2 text-xs">
                {queued.map((q) => (
                  <div
                    key={q.report.id}
                    className="rounded-sm border border-status-at-risk/40 bg-status-at-risk/10 p-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">
                        <BdiText>
                          {formatDate(q.report.reportDate, { locale, timeZone: project.timeZoneId })}
                        </BdiText>
                      </span>
                      <StatusChip status="at-risk" label="PendingSync" />
                    </div>
                    <p className="mt-1 text-foreground">{q.report.summaryEn}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          ) : null}

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">
                {isAr ? "التقارير الميدانية المتزامنة" : "Synced Field Reports"}
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2.5 text-xs">
              {reports.map((rep) => (
                <div
                  key={rep.id}
                  className="flex flex-col gap-1.5 rounded-sm border border-border bg-muted/20 p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-foreground tabular-nums">
                      <BdiText>
                        {formatDate(rep.reportDate, { locale, timeZone: project.timeZoneId })}
                      </BdiText>
                    </span>
                    <StatusChip
                      status={rep.syncStatus === "Synced" ? "on-track" : "at-risk"}
                      label={rep.syncStatus}
                    />
                  </div>
                  <p className="text-foreground">{isAr ? rep.summaryAr : rep.summaryEn}</p>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-muted-foreground">
                    <span>{isAr ? rep.weatherAr : rep.weatherEn}</span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Users className="size-3.5" aria-hidden="true" />
                      <span>{rep.headcount}</span>
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-muted-foreground">
                    <CheckCircle2 className="size-3 text-status-on-track" aria-hidden="true" />
                    <span>{rep.submittedBy}</span>
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
