// TEMPORARY UNTIL OPENAPI CLIENT IS GENERATED
// Replace with generated types from `pnpm api:generate` (src/lib/api/schema.d.ts)
// once the .NET 10 backend exports Documents/api/openapi.json.

import type { CountryCode, CurrencyCode } from "@/lib/format/currencies";

export type HealthStatus = "on-track" | "at-risk" | "critical" | "ahead";
export type DependencyType = "FS" | "SS" | "FF" | "SF";
export type UserRole = "Owner" | "PM" | "Planner" | "QS" | "SiteEngineer" | "Viewer";
export type PoStatus = "Draft" | "Submitted" | "Approved" | "Issued" | "Closed" | "Cancelled";

export interface ProjectDto {
  id: string;
  code: string;
  nameEn: string;
  nameAr: string;
  cityEn: string;
  cityAr: string;
  countryCode: CountryCode;
  currencyCode: CurrencyCode;
  timeZoneId: string;
  calendarId: string;
  typologyEn: string;
  typologyAr: string;
  contractFormEn: string;
  contractFormAr: string;
  taxRegistrationNo: string;
  startDate: string;
  targetFinishDate: string;
  forecastFinishDate: string;
  sanctionedBudget: number;
  certifiedSpent: number;
  committedAmount: number;
  plannedProgressPct: number;
  actualProgressPct: number;
  spi: number;
  cpi: number;
  status: HealthStatus;
  nextMilestoneEn: string;
  nextMilestoneAr: string;
  nextMilestoneDate: string;
  pmName: string;
}

export interface EvmSnapshotDto {
  projectId: string;
  asOfDate: string;
  currencyCode: CurrencyCode;
  bac: number;
  pv: number;
  ev: number;
  ac: number;
  cv: number;
  sv: number;
  cpi: number;
  spi: number;
  eac: number;
  etc: number;
  vac: number;
  tcpi: number;
  committedTotal: number;
  certifiedTotal: number;
}

export interface WbsTaskDto {
  id: string;
  projectId: string;
  parentId: string | null;
  wbsCode: string;
  nameEn: string;
  nameAr: string;
  isSummary: boolean;
  isMilestone: boolean;
  durationDays: number;
  earlyStart: string;
  earlyFinish: string;
  baselineStart: string;
  baselineFinish: string;
  totalFloatDays: number;
  isCritical: boolean;
  plannedPercent: number;
  actualPercent: number;
  costCodeId: string | null;
  plannedCost: number;
  tradeNameEn: string;
  tradeNameAr: string;
  rowVersion: number;
}

export interface TaskDependencyDto {
  id: string;
  projectId: string;
  predecessorId: string;
  successorId: string;
  type: DependencyType;
  lagDays: number;
}

export interface CalendarExceptionDto {
  id: string;
  nameEn: string;
  nameAr: string;
  startDate: string;
  endDate: string;
  capacityFactor: number;
  kind: "holiday" | "ramadan" | "summer-ban" | "shutdown";
  isTentative: boolean;
}

export interface WorkCalendarDto {
  id: string;
  countryCode: CountryCode;
  nameEn: string;
  nameAr: string;
  weekendDays: readonly number[];
  hoursPerDay: number;
  exceptions: CalendarExceptionDto[];
}

export interface CostCodeDto {
  id: string;
  projectId: string;
  code: string;
  nameEn: string;
  nameAr: string;
  unit: string;
  boqQuantity: number;
}

export interface BudgetLineDto {
  id: string;
  projectId: string;
  costCodeId: string;
  originalBudget: number;
  approvedChanges: number;
  currentBudget: number;
  committedAmount: number;
  actualAmount: number;
  plannedToDate: number;
}

export interface ActualCostDto {
  id: string;
  projectId: string;
  costCodeId: string;
  postedDate: string;
  referenceNo: string;
  descriptionEn: string;
  descriptionAr: string;
  vendorName: string;
  transactionCurrency: CurrencyCode;
  transactionAmount: number;
  exchangeRate: number;
  rateDate: string;
  baseAmount: number;
  taxCode: string;
  taxAmount: number;
  isReversal: boolean;
}

export interface VendorDto {
  id: string;
  countryCode: CountryCode;
  nameEn: string;
  nameAr: string;
  taxRegistrationNo: string;
  tradeEn: string;
  tradeAr: string;
}

export interface PurchaseOrderDto {
  id: string;
  projectId: string;
  poNumber: string;
  vendorId: string;
  costCodeId: string;
  titleEn: string;
  titleAr: string;
  currencyCode: CurrencyCode;
  amount: number;
  status: PoStatus;
  overrideReason: string | null;
  issuedDate: string;
}

export interface ProgressCertificateDto {
  id: string;
  projectId: string;
  certificateNo: string;
  periodEnd: string;
  currencyCode: CurrencyCode;
  grossCertified: number;
  retentionHeld: number;
  taxCode: string;
  taxAmount: number;
  netPayable: number;
  status: "Draft" | "Submitted" | "Certified";
}

export interface VariationOrderDto {
  id: string;
  projectId: string;
  voNumber: string;
  titleEn: string;
  titleAr: string;
  costImpact: number;
  timeImpactDays: number;
  status: "Pending" | "Approved" | "Rejected";
}

export interface DailySiteReportDto {
  id: string;
  projectId: string;
  reportDate: string;
  weatherEn: string;
  weatherAr: string;
  headcount: number;
  summaryEn: string;
  summaryAr: string;
  submittedBy: string;
  syncStatus: "Synced" | "PendingSync";
}

export interface DocumentItemDto {
  id: string;
  projectId: string;
  code: string;
  titleEn: string;
  titleAr: string;
  category: "Drawings" | "BOQ" | "Submittals" | "Contracts" | "Photos";
  version: string;
  uploadedBy: string;
  uploadedAt: string;
  sizeLabel: string;
}

export interface AiAttentionItemDto {
  id: string;
  projectId: string;
  projectCode: string;
  projectNameEn: string;
  projectNameAr: string;
  severity: "critical" | "at-risk" | "opportunity";
  categoryLabelEn: string;
  categoryLabelAr: string;
  titleEn: string;
  titleAr: string;
  rationaleEn: string;
  rationaleAr: string;
  impactLabelEn: string;
  impactLabelAr: string;
  primaryActionEn: string;
  primaryActionAr: string;
  detectedAgoEn: string;
  detectedAgoAr: string;
  status: "active" | "snoozed" | "dismissed";
}

export interface AiDiffRowDto {
  id: string;
  wbsCode: string;
  taskNameEn: string;
  taskNameAr: string;
  changeKind: "Modified" | "Added" | "Removed";
  baselineDays: number;
  proposedDays: number;
  confidencePct: number;
  impactNoteEn: string;
  impactNoteAr: string;
  decision: "pending" | "accepted" | "rejected";
}

export interface AiPlanDraftDto {
  id: string;
  projectId: string;
  confidencePct: number;
  baselineTotalDays: number;
  proposedTotalDays: number;
  estimatedSavingsAmount: number;
  currencyCode: CurrencyCode;
  rows: AiDiffRowDto[];
}

export interface UserDto {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  titleEn: string;
  titleAr: string;
  canViewCosts: boolean;
}

export interface AuditLogEntryDto {
  id: string;
  timestamp: string;
  actorName: string;
  module: string;
  action: string;
  entitySummary: string;
  diffSummary: string;
}

export interface CashExposurePointDto {
  month: string;
  plannedPv: number;
  certifiedBilling: number;
  actualCollected: number;
}

export interface RetentionBucketDto {
  labelEn: string;
  labelAr: string;
  amountInBase: number;
  currencyCode: CurrencyCode;
}
