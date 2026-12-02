import type {
  ProgressCertificateDto,
  PurchaseOrderDto,
  VariationOrderDto,
  VendorDto,
} from "@/lib/api/contracts";

export const MOCK_VENDORS: VendorDto[] = [
  {
    id: "vnd-ae-1",
    countryCode: "AE",
    nameEn: "Al Ghurair Facade LLC",
    nameAr: "الغرير للواجهات المعمارية ذ.م.م",
    taxRegistrationNo: "100239485100003",
    tradeEn: "Unitized Curtain Wall",
    tradeAr: "الواجهات الزجاجية",
  },
  {
    id: "vnd-kw-1",
    countryCode: "KW",
    nameEn: "Gulf CleanTech Engineering",
    nameAr: "شركة الخليج للتقنية النظيفة",
    taxRegistrationNo: "KW-VND-4410",
    tradeEn: "Cleanroom & HEPA HVAC",
    tradeAr: "الغرف النظيفة والتكييف",
  },
  {
    id: "vnd-in-1",
    countryCode: "IN",
    nameEn: "UltraTech In-Situ Concrete",
    nameAr: "ألترا تك للخرسانة الجاهزة",
    taxRegistrationNo: "27AAACU1234G1Z2",
    tradeEn: "Ready Mix Concrete",
    tradeAr: "الخرسانة الجاهزة",
  },
];

export const MOCK_PURCHASE_ORDERS: PurchaseOrderDto[] = [
  {
    id: "po-dxb-1",
    projectId: "proj-dxb-01",
    poNumber: "PO-DXB-2026-041",
    vendorId: "vnd-ae-1",
    costCodeId: "cc-dxb-02",
    titleEn: "Tower Crane 2 Facade Hoist Bracket Package",
    titleAr: "حزمة تثبيت واجهات الرافعة البرجية ٢",
    currencyCode: "AED",
    amount: 2_850_000,
    status: "Issued",
    overrideReason: null,
    issuedDate: "2026-11-28",
  },
  {
    id: "po-bom-1",
    projectId: "proj-bom-04",
    poNumber: "PO-BOM-2026-118",
    vendorId: "vnd-in-1",
    costCodeId: "cc-bom-01",
    titleEn: "M45 Concrete Pumping & High-Rise Boom Allocation",
    titleAr: "توريد وضخ خرسانة M45 للأدوار العليا",
    currencyCode: "INR",
    amount: 14_500_000,
    status: "Approved",
    overrideReason: null,
    issuedDate: "2026-12-01",
  },
];

export const MOCK_CERTIFICATES: ProgressCertificateDto[] = [
  {
    id: "cert-dxb-9",
    projectId: "proj-dxb-01",
    certificateNo: "IPC-09",
    periodEnd: "2026-11-30",
    currencyCode: "AED",
    grossCertified: 18_400_000,
    retentionHeld: 1_840_000,
    taxCode: "AE_VAT_STD",
    taxAmount: 828_000,
    netPayable: 17_388_000,
    status: "Certified",
  },
  {
    id: "cert-bom-14",
    projectId: "proj-bom-04",
    certificateNo: "RA-14",
    periodEnd: "2026-11-30",
    currencyCode: "INR",
    grossCertified: 24_500_000,
    retentionHeld: 1_225_000,
    taxCode: "IN_GST_18",
    taxAmount: 4_189_500,
    netPayable: 27_464_500,
    status: "Certified",
  },
];

export const MOCK_VARIATION_ORDERS: VariationOrderDto[] = [
  {
    id: "vo-dxb-3",
    projectId: "proj-dxb-01",
    voNumber: "VO-003",
    titleEn: "Upgraded Acoustic Double-Glazing on Marina Elevation",
    titleAr: "ترقية العزل الصوتي للزجاج المزدوج بواجهة المارينا",
    costImpact: 5_000_000,
    timeImpactDays: 4,
    status: "Approved",
  },
  {
    id: "vo-bom-2",
    projectId: "proj-bom-04",
    voNumber: "CO-002",
    titleEn: "Shear Wall Core Rebar Coupler Substitution",
    titleAr: "استبدال وصلات تسليح جدران القص",
    costImpact: 5_000_000,
    timeImpactDays: 0,
    status: "Approved",
  },
];
