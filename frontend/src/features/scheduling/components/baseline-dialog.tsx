"use client";

import * as React from "react";
import { toast } from "sonner";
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

export function BaselineDialog({
  open,
  onOpenChange,
  taskCount,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  taskCount: number;
}) {
  const [name, setName] = React.useState("Baseline Rev 2.2 (Dec 2026)");

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success(`Saved "${name}" across ${taskCount} WBS items`);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Save Schedule Baseline Snapshot</DialogTitle>
          <DialogDescription>
            Locks current planned start, finish, and budget dates for future variance tracking.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSave} className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <Label htmlFor="baseline-name">Baseline Name</Label>
            <Input
              id="baseline-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Baseline</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
