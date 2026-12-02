import { z } from "zod";

export const createProjectSchema = z.object({
  code: z.string().trim().min(2).max(24),
  nameEn: z.string().trim().min(2).max(160),
  nameAr: z.string().trim().min(2).max(160),
  cityEn: z.string().trim().min(2).max(120),
  countryCode: z.enum(["AE", "SA", "QA", "KW", "OM", "BH", "IN"]),
  currencyCode: z.enum(["AED", "SAR", "QAR", "KWD", "OMR", "BHD", "INR", "USD", "EUR"]),
  sanctionedBudget: z.coerce.number().positive(),
  startDate: z.string().min(8),
  targetFinishDate: z.string().min(8),
});

export const updateTaskSchema = z.object({
  taskId: z.string().min(1),
  nameEn: z.string().trim().min(1).max(200).optional(),
  durationDays: z.coerce.number().min(0).max(3650).optional(),
  actualPercent: z.coerce.number().min(0).max(100).optional(),
});

export const createPurchaseOrderSchema = z.object({
  projectId: z.string().min(1),
  vendorId: z.string().min(1),
  costCodeId: z.string().min(1),
  titleEn: z.string().trim().min(2).max(200),
  amount: z.coerce.number().positive(),
  overrideReason: z.string().trim().max(400).optional().nullable(),
});

export const createDailyReportSchema = z.object({
  projectId: z.string().min(1),
  reportDate: z.string().min(8),
  weatherEn: z.string().trim().min(2).max(120),
  headcount: z.coerce.number().int().min(0).max(50000),
  summaryEn: z.string().trim().min(3).max(1000),
});
