"use client";

import * as React from "react";
import { toast } from "sonner";
import type { WbsTaskDto } from "@/lib/api/contracts";
import { parseExcelTsv } from "../lib/wbs-tree";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const SAMPLE_TSV = "MEP Roof Chiller Pad\t8\t125000\nAcoustic Louver Install\t10\t240000";

export function BulkPasteDialog({
  open,
  onOpenChange,
  projectId,
  onImportTasks,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
  onImportTasks: (tasks: WbsTaskDto[]) => void;
}) {
  const [tsvText, setTsvText] = React.useState(SAMPLE_TSV);
  const preview = parseExcelTsv(tsvText, projectId);

  const handleConfirm = () => {
    if (preview.length === 0) {
      toast.error("Paste at least one row from Excel or CSV.");
      return;
    }
    onImportTasks(preview);
    toast.success(`Imported ${preview.length} tasks into WBS grid`);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Paste Tasks from Excel (Tab-Separated)</DialogTitle>
          <DialogDescription>
            Format: Task Name [Tab] Duration Days [Tab] Planned Cost
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-2">
          <Label htmlFor="bulk-tsv">Pasted Rows</Label>
          <Textarea
            id="bulk-tsv"
            rows={5}
            value={tsvText}
            onChange={(e) => setTsvText(e.target.value)}
            className="font-mono"
          />
          <div className="text-xs text-muted-foreground">
            Preview: <strong>{preview.length}</strong> parsed tasks ready to append.
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="button" onClick={handleConfirm}>
            Import {preview.length} Tasks
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
