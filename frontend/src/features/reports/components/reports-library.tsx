"use client";

import * as React from "react";
import { useLocale } from "next-intl";
import {
  Eye,
  FileSpreadsheet,
  FileText,
  Printer,
} from "lucide-react";
import { toast } from "sonner";
import type { EvmSnapshotDto, ProjectDto } from "@/lib/api/contracts";
import type { Locale } from "@/i18n/config";
import { getTerminology } from "@/i18n/terminology";
import { formatDate, formatIndex, formatMoney } from "@/lib/format";
import { BdiText, StatusChip } from "@/components/data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export interface ReportsLibraryProps {
  project: ProjectDto;
  evmSnapshot: EvmSnapshotDto | null;
}

interface ReportTemplate {
  id: string;
  titleEn: string;
  titleAr: string;
  categoryEn: string;
  categoryAr: string;
  descEn: string;
  descAr: string;
}

export function ReportsLibrary({ project, evmSnapshot }: ReportsLibraryProps) {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const terms = getTerminology(project.countryCode, locale);

  const [previewId, setPreviewId] = React.useState<string | null>(null);
  const [rtlExcel, setRtlExcel] = React.useState(isAr);

  const templates = React.useMemo<ReportTemplate[]>(
    () => [
      {
        id: "exec-weekly",
        titleEn: "Executive Weekly Construction Report",
        titleAr: "التقرير التنفيذي الأسبوعي للمشروع",
        categoryEn: "Executive",
        categoryAr: "تنفيذي",
        descEn: "Critical milestones, SPI/CPI trajectory, look-ahead risks, and site manpower.",
        descAr: "المعالم الحرجة، مؤشرات الأداء، مخاطر النظرة الاستشرافية، والقوى العاملة.",
      },
      {
        id: "evm-annexure",
        titleEn: "Cost Variance & EVM Annexure",
        titleAr: "ملحق تباين التكاليف والقيمة المكتسبة",
        categoryEn: "Cost Control",
        categoryAr: "التكاليف",
        descEn: `BAC, PV, EV, ACWP, EAC, and multi-currency ${terms.progressCertificateShort} reconciliation.`,
        descAr: `تفصيل الميزانية والمصروفات الفعلية ومطابقة ${terms.progressCertificateShort}.`,
      },
      {
        id: "baseline-cmp",
        titleEn: "Schedule Baseline vs Actual Comparison",
        titleAr: "مقارنة خط الأساس الزمني مع الفعلي",
        categoryEn: "Scheduling",
        categoryAr: "الجدولة",
        descEn: "Critical path slippage attribution, float consumption, and WorkCalendar shifts.",
        descAr: "تحليل انزلاق المسار الحرج واستهلاك السماحية وإزاحات تقويم العمل.",
      },
      {
        id: "vendor-tax",
        titleEn: `Vendor Ledger & ${terms.taxName} Statement`,
        titleAr: `كشف الموردين وضريبة ${terms.taxName}`,
        categoryEn: "Procurement",
        categoryAr: "المشتريات",
        descEn: `Open PO commitments, retention held, and ${terms.taxId} invoice ledger.`,
        descAr: `أوامر الشراء المفتوحة والمستقطعات وبيانات ${terms.taxId}.`,
      },
    ],
    [terms.progressCertificateShort, terms.taxId, terms.taxName],
  );

  const activeTemplate = templates.find((t) => t.id === previewId) ?? null;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-border bg-card px-3 py-2">
        <div>
          <h2 className="text-sm font-bold text-foreground">
            {isAr ? "مكتبة التقارير الهندسية والمالية" : "Project Reports & Export Library"}
          </h2>
          <p className="text-xs text-muted-foreground">
            {isAr
              ? "معاينة HTML فورية باللغتين وتصدير PDF / Excel مع دعم اتجاه RTL."
              : "Live HTML/RTL print preview with PDF and Excel layout export stubs."}
          </p>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xs border border-border bg-muted/30 px-2.5 py-1.5 text-xs">
          <input
            type="checkbox"
            checked={rtlExcel}
            onChange={(e) => setRtlExcel(e.target.checked)}
          />
          <span>{isAr ? "تصدير Excel باتجاه RTL" : "Export Excel in RTL Sheet Layout"}</span>
        </label>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {templates.map((tpl) => (
          <Card key={tpl.id}>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="muted">{isAr ? tpl.categoryAr : tpl.categoryEn}</Badge>
                <Badge variant="onTrack">
                  <BdiText>{project.currencyCode}</BdiText>
                </Badge>
              </div>
              <CardTitle className="mt-1 text-sm">
                {isAr ? tpl.titleAr : tpl.titleEn}
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 text-xs">
              <p className="text-muted-foreground">{isAr ? tpl.descAr : tpl.descEn}</p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setPreviewId(tpl.id)}
                >
                  <Eye className="size-3.5" aria-hidden="true" />
                  <span>{isAr ? "معاينة التقرير" : "Preview HTML"}</span>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    toast.info(
                      isAr
                        ? "سيتم إنشاء ملف PDF عبر QuestPDF عند ربط الخادم"
                        : "PDF export will be rendered by .NET QuestPDF service",
                    )
                  }
                >
                  <FileText className="size-3.5" aria-hidden="true" />
                  <span>Export PDF</span>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    toast.info(
                      isAr
                        ? `تصدير Excel جاهز (${rtlExcel ? "RTL" : "LTR"}) عند ربط الخادم`
                        : `Excel (${rtlExcel ? "RTL" : "LTR"} sheet) will export from .NET ClosedXML`,
                    )
                  }
                >
                  <FileSpreadsheet className="size-3.5" aria-hidden="true" />
                  <span>Export Excel</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Live Print / RTL Preview Dialog */}
      <Dialog
        open={activeTemplate !== null}
        onOpenChange={(next) => {
          if (!next) setPreviewId(null);
        }}
      >
        <DialogContent className="sm:max-w-2xl">
          {activeTemplate ? (
            <>
              <DialogHeader>
                <DialogTitle>
                  {isAr ? activeTemplate.titleAr : activeTemplate.titleEn}
                </DialogTitle>
                <DialogDescription>
                  {isAr ? project.nameAr : project.nameEn} (<BdiText>{project.code}</BdiText>)
                </DialogDescription>
              </DialogHeader>

              <div
                dir={isAr ? "rtl" : "ltr"}
                className="flex flex-col gap-3 rounded-sm border border-border bg-muted/20 p-4 text-xs"
              >
                <div className="flex items-center justify-between border-b border-border pb-2">
                  <span className="font-bold text-foreground">
                    DK BuildMind · {isAr ? activeTemplate.categoryAr : activeTemplate.categoryEn}
                  </span>
                  <span className="text-muted-foreground">
                    {formatDate("2026-12-02", { locale, timeZone: project.timeZoneId })}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div>
                    <span className="text-muted-foreground">Sanctioned Budget</span>
                    <div className="font-semibold tabular-nums">
                      <BdiText>
                        {formatMoney(project.sanctionedBudget, project.currencyCode, {
                          compact: true,
                          locale,
                        })}
                      </BdiText>
                    </div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Certified Actual</span>
                    <div className="font-semibold tabular-nums">
                      <BdiText>
                        {formatMoney(project.certifiedSpent, project.currencyCode, {
                          compact: true,
                          locale,
                        })}
                      </BdiText>
                    </div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">SPI / CPI</span>
                    <div className="font-semibold tabular-nums">
                      {formatIndex(project.spi)} / {formatIndex(project.cpi)}
                    </div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">EAC</span>
                    <div className="font-semibold tabular-nums">
                      <BdiText>
                        {evmSnapshot
                          ? formatMoney(evmSnapshot.eac, project.currencyCode, {
                              compact: true,
                              locale,
                            })
                          : "—"}
                      </BdiText>
                    </div>
                  </div>
                </div>

                <StatusChip
                  status={project.status}
                  label={`${isAr ? "حالة المشروع:" : "Status:"} ${project.status}`}
                  className="w-fit"
                />
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setPreviewId(null)}>
                  {isAr ? "إغلاق" : "Close"}
                </Button>
                <Button
                  type="button"
                  onClick={() => {
                    window.print();
                  }}
                >
                  <Printer className="size-3.5" aria-hidden="true" />
                  <span>{isAr ? "طباعة" : "Print"}</span>
                </Button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
