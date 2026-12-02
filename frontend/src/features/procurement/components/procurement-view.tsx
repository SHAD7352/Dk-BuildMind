"use client";

import * as React from "react";
import { useLocale } from "next-intl";
import type { ColumnDef } from "@tanstack/react-table";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  FilePlus2,
  GitPullRequestArrow,
  Plus,
  ShieldAlert,
} from "lucide-react";
import { toast } from "sonner";
import type {
  BudgetLineDto,
  CostCodeDto,
  PoStatus,
  ProgressCertificateDto,
  ProjectDto,
  PurchaseOrderDto,
  VariationOrderDto,
  VendorDto,
} from "@/lib/api/contracts";
import type { Locale } from "@/i18n/config";
import { getTerminology } from "@/i18n/terminology";
import { formatDate, formatMoney } from "@/lib/format";
import {
  PO_ALLOWED_TRANSITIONS,
  calculateCertificateTaxLines,
  checkPoBudgetGuard,
  transitionPo,
} from "../lib/lifecycle";
import { BdiText, DataTable, KpiTile, StatusChip } from "@/components/data";
import { CountryBadge } from "@/components/layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

export interface ProcurementViewProps {
  project: ProjectDto;
  vendors: VendorDto[];
  costCodes: CostCodeDto[];
  budgetLines: BudgetLineDto[];
  initialPos: PurchaseOrderDto[];
  initialCertificates: ProgressCertificateDto[];
  initialVos: VariationOrderDto[];
}

function buildNewPo(params: {
  project: ProjectDto;
  vendorId: string;
  costCodeId: string;
  titleEn: string;
  amount: number;
  status: PoStatus;
  overrideReason: string | null;
}): PurchaseOrderDto {
  const randWord = crypto.getRandomValues(new Uint32Array(1))[0] ?? 0;
  const num = Math.floor(100 + (randWord % 900));
  return {
    id: `po-${crypto.randomUUID().slice(0, 8)}`,
    projectId: params.project.id,
    poNumber: `PO-${params.project.code}-${num}`,
    vendorId: params.vendorId,
    costCodeId: params.costCodeId,
    titleEn: params.titleEn.trim(),
    titleAr: params.titleEn.trim(),
    currencyCode: params.project.currencyCode,
    amount: params.amount,
    status: params.status,
    overrideReason: params.overrideReason,
    issuedDate: "2026-12-02",
  };
}

function mapPoStatusToChip(
  status: PoStatus,
): "on-track" | "at-risk" | "critical" | "draft" | "approved" {
  if (status === "Issued" || status === "Closed") return "on-track";
  if (status === "Approved") return "approved";
  if (status === "Submitted") return "at-risk";
  if (status === "Cancelled") return "critical";
  return "draft";
}

export function ProcurementView({
  project,
  vendors,
  costCodes,
  budgetLines,
  initialPos,
  initialCertificates,
  initialVos,
}: ProcurementViewProps) {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const terms = getTerminology(project.countryCode, locale);

  const [pos, setPos] = React.useState<PurchaseOrderDto[]>(initialPos);
  const [certificates, setCertificates] =
    React.useState<ProgressCertificateDto[]>(initialCertificates);
  const [vos, setVos] = React.useState<VariationOrderDto[]>(initialVos);
  const [localBudgetLines, setLocalBudgetLines] =
    React.useState<BudgetLineDto[]>(budgetLines);

  // Create PO Dialog state
  const [createOpen, setCreateOpen] = React.useState(false);
  const [newVendorId, setNewVendorId] = React.useState(vendors[0]?.id ?? "");
  const [newCostCodeId, setNewCostCodeId] = React.useState(costCodes[0]?.id ?? "");
  const [newTitle, setNewTitle] = React.useState("");
  const [newAmount, setNewAmount] = React.useState("5000000");
  const [newOverrideReason, setNewOverrideReason] = React.useState("");

  // Inspect / Transition PO Modal state
  const [activePo, setActivePo] = React.useState<PurchaseOrderDto | null>(null);
  const [transitionReason, setTransitionReason] = React.useState("");

  const vendorMap = React.useMemo(
    () => new Map(vendors.map((v) => [v.id, v])),
    [vendors],
  );
  const costCodeMap = React.useMemo(
    () => new Map(costCodes.map((c) => [c.id, c])),
    [costCodes],
  );

  const getRemainingBudget = React.useCallback(
    (costCodeId: string) => {
      const line = localBudgetLines.find((l) => l.costCodeId === costCodeId);
      if (!line) return 0;
      return Math.max(0, line.currentBudget - line.committedAmount);
    },
    [localBudgetLines],
  );

  const parsedNewAmount = Number(newAmount) || 0;
  const createRemainingBudget = getRemainingBudget(newCostCodeId);
  const createGuard = checkPoBudgetGuard({
    amount: parsedNewAmount,
    remainingBudget: createRemainingBudget,
    overrideReason: newOverrideReason,
  });

  const handleCreatePo = (e: React.FormEvent, asApproved: boolean) => {
    e.preventDefault();
    if (!newTitle.trim() || parsedNewAmount <= 0) {
      toast.error(isAr ? "أدخل وصف الأمر والمبلغ." : "Enter PO description and valid amount.");
      return;
    }
    if (asApproved && !createGuard.canApprove) {
      toast.error(
        isAr
          ? "يجب كتابة مبرر التجاوز قبل اعتماد أمر شراء يتجاوز الميزانية المتبقية."
          : "Override reason is required to approve a PO above remaining budget.",
      );
      return;
    }

    const created = buildNewPo({
      project,
      vendorId: newVendorId,
      costCodeId: newCostCodeId,
      titleEn: newTitle,
      amount: parsedNewAmount,
      status: asApproved ? "Approved" : "Draft",
      overrideReason: createGuard.requiresOverride ? newOverrideReason.trim() || null : null,
    });

    setPos((prev) => [created, ...prev]);
    if (asApproved) {
      setLocalBudgetLines((prev) =>
        prev.map((l) =>
          l.costCodeId === newCostCodeId
            ? { ...l, committedAmount: l.committedAmount + parsedNewAmount }
            : l,
        ),
      );
    }
    setCreateOpen(false);
    setNewTitle("");
    setNewOverrideReason("");
    toast.success(
      isAr ? `تم إنشاء أمر الشراء ${created.poNumber}` : `Created ${created.poNumber}`,
    );
  };

  const handleTransitionPo = (targetStatus: PoStatus) => {
    if (!activePo) return;
    const rem = getRemainingBudget(activePo.costCodeId);
    const res = transitionPo({
      po: activePo,
      targetStatus,
      remainingBudget: rem,
      overrideReason: transitionReason,
    });
    if (!res.ok) {
      toast.error(
        res.errorCode === "OVERRIDE_REASON_REQUIRED"
          ? isAr
            ? "يتطلب اعتماد التجاوز إدخال سبب واضح (5 أحرف فأكثر)."
            : "Budget exceeded: provide an override reason (min 5 chars) to approve."
          : isAr
            ? "انتقال حالة غير مسموح به."
            : "Invalid lifecycle status transition.",
      );
      return;
    }

    setPos((prev) => prev.map((p) => (p.id === res.po.id ? res.po : p)));
    if (targetStatus === "Approved") {
      setLocalBudgetLines((prev) =>
        prev.map((l) =>
          l.costCodeId === res.po.costCodeId
            ? { ...l, committedAmount: l.committedAmount + res.po.amount }
            : l,
        ),
      );
    }
    setActivePo(res.po);
    setTransitionReason("");
    toast.success(
      isAr
        ? `تم تحديث حالة ${res.po.poNumber} إلى ${res.po.status}`
        : `${res.po.poNumber} transitioned to ${res.po.status}`,
    );
  };

  const handleCertifyNext = (cert: ProgressCertificateDto) => {
    const nextStatus: ProgressCertificateDto["status"] | null =
      cert.status === "Draft"
        ? "Submitted"
        : cert.status === "Submitted"
          ? "Certified"
          : null;
    if (!nextStatus) return;

    setCertificates((prev) =>
      prev.map((c) => (c.id === cert.id ? { ...c, status: nextStatus } : c)),
    );
    toast.success(
      isAr
        ? `تمت ترقية ${cert.certificateNo} إلى ${nextStatus}`
        : `${cert.certificateNo} moved to ${nextStatus}`,
    );
  };

  const handleApproveVo = (vo: VariationOrderDto) => {
    if (vo.status === "Approved") return;
    setVos((prev) =>
      prev.map((item) => (item.id === vo.id ? { ...item, status: "Approved" } : item)),
    );
    setLocalBudgetLines((prev) =>
      prev.map((line, index) =>
        index === 0
          ? {
              ...line,
              approvedChanges: line.approvedChanges + vo.costImpact,
              currentBudget: line.currentBudget + vo.costImpact,
            }
          : line,
      ),
    );
    toast.success(
      isAr
        ? `تم اعتماد ${vo.voNumber} وتحديث الميزانية الحالية.`
        : `${vo.voNumber} approved; project budget updated in mock store.`,
    );
  };

  const poColumns = React.useMemo<ColumnDef<PurchaseOrderDto>[]>(
    () => [
      {
        accessorKey: "poNumber",
        header: isAr ? "رقم الأمر" : "PO / WO No.",
        cell: ({ row }) => (
          <span className="font-mono text-xs font-semibold text-primary">
            <BdiText>{row.original.poNumber}</BdiText>
          </span>
        ),
      },
      {
        accessorKey: "titleEn",
        header: isAr ? "الوصف" : "Scope Description",
        cell: ({ row }) => (
          <div className="flex flex-col text-xs">
            <span className="font-medium text-foreground">
              {isAr ? row.original.titleAr : row.original.titleEn}
            </span>
            <span className="text-muted-foreground">
              {costCodeMap.get(row.original.costCodeId)?.code ?? row.original.costCodeId}
            </span>
          </div>
        ),
      },
      {
        id: "vendor",
        header: isAr ? "المورد" : "Vendor",
        cell: ({ row }) => {
          const v = vendorMap.get(row.original.vendorId);
          return (
            <span className="text-xs text-foreground">
              {v ? (isAr ? v.nameAr : v.nameEn) : row.original.vendorId}
            </span>
          );
        },
      },
      {
        accessorKey: "amount",
        header: isAr ? "القيمة" : "Amount",
        cell: ({ row }) => (
          <span className="text-xs font-semibold tabular-nums">
            <BdiText>
              {formatMoney(row.original.amount, row.original.currencyCode, { locale })}
            </BdiText>
          </span>
        ),
      },
      {
        accessorKey: "status",
        header: isAr ? "الحالة" : "Status",
        cell: ({ row }) => (
          <div className="flex items-center gap-1.5">
            <StatusChip
              status={mapPoStatusToChip(row.original.status)}
              label={row.original.status}
            />
            {row.original.overrideReason ? (
              <Badge variant="atRisk" title={row.original.overrideReason}>
                {isAr ? "تجاوز معتمد" : "Override"}
              </Badge>
            ) : null}
          </div>
        ),
      },
      {
        accessorKey: "issuedDate",
        header: isAr ? "التاريخ" : "Issued Date",
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground tabular-nums">
            <BdiText>
              {formatDate(row.original.issuedDate, {
                locale,
                timeZone: project.timeZoneId,
              })}
            </BdiText>
          </span>
        ),
      },
    ],
    [costCodeMap, isAr, locale, project.timeZoneId, vendorMap],
  );

  const vendorColumns = React.useMemo<ColumnDef<VendorDto>[]>(
    () => [
      {
        accessorKey: "nameEn",
        header: isAr ? "اسم المورد" : "Legal Entity Name",
        cell: ({ row }) => (
          <div className="flex items-center gap-2 text-xs font-medium text-foreground">
            <Building2 className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
            <span>{isAr ? row.original.nameAr : row.original.nameEn}</span>
          </div>
        ),
      },
      {
        accessorKey: "countryCode",
        header: isAr ? "الدولة" : "Market",
        cell: ({ row }) => <CountryBadge countryCode={row.original.countryCode} />,
      },
      {
        accessorKey: "taxRegistrationNo",
        header: terms.taxId,
        cell: ({ row }) => (
          <span className="font-mono text-xs text-foreground">
            <BdiText>{row.original.taxRegistrationNo}</BdiText>
          </span>
        ),
      },
      {
        accessorKey: "tradeEn",
        header: isAr ? "التخصص" : "Trade Package",
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground">
            {isAr ? row.original.tradeAr : row.original.tradeEn}
          </span>
        ),
      },
    ],
    [isAr, terms.taxId],
  );

  const totalCommittedPos = React.useMemo(
    () => pos.reduce((sum, p) => (p.status !== "Cancelled" ? sum + p.amount : sum), 0),
    [pos],
  );
  const totalCertifiedValue = React.useMemo(
    () => certificates.reduce((sum, c) => sum + c.grossCertified, 0),
    [certificates],
  );
  const totalApprovedVos = React.useMemo(
    () =>
      vos.reduce((sum, v) => (v.status === "Approved" ? sum + v.costImpact : sum), 0),
    [vos],
  );

  return (
    <div className="flex flex-col gap-3">
      {/* Top KPI Summary Strip */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <KpiTile
          label={isAr ? "إجمالي أوامر الشراء" : "Total PO Commitments"}
          value={
            <BdiText>
              {formatMoney(totalCommittedPos, project.currencyCode, { compact: true, locale })}
            </BdiText>
          }
          subtitle={`${pos.length} ${isAr ? "أمر شراء / عمل" : "active orders"}`}
          tone="primary"
        />
        <KpiTile
          label={terms.progressCertificate}
          value={
            <BdiText>
              {formatMoney(totalCertifiedValue, project.currencyCode, { compact: true, locale })}
            </BdiText>
          }
          subtitle={`${certificates.length} ${terms.progressCertificateShort}`}
          tone="on-track"
        />
        <KpiTile
          label={terms.variation}
          value={
            <BdiText>
              {formatMoney(totalApprovedVos, project.currencyCode, {
                compact: true,
                locale,
                showSign: true,
              })}
            </BdiText>
          }
          subtitle={`${vos.length} ${terms.variationShort}`}
          tone="at-risk"
        />
        <KpiTile
          label={isAr ? "الموردون المؤهلون" : "Approved Vendors"}
          value={vendors.length}
          subtitle={`${terms.taxId} / ${terms.taxName} compliant`}
          tone="default"
        />
      </div>

      <Tabs defaultValue="pos">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <TabsList>
            <TabsTrigger value="pos">
              {isAr ? "أوامر الشراء والعمل" : "Purchase Orders"} ({pos.length})
            </TabsTrigger>
            <TabsTrigger value="certificates">
              {terms.progressCertificateShort} ({certificates.length})
            </TabsTrigger>
            <TabsTrigger value="variations">
              {terms.variationShort} ({vos.length})
            </TabsTrigger>
            <TabsTrigger value="vendors">
              {isAr ? "الموردون" : "Vendors"} ({vendors.length})
            </TabsTrigger>
          </TabsList>

          <Button type="button" size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="size-3.5" aria-hidden="true" />
            <span>{isAr ? "أمر شراء جديد" : "New Purchase Order"}</span>
          </Button>
        </div>

        {/* Tab 1: Purchase Orders + Lifecycle & Budget Guard */}
        <TabsContent value="pos" className="mt-3">
          <DataTable
            data={pos}
            columns={poColumns}
            onRowClick={(po) => {
              setActivePo(po);
              setTransitionReason(po.overrideReason ?? "");
            }}
            emptyTitle={isAr ? "لا توجد أوامر شراء" : "No purchase orders issued yet"}
          />
        </TabsContent>

        {/* Tab 2: Progress Certificates (IPC vs RA Bill + VAT vs CGST/SGST) */}
        <TabsContent value="certificates" className="mt-3">
          {certificates.length === 0 ? (
            <div className="rounded-sm border border-dashed border-border bg-card p-6 text-center text-xs text-muted-foreground">
              {isAr
                ? `لا توجد مستخلصات (${terms.progressCertificateShort}) مسجلة لهذا المشروع.`
                : `No ${terms.progressCertificateShort} records issued yet for this project.`}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
              {certificates.map((cert) => {
                const taxLines = calculateCertificateTaxLines({
                  grossCertified: cert.grossCertified,
                  retentionHeld: cert.retentionHeld,
                  taxCode: cert.taxCode,
                  taxAmount: cert.taxAmount,
                  currencyCode: cert.currencyCode,
                });
                return (
                  <div
                    key={cert.id}
                    className="flex flex-col gap-3 rounded-sm border border-border bg-card p-4 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2 border-b border-border pb-2.5">
                      <div className="flex items-center gap-2">
                        <ClipboardCheck className="size-4 text-primary" aria-hidden="true" />
                        <span className="font-mono text-sm font-bold text-foreground">
                          <BdiText>{cert.certificateNo}</BdiText>
                        </span>
                        <Badge variant="muted">
                          {formatDate(cert.periodEnd, {
                            locale,
                            timeZone: project.timeZoneId,
                          })}
                        </Badge>
                      </div>
                      <StatusChip
                        status={cert.status === "Certified" ? "on-track" : "at-risk"}
                        label={cert.status}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2 tabular-nums">
                      <div>
                        <span className="text-muted-foreground">
                          {isAr ? "الإجمالي المعتمد" : "Gross Certified"}
                        </span>
                        <div className="font-semibold">
                          <BdiText>
                            {formatMoney(cert.grossCertified, cert.currencyCode, { locale })}
                          </BdiText>
                        </div>
                      </div>
                      <div>
                        <span className="text-muted-foreground">{terms.retention}</span>
                        <div className="font-semibold text-status-at-risk">
                          <BdiText>
                            -{formatMoney(cert.retentionHeld, cert.currencyCode, { locale })}
                          </BdiText>
                        </div>
                      </div>
                      {taxLines.map((tl) => (
                        <div key={tl.labelEn}>
                          <span className="text-muted-foreground">
                            {isAr ? tl.labelAr : tl.labelEn} ({tl.ratePct}%)
                          </span>
                          <div className="font-medium">
                            <BdiText>
                              {formatMoney(tl.amount, cert.currencyCode, { locale })}
                            </BdiText>
                          </div>
                        </div>
                      ))}
                      <div>
                        <span className="text-muted-foreground">
                          {isAr ? "صافي المستحق للدفع" : "Net Payable"}
                        </span>
                        <div className="font-bold text-primary">
                          <BdiText>
                            {formatMoney(cert.netPayable, cert.currencyCode, { locale })}
                          </BdiText>
                        </div>
                      </div>
                    </div>

                    {cert.status !== "Certified" ? (
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => handleCertifyNext(cert)}
                        className="w-fit"
                      >
                        <CheckCircle2 className="size-3.5" aria-hidden="true" />
                        <span>
                          {cert.status === "Draft"
                            ? isAr
                              ? "إرسال للاعتماد"
                              : `Submit ${terms.progressCertificateShort}`
                            : isAr
                              ? "اعتماد وترحيل"
                              : `Certify ${terms.progressCertificateShort}`}
                        </span>
                      </Button>
                    ) : null}
                  </div>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* Tab 3: Variation / Change Orders */}
        <TabsContent value="variations" className="mt-3">
          {vos.length === 0 ? (
            <div className="rounded-sm border border-dashed border-border bg-card p-6 text-center text-xs text-muted-foreground">
              {isAr
                ? `لا توجد ${terms.variation} مسجلة حاليًا.`
                : `No ${terms.variation} logged for this project.`}
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {vos.map((vo) => (
                <div
                  key={vo.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-border bg-card p-3 text-xs"
                >
                  <div className="flex items-start gap-2.5">
                    <GitPullRequestArrow
                      className="mt-0.5 size-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-primary">
                          <BdiText>{vo.voNumber}</BdiText>
                        </span>
                        <StatusChip
                          status={vo.status === "Approved" ? "on-track" : "at-risk"}
                          label={vo.status}
                        />
                      </div>
                      <p className="mt-1 font-medium text-foreground">
                        {isAr ? vo.titleAr : vo.titleEn}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 tabular-nums">
                    <div className="text-end">
                      <span className="text-muted-foreground">
                        {isAr ? "الأثر المالي" : "Cost Impact"}
                      </span>
                      <div className="font-semibold text-foreground">
                        <BdiText>
                          {formatMoney(vo.costImpact, project.currencyCode, {
                            locale,
                            showSign: true,
                          })}
                        </BdiText>
                      </div>
                    </div>
                    <div className="text-end">
                      <span className="text-muted-foreground">
                        {isAr ? "الأثر الزمني" : "Time Impact"}
                      </span>
                      <div className="font-semibold text-foreground">+{vo.timeImpactDays}d</div>
                    </div>
                    {vo.status !== "Approved" ? (
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => handleApproveVo(vo)}
                      >
                        {isAr ? "اعتماد وتحديث الميزانية" : "Approve & Update Budget"}
                      </Button>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Tab 4: Vendors */}
        <TabsContent value="vendors" className="mt-3">
          <DataTable data={vendors} columns={vendorColumns} />
        </TabsContent>
      </Tabs>

      {/* Create PO Dialog with live Budget Check Warning Banner */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FilePlus2 className="size-4 text-primary" aria-hidden="true" />
              <span>{isAr ? "إنشاء أمر شراء جديد" : "Create Purchase / Work Order"}</span>
            </DialogTitle>
            <DialogDescription>
              {isAr
                ? "يتم التحقق تلقائياً من الرصيد المتاح في بند التكلفة قبل الاعتماد."
                : "Validates against remaining cost-code budget before commitment approval."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={(e) => handleCreatePo(e, true)} className="flex flex-col gap-3 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <Label htmlFor="po-vendor">{isAr ? "المورد" : "Vendor"}</Label>
                <Select value={newVendorId} onValueChange={setNewVendorId}>
                  <SelectTrigger id="po-vendor">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {vendors.map((v) => (
                      <SelectItem key={v.id} value={v.id}>
                        {isAr ? v.nameAr : v.nameEn}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-1">
                <Label htmlFor="po-costcode">{isAr ? "كود التكلفة" : "Cost Code"}</Label>
                <Select value={newCostCodeId} onValueChange={setNewCostCodeId}>
                  <SelectTrigger id="po-costcode">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {costCodes.map((cc) => (
                      <SelectItem key={cc.id} value={cc.id}>
                        {cc.code} — {isAr ? cc.nameAr : cc.nameEn}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <Label htmlFor="po-title">{isAr ? "وصف التوريد / العمل" : "Scope Description"}</Label>
              <Input
                id="po-title"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder={isAr ? "توريد حديد تسليح..." : "Substructure rebar delivery lot..."}
                required
              />
            </div>

            <div className="flex flex-col gap-1">
              <Label htmlFor="po-amount">
                {isAr ? `القيمة (${project.currencyCode})` : `Amount (${project.currencyCode})`}
              </Label>
              <Input
                id="po-amount"
                type="number"
                min={1}
                step="any"
                value={newAmount}
                onChange={(e) => setNewAmount(e.target.value)}
                required
              />
              <span className="text-muted-foreground tabular-nums">
                {isAr ? "الميزانية المتبقية لهذا البند:" : "Remaining budget on cost code:"}{" "}
                <BdiText>
                  {formatMoney(createRemainingBudget, project.currencyCode, { locale })}
                </BdiText>
              </span>
            </div>

            {createGuard.requiresOverride ? (
              <div
                role="alert"
                className="flex flex-col gap-2 rounded-sm border border-status-critical/50 bg-status-critical/10 p-3"
              >
                <div className="flex items-start gap-2">
                  <ShieldAlert
                    className="mt-0.5 size-4 shrink-0 text-status-critical"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold text-foreground">
                      {isAr
                        ? `تنبيه تجاوز الميزانية بمقدار ${formatMoney(createGuard.excessAmount, project.currencyCode, { locale })}`
                        : `Budget Exceeded by ${formatMoney(createGuard.excessAmount, project.currencyCode, { locale })}`}
                    </p>
                    <p className="text-muted-foreground">
                      {isAr
                        ? "يتطلب الاعتماد إدخال مبرر صريح يتم تسجيله في سجل التدقيق."
                        : "Approval is blocked until a mandatory override justification is entered."}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <Label htmlFor="po-override">
                    {isAr ? "مبرر التجاوز الإلزامي *" : "Mandatory Override Reason *"}
                  </Label>
                  <Textarea
                    id="po-override"
                    rows={2}
                    value={newOverrideReason}
                    onChange={(e) => setNewOverrideReason(e.target.value)}
                    placeholder={
                      isAr
                        ? "مثال: تغطية عبر أمر تغيير معتمد من العميل..."
                        : "e.g. Covered by approved client variation VO-004..."
                    }
                  />
                </div>
              </div>
            ) : null}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={(e) => handleCreatePo(e, false)}
              >
                {isAr ? "حفظ كمسودة" : "Save as Draft"}
              </Button>
              <Button type="submit" disabled={!createGuard.canApprove}>
                {isAr ? "إنشاء واعتماد" : "Create & Approve PO"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Transition Existing PO Dialog */}
      <Dialog
        open={activePo !== null}
        onOpenChange={(next) => {
          if (!next) setActivePo(null);
        }}
      >
        <DialogContent>
          {activePo ? (
            <>
              <DialogHeader>
                <DialogTitle className="font-mono">{activePo.poNumber}</DialogTitle>
                <DialogDescription>
                  {isAr ? activePo.titleAr : activePo.titleEn}
                </DialogDescription>
              </DialogHeader>
              <div className="flex flex-col gap-3 text-xs">
                <div className="flex items-center justify-between rounded-sm border border-border p-2.5">
                  <span className="text-muted-foreground">{isAr ? "الحالة الحالية" : "Current State"}</span>
                  <StatusChip
                    status={mapPoStatusToChip(activePo.status)}
                    label={activePo.status}
                  />
                </div>

                {(() => {
                  const rem = getRemainingBudget(activePo.costCodeId);
                  const guard = checkPoBudgetGuard({
                    amount: activePo.amount,
                    remainingBudget: rem,
                    overrideReason: transitionReason,
                  });
                  const allowedNext = PO_ALLOWED_TRANSITIONS[activePo.status];
                  return (
                    <>
                      {guard.requiresOverride && allowedNext.includes("Approved") ? (
                        <div className="flex flex-col gap-2 rounded-sm border border-status-at-risk/50 bg-status-at-risk/10 p-3">
                          <div className="flex items-center gap-1.5 font-semibold text-foreground">
                            <AlertTriangle className="size-4 text-status-at-risk" aria-hidden="true" />
                            <span>
                              {isAr
                                ? "يتجاوز الأمر المتاح في الميزانية"
                                : "Approval exceeds remaining cost-code budget"}
                            </span>
                          </div>
                          <Label htmlFor="po-transition-override">
                            {isAr ? "مبرر التجاوز" : "Override Reason"}
                          </Label>
                          <Textarea
                            id="po-transition-override"
                            rows={2}
                            value={transitionReason}
                            onChange={(e) => setTransitionReason(e.target.value)}
                          />
                        </div>
                      ) : null}

                      <div className="flex flex-wrap items-center gap-2 pt-2">
                        {allowedNext.length === 0 ? (
                          <span className="text-muted-foreground">
                            {isAr
                              ? "لا توجد انتقالات متاحة لهذه الحالة النهائية."
                              : "Terminal lifecycle state reached."}
                          </span>
                        ) : (
                          allowedNext.map((target) => (
                            <Button
                              key={target}
                              type="button"
                              size="sm"
                              variant={target === "Cancelled" ? "destructive" : "default"}
                              onClick={() => handleTransitionPo(target)}
                            >
                              {isAr ? `تحويل إلى ${target}` : `Transition → ${target}`}
                            </Button>
                          ))
                        )}
                      </div>
                    </>
                  );
                })()}
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
