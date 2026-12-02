import type { AuditLogEntryDto, UserDto } from "@/lib/api/contracts";

export const MOCK_USERS: UserDto[] = [
  {
    id: "usr-pm-1",
    name: "Er. Rajesh Verma, PMP",
    email: "rajesh.verma@dkbuildmind.example",
    role: "PM",
    titleEn: "Portfolio Director (MENA & India)",
    titleAr: "مدير المحفظة التنفيذي (الشرق الأوسط والهند)",
    canViewCosts: true,
  },
  {
    id: "usr-pln-1",
    name: "Eng. Tariq Al-Mansoor",
    email: "tariq.mansoor@dkbuildmind.example",
    role: "Planner",
    titleEn: "Lead Planning Engineer",
    titleAr: "كبير مهندسي التخطيط والجدولة",
    canViewCosts: true,
  },
  {
    id: "usr-qs-1",
    name: "Priya Nair, RICS",
    email: "priya.nair@dkbuildmind.example",
    role: "QS",
    titleEn: "Senior Quantity Surveyor",
    titleAr: "مهندسة كميات وتكاليف أول",
    canViewCosts: true,
  },
  {
    id: "usr-site-1",
    name: "Eng. Khalid Omar",
    email: "khalid.omar@dkbuildmind.example",
    role: "SiteEngineer",
    titleEn: "Site Engineer (Cost-Restricted)",
    titleAr: "مهندس موقع (بدون صلاحية التكاليف)",
    canViewCosts: false,
  },
];

export const MOCK_AUDIT_LOG: AuditLogEntryDto[] = [
  {
    id: "aud-1",
    timestamp: "2026-12-02T14:20:00Z",
    actorName: "Er. Rajesh Verma, PMP",
    module: "Procurement",
    action: "CertificateApproved",
    entitySummary: "DXB-BC-01 · IPC-09",
    diffSummary: "Status: Submitted -> Certified (AED 17,388,000.00)",
  },
  {
    id: "aud-2",
    timestamp: "2026-12-02T11:05:00Z",
    actorName: "Eng. Tariq Al-Mansoor",
    module: "Scheduling",
    action: "ScheduleRecalculated",
    entitySummary: "DXB-BC-01 · WBS 2.2",
    diffSummary: "EarlyFinish shifted +2d due to facade clearance hold",
  },
  {
    id: "aud-3",
    timestamp: "2026-12-01T16:42:00Z",
    actorName: "Priya Nair, RICS",
    module: "Costing",
    action: "ReversalPosted",
    entitySummary: "BOM-CH-04 · REV-RA-13-ADJ",
    diffSummary: "Posted reversal entry -₹1,85,000.00 on Cost Code 03-100",
  },
];
