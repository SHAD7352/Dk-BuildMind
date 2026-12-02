"use client";

import * as React from "react";
import { useLocale } from "next-intl";
import type { ColumnDef } from "@tanstack/react-table";
import {
  FileText,
  History,
  Plus,
  Search,
  UploadCloud,
} from "lucide-react";
import { toast } from "sonner";
import type { DocumentItemDto, ProjectDto } from "@/lib/api/contracts";
import type { Locale } from "@/i18n/config";
import { formatDate } from "@/lib/format";
import { BdiText, DataTable } from "@/components/data";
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
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

export interface DocumentsViewProps {
  project: ProjectDto;
  initialDocuments: DocumentItemDto[];
}

const CATEGORIES: Array<DocumentItemDto["category"] | "All"> = [
  "All",
  "Drawings",
  "BOQ",
  "Submittals",
  "Contracts",
  "Photos",
];

const ALLOWED_EXTENSIONS = [".pdf", ".dwg", ".xlsx", ".xls", ".docx", ".png", ".jpg"];
const MAX_FILE_BYTES = 50 * 1024 * 1024;

function buildUploadedDoc(params: {
  projectId: string;
  code: string;
  titleEn: string;
  titleAr: string;
  category: DocumentItemDto["category"];
  sizeBytes: number;
}): DocumentItemDto {
  const sizeMb = Math.max(0.1, params.sizeBytes / (1024 * 1024));
  return {
    id: `doc-${crypto.randomUUID().slice(0, 8)}`,
    projectId: params.projectId,
    code: params.code.trim().toUpperCase(),
    titleEn: params.titleEn.trim(),
    titleAr: params.titleAr.trim() || params.titleEn.trim(),
    category: params.category,
    version: "Rev 01",
    uploadedBy: "System Administrator",
    uploadedAt: "2026-12-02",
    sizeLabel: `${sizeMb.toFixed(1)} MB`,
  };
}

export function DocumentsView({ project, initialDocuments }: DocumentsViewProps) {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";

  const [documents, setDocuments] = React.useState<DocumentItemDto[]>(initialDocuments);
  const [categoryFilter, setCategoryFilter] = React.useState<
    DocumentItemDto["category"] | "All"
  >("All");
  const [query, setQuery] = React.useState("");
  const [historyDoc, setHistoryDoc] = React.useState<DocumentItemDto | null>(null);
  const [uploadOpen, setUploadOpen] = React.useState(false);

  const [newCode, setNewCode] = React.useState("DWG-MEP-R01");
  const [newTitleEn, setNewTitleEn] = React.useState("");
  const [newTitleAr, setNewTitleAr] = React.useState("");
  const [newCategory, setNewCategory] =
    React.useState<DocumentItemDto["category"]>("Drawings");
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [fileError, setFileError] = React.useState<string | null>(null);

  const filteredDocs = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return documents.filter((doc) => {
      if (categoryFilter !== "All" && doc.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        doc.code.toLowerCase().includes(q) ||
        doc.titleEn.toLowerCase().includes(q) ||
        doc.titleAr.toLowerCase().includes(q)
      );
    });
  }, [categoryFilter, documents, query]);

  const handleFilePick = (file: File | null) => {
    setFileError(null);
    if (!file) {
      setSelectedFile(null);
      return;
    }
    const lowerName = file.name.toLowerCase();
    const hasAllowedExt = ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
    if (!hasAllowedExt) {
      setFileError(
        isAr
          ? `صيغة غير مدعومة. الصيغ المسموحة: ${ALLOWED_EXTENSIONS.join(", ")}`
          : `Unsupported extension. Allowed: ${ALLOWED_EXTENSIONS.join(", ")}`,
      );
      setSelectedFile(null);
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setFileError(
        isAr
          ? "يتجاوز الملف الحد الأقصى المسموح به (50 ميجابايت)."
          : "File exceeds the 50 MB single-upload limit.",
      );
      setSelectedFile(null);
      return;
    }
    setSelectedFile(file);
    if (!newTitleEn) {
      setNewTitleEn(file.name.replace(/\.[^.]+$/, ""));
    }
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode.trim() || !newTitleEn.trim()) {
      toast.error(
        isAr
          ? "يرجى إدخال رمز المستند وعنوانه."
          : "Enter a document code and title before uploading.",
      );
      return;
    }
    const doc = buildUploadedDoc({
      projectId: project.id,
      code: newCode,
      titleEn: newTitleEn,
      titleAr: newTitleAr,
      category: newCategory,
      sizeBytes: selectedFile?.size ?? 2_400_000,
    });
    setDocuments((prev) => [doc, ...prev]);
    setUploadOpen(false);
    setNewTitleEn("");
    setNewTitleAr("");
    setSelectedFile(null);
    toast.success(
      isAr
        ? `تمت إضافة المستند ${doc.code} (محاكاة محلية بدون رفع S3).`
        : `Registered ${doc.code} locally (mock storage preview).`,
    );
  };

  const columns = React.useMemo<ColumnDef<DocumentItemDto>[]>(
    () => [
      {
        accessorKey: "code",
        header: isAr ? "الرمز" : "Doc Code",
        cell: ({ row }) => (
          <span className="font-mono text-xs font-semibold text-primary">
            <BdiText>{row.original.code}</BdiText>
          </span>
        ),
      },
      {
        accessorKey: "titleEn",
        header: isAr ? "عنوان المستند" : "Document Title",
        cell: ({ row }) => (
          <div className="flex items-center gap-2 text-xs font-medium text-foreground">
            <FileText className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
            <span>{isAr ? row.original.titleAr : row.original.titleEn}</span>
          </div>
        ),
      },
      {
        accessorKey: "category",
        header: isAr ? "التصنيف" : "Category",
        cell: ({ row }) => <Badge variant="muted">{row.original.category}</Badge>,
      },
      {
        accessorKey: "version",
        header: isAr ? "الإصدار" : "Revision",
        cell: ({ row }) => (
          <Badge variant="default" className="font-mono">
            <BdiText>{row.original.version}</BdiText>
          </Badge>
        ),
      },
      {
        accessorKey: "uploadedBy",
        header: isAr ? "بواسطة" : "Uploaded By",
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground">{row.original.uploadedBy}</span>
        ),
      },
      {
        accessorKey: "uploadedAt",
        header: isAr ? "التاريخ" : "Date",
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground tabular-nums">
            <BdiText>
              {formatDate(row.original.uploadedAt, {
                locale,
                timeZone: project.timeZoneId,
              })}
            </BdiText>
          </span>
        ),
      },
      {
        accessorKey: "sizeLabel",
        header: isAr ? "الحجم" : "Size",
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground tabular-nums">
            <BdiText>{row.original.sizeLabel}</BdiText>
          </span>
        ),
      },
      {
        id: "history",
        header: "",
        cell: ({ row }) => (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={(e) => {
              e.stopPropagation();
              setHistoryDoc(row.original);
            }}
            aria-label={isAr ? "سجل الإصدارات" : "Version history"}
          >
            <History className="size-3.5" aria-hidden="true" />
          </Button>
        ),
      },
    ],
    [isAr, locale, project.timeZoneId],
  );

  return (
    <div className="flex flex-col gap-3">
      {/* Filter & Upload Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-border bg-card px-3 py-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={cn(
                "rounded-xs border px-2.5 py-1 text-xs font-medium",
                categoryFilter === cat
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-muted/40 text-muted-foreground hover:text-foreground",
              )}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 start-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={isAr ? "بحث برمز المستند أو العنوان..." : "Search code or title..."}
              aria-label={isAr ? "بحث في المستندات" : "Search project documents"}
              className="h-8 w-56 ps-8 text-xs"
            />
          </div>
          <Button type="button" size="sm" onClick={() => setUploadOpen(true)}>
            <Plus className="size-3.5" aria-hidden="true" />
            <span>{isAr ? "رفع مستند" : "Upload Document"}</span>
          </Button>
        </div>
      </div>

      <DataTable
        data={filteredDocs}
        columns={columns}
        onRowClick={(row) => setHistoryDoc(row)}
        emptyTitle={isAr ? "لا توجد مستندات" : "No documents match filter"}
        onResetFilters={() => {
          setCategoryFilter("All");
          setQuery("");
        }}
      />

      {/* Version History Drawer */}
      <Sheet
        open={historyDoc !== null}
        onOpenChange={(next) => {
          if (!next) setHistoryDoc(null);
        }}
      >
        <SheetContent side="end" className="w-full sm:max-w-md">
          {historyDoc ? (
            <>
              <SheetHeader className="border-b border-border pb-3">
                <Badge variant="muted" className="w-fit font-mono">
                  <BdiText>{historyDoc.code}</BdiText>
                </Badge>
                <SheetTitle>{isAr ? historyDoc.titleAr : historyDoc.titleEn}</SheetTitle>
                <SheetDescription>
                  {isAr
                    ? "سجل المراجعات والتواقيع الهندسية"
                    : "Revision history and submittal review trail"}
                </SheetDescription>
              </SheetHeader>
              <div className="flex flex-col gap-3 p-4 text-xs">
                <div className="rounded-sm border border-primary/30 bg-primary/5 p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-semibold text-primary">
                      {historyDoc.version} (Current)
                    </span>
                    <span className="text-muted-foreground">
                      <BdiText>{historyDoc.sizeLabel}</BdiText>
                    </span>
                  </div>
                  <p className="mt-1 text-foreground">
                    {isAr ? "تم الرفع بواسطة" : "Uploaded by"} {historyDoc.uploadedBy}
                  </p>
                  <p className="text-muted-foreground">
                    <BdiText>
                      {formatDate(historyDoc.uploadedAt, {
                        locale,
                        timeZone: project.timeZoneId,
                      })}
                    </BdiText>
                  </p>
                </div>
                <div className="rounded-sm border border-border p-3 text-muted-foreground">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-semibold text-foreground">Rev 00</span>
                    <span>Initial Issue for Construction</span>
                  </div>
                  <p className="mt-1">Archived baseline submittal snapshot.</p>
                </div>
              </div>
            </>
          ) : null}
        </SheetContent>
      </Sheet>

      {/* Mock Upload Dialog */}
      <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{isAr ? "رفع مستند جديد" : "Upload Project Document"}</DialogTitle>
            <DialogDescription>
              {isAr
                ? "تحقق محلي من نوع الملف وحجمه (حد أقصى 50 ميجابايت)."
                : "Validates file extension and size locally (mock mode — no external upload)."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleUploadSubmit} className="flex flex-col gap-3 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <Label htmlFor="doc-code">{isAr ? "رمز المستند" : "Document Code"}</Label>
                <Input
                  id="doc-code"
                  value={newCode}
                  onChange={(e) => setNewCode(e.target.value)}
                  required
                />
              </div>
              <div className="flex flex-col gap-1">
                <Label htmlFor="doc-cat">{isAr ? "التصنيف" : "Category"}</Label>
                <Select
                  value={newCategory}
                  onValueChange={(v) => setNewCategory(v as DocumentItemDto["category"])}
                >
                  <SelectTrigger id="doc-cat">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Drawings">Drawings</SelectItem>
                    <SelectItem value="BOQ">BOQ</SelectItem>
                    <SelectItem value="Submittals">Submittals</SelectItem>
                    <SelectItem value="Contracts">Contracts</SelectItem>
                    <SelectItem value="Photos">Photos</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <Label htmlFor="doc-title-en">{isAr ? "العنوان (إنجليزي)" : "Title (English)"}</Label>
              <Input
                id="doc-title-en"
                value={newTitleEn}
                onChange={(e) => setNewTitleEn(e.target.value)}
                required
              />
            </div>

            <div className="flex flex-col gap-1">
              <Label htmlFor="doc-title-ar">{isAr ? "العنوان (عربي)" : "Title (Arabic)"}</Label>
              <Input
                id="doc-title-ar"
                value={newTitleAr}
                onChange={(e) => setNewTitleAr(e.target.value)}
              />
            </div>

            <label
              htmlFor="doc-file-input"
              className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-sm border border-dashed border-border bg-muted/20 p-4 text-center hover:bg-muted/40"
            >
              <UploadCloud className="size-6 text-primary" aria-hidden="true" />
              <span className="font-medium text-foreground">
                {selectedFile
                  ? selectedFile.name
                  : isAr
                    ? "اختر ملفًا (PDF, DWG, XLSX, PNG — حد 50MB)"
                    : "Choose file (PDF, DWG, XLSX, DOCX, PNG/JPG — max 50 MB)"}
              </span>
              <input
                id="doc-file-input"
                type="file"
                accept={ALLOWED_EXTENSIONS.join(",")}
                onChange={(e) => handleFilePick(e.target.files?.[0] ?? null)}
                className="sr-only"
              />
            </label>
            {fileError ? (
              <p role="alert" className="font-medium text-status-critical">
                {fileError}
              </p>
            ) : null}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setUploadOpen(false)}>
                {isAr ? "إلغاء" : "Cancel"}
              </Button>
              <Button type="submit" disabled={Boolean(fileError)}>
                {isAr ? "حفظ المستند" : "Register Document"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
