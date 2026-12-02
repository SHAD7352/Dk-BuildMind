"use client";

import * as React from "react";
import { useLocale } from "next-intl";
import { Link2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { DependencyType, TaskDependencyDto, WbsTaskDto } from "@/lib/api/contracts";
import type { Locale } from "@/i18n/config";
import { wouldCreateDependencyCycle } from "../lib/wbs-tree";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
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

export function DependencyPickerDialog({
  open,
  onOpenChange,
  projectId,
  tasks,
  dependencies,
  onAddDependency,
  onRemoveDependency,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
  tasks: WbsTaskDto[];
  dependencies: TaskDependencyDto[];
  onAddDependency: (dep: TaskDependencyDto) => void;
  onRemoveDependency: (id: string) => void;
}) {
  const locale = useLocale() as Locale;
  const leafTasks = tasks.filter((t) => !t.isSummary);
  const [predId, setPredId] = React.useState(leafTasks[0]?.id ?? "");
  const [succId, setSuccId] = React.useState(leafTasks[1]?.id ?? "");
  const [type, setType] = React.useState<DependencyType>("FS");
  const [lagDays, setLagDays] = React.useState("0");

  const taskLabel = (id: string) => {
    const task = tasks.find((t) => t.id === id);
    if (!task) return id;
    return `${task.wbsCode} · ${locale === "ar" ? task.nameAr : task.nameEn}`;
  };

  const handleAdd = () => {
    if (!predId || !succId) return;
    if (wouldCreateDependencyCycle(dependencies, predId, succId)) {
      toast.error("Cannot add link: circular dependency cycle detected.");
      return;
    }
    const parsedLag = Number.parseInt(lagDays, 10);
    onAddDependency({
      id: `dep-${Date.now()}`,
      projectId,
      predecessorId: predId,
      successorId: succId,
      type,
      lagDays: Number.isFinite(parsedLag) ? parsedLag : 0,
    });
    toast.success("Dependency link added");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Task Dependencies (FS · SS · FF · SF)</DialogTitle>
          <DialogDescription>
            Link activities with positive or negative lag days. Cycles are rejected automatically.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
          <div className="flex flex-col gap-1 sm:col-span-2">
            <Label htmlFor="dep-pred">Predecessor</Label>
            <Select value={predId} onValueChange={setPredId}>
              <SelectTrigger id="dep-pred">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {leafTasks.map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    {t.wbsCode} {locale === "ar" ? t.nameAr : t.nameEn}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1 sm:col-span-2">
            <Label htmlFor="dep-succ">Successor</Label>
            <Select value={succId} onValueChange={setSuccId}>
              <SelectTrigger id="dep-succ">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {leafTasks.map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    {t.wbsCode} {locale === "ar" ? t.nameAr : t.nameEn}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1">
            <Label htmlFor="dep-type">Type</Label>
            <Select value={type} onValueChange={(v) => setType(v as DependencyType)}>
              <SelectTrigger id="dep-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="FS">FS</SelectItem>
                <SelectItem value="SS">SS</SelectItem>
                <SelectItem value="FF">FF</SelectItem>
                <SelectItem value="SF">SF</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1">
            <Label htmlFor="dep-lag">Lag (days)</Label>
            <Input
              id="dep-lag"
              type="number"
              value={lagDays}
              onChange={(e) => setLagDays(e.target.value)}
            />
          </div>

          <div className="flex items-end sm:col-span-2">
            <Button type="button" onClick={handleAdd} className="w-full">
              <Link2 className="size-3.5" aria-hidden="true" />
              <span>Add Dependency</span>
            </Button>
          </div>
        </div>

        <div className="max-h-52 divide-y divide-border overflow-y-auto rounded-sm border border-border">
          {dependencies.length === 0 ? (
            <div className="p-3 text-center text-xs text-muted-foreground">
              No dependencies defined yet.
            </div>
          ) : (
            dependencies.map((dep) => (
              <div
                key={dep.id}
                className="flex items-center justify-between gap-2 px-3 py-2 text-xs"
              >
                <span className="truncate">
                  <strong>{taskLabel(dep.predecessorId)}</strong> →{" "}
                  <strong>{taskLabel(dep.successorId)}</strong> ({dep.type}
                  {dep.lagDays !== 0 ? ` ${dep.lagDays > 0 ? `+${dep.lagDays}` : dep.lagDays}d` : ""})
                </span>
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label="Remove dependency"
                  onClick={() => onRemoveDependency(dep.id)}
                >
                  <Trash2 className="size-3.5 text-status-critical" aria-hidden="true" />
                </Button>
              </div>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
