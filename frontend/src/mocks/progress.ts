import type { DailySiteReportDto, DocumentItemDto } from "@/lib/api/contracts";

export const MOCK_DAILY_REPORTS: DailySiteReportDto[] = [
  {
    id: "dsr-dxb-1",
    projectId: "proj-dxb-01",
    reportDate: "2026-12-02",
    weatherEn: "26°C Clear — Light coastal breeze",
    weatherAr: "٢٦°م صافٍ — رياح ساحلية خفيفة",
    headcount: 342,
    summaryEn: "Completed core pour L31; awaiting customs release for 18 curtain wall panels.",
    summaryAr: "اكتمال صب النواة للطابق ٣١؛ بانتظار الإفراج الجمركي عن ١٨ لوح واجهة.",
    submittedBy: "Eng. Khalid Omar",
    syncStatus: "Synced",
  },
  {
    id: "dsr-bom-1",
    projectId: "proj-bom-04",
    reportDate: "2026-12-02",
    weatherEn: "29°C Humid — Dry site conditions",
    weatherAr: "٢٩°م رطب — حالة موقع جافة",
    headcount: 298,
    summaryEn: "Shear wall shuttering L8 at 85%; M45 pump line cleared after brief blockage.",
    summaryAr: "شدة جدران القص الطابق ٨ بنسبة ٨٥٪؛ معالجة انسداد خط المضخة.",
    submittedBy: "Er. Vikram Rao",
    syncStatus: "Synced",
  },
];

export const MOCK_DOCUMENTS: DocumentItemDto[] = [
  {
    id: "doc-dxb-1",
    projectId: "proj-dxb-01",
    code: "DWG-STR-L32-R04",
    titleEn: "Tower Core & Transfer Beam Structural Shop Drawing",
    titleAr: "مخطط تنفيذي إنشائي للنواة والجسر التحويلي",
    category: "Drawings",
    version: "Rev 04",
    uploadedBy: "Eng. Tariq Al-Mansoor",
    uploadedAt: "2026-11-29",
    sizeLabel: "4.8 MB",
  },
  {
    id: "doc-bom-1",
    projectId: "proj-bom-04",
    code: "BOQ-RCC-REV03",
    titleEn: "Tower C Superstructure Bill of Quantities",
    titleAr: "جدول كميات الهيكل الخرساني للبرج ج",
    category: "BOQ",
    version: "Rev 03",
    uploadedBy: "Er. Rajesh Verma, PMP",
    uploadedAt: "2026-11-18",
    sizeLabel: "1.2 MB",
  },
];
