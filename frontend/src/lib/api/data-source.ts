import type {
  ActualCostDto,
  AiAttentionItemDto,
  AiPlanDraftDto,
  AuditLogEntryDto,
  BudgetLineDto,
  CashExposurePointDto,
  CostCodeDto,
  DailySiteReportDto,
  DocumentItemDto,
  EvmSnapshotDto,
  ProgressCertificateDto,
  ProjectDto,
  PurchaseOrderDto,
  RetentionBucketDto,
  TaskDependencyDto,
  UserDto,
  VariationOrderDto,
  VendorDto,
  WbsTaskDto,
  WorkCalendarDto,
} from "./contracts";

export interface DataSource {
  projects: {
    list: () => Promise<ProjectDto[]>;
    getById: (projectId: string) => Promise<ProjectDto | null>;
    getCashExposure: (projectId: string) => Promise<CashExposurePointDto[]>;
    getRetentionBuckets: () => Promise<RetentionBucketDto[]>;
  };
  scheduling: {
    listTasks: (projectId: string) => Promise<WbsTaskDto[]>;
    listDependencies: (projectId: string) => Promise<TaskDependencyDto[]>;
    getCalendar: (calendarId: string) => Promise<WorkCalendarDto | null>;
    listCalendars: () => Promise<WorkCalendarDto[]>;
    updateTask: (
      projectId: string,
      taskId: string,
      patch: Partial<Pick<WbsTaskDto, "nameEn" | "durationDays" | "actualPercent">>,
    ) => Promise<WbsTaskDto>;
  };
  costing: {
    getEvmSnapshot: (projectId: string, asOfDate?: string) => Promise<EvmSnapshotDto | null>;
    listCostCodes: (projectId: string) => Promise<CostCodeDto[]>;
    listBudgetLines: (projectId: string) => Promise<BudgetLineDto[]>;
    listActualCosts: (projectId: string, costCodeId?: string) => Promise<ActualCostDto[]>;
  };
  procurement: {
    listVendors: () => Promise<VendorDto[]>;
    listPurchaseOrders: (projectId: string) => Promise<PurchaseOrderDto[]>;
    listCertificates: (projectId: string) => Promise<ProgressCertificateDto[]>;
    listVariationOrders: (projectId: string) => Promise<VariationOrderDto[]>;
  };
  progress: {
    listDailyReports: (projectId: string) => Promise<DailySiteReportDto[]>;
    listDocuments: (projectId: string) => Promise<DocumentItemDto[]>;
  };
  ai: {
    listAttentionQueue: () => Promise<AiAttentionItemDto[]>;
    updateAttentionStatus: (
      id: string,
      status: AiAttentionItemDto["status"],
    ) => Promise<AiAttentionItemDto>;
    getPlanDraft: (projectId: string) => Promise<AiPlanDraftDto | null>;
  };
  admin: {
    listUsers: () => Promise<UserDto[]>;
    listAuditLog: () => Promise<AuditLogEntryDto[]>;
  };
}
