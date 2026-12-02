"use client";

import * as React from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { createProjectSchema, type ProjectDto } from "@/lib/api";
import { COUNTRY_PACKS } from "@/lib/regional/country-packs";
import type { CountryCode } from "@/lib/format/currencies";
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

type CreateProjectInput = {
  code: string;
  nameEn: string;
  nameAr: string;
  cityEn: string;
  countryCode: CountryCode;
  currencyCode: ProjectDto["currencyCode"];
  sanctionedBudget: number;
  startDate: string;
  targetFinishDate: string;
};

function buildProjectDto(values: CreateProjectInput): ProjectDto {
  const pack = COUNTRY_PACKS[values.countryCode];
  return {
    id: `proj-${crypto.randomUUID().slice(0, 8)}`,
    code: values.code,
    nameEn: values.nameEn,
    nameAr: values.nameAr,
    cityEn: values.cityEn,
    cityAr: values.cityEn,
    countryCode: values.countryCode,
    currencyCode: values.currencyCode,
    timeZoneId: pack.defaultTimeZone,
    calendarId: `cal-${values.countryCode.toLowerCase()}`,
    typologyEn: "Commercial & Infrastructure",
    typologyAr: "تجاري وبنية تحتية",
    contractFormEn: pack.contractGovernanceEn,
    contractFormAr: pack.contractGovernanceAr,
    taxRegistrationNo: "PENDING",
    startDate: values.startDate,
    targetFinishDate: values.targetFinishDate,
    forecastFinishDate: values.targetFinishDate,
    sanctionedBudget: values.sanctionedBudget,
    certifiedSpent: 0,
    committedAmount: 0,
    plannedProgressPct: 0,
    actualProgressPct: 0,
    spi: 1,
    cpi: 1,
    status: "on-track",
    nextMilestoneEn: "Mobilization & Site Handover",
    nextMilestoneAr: "تجهيز الموقع والاستلام",
    nextMilestoneDate: values.startDate,
    pmName: "Er. Rajesh Verma, PMP",
  };
}

export function NewProjectDialog({
  open,
  onOpenChange,
  onCreate,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreate: (project: ProjectDto) => void;
}) {
  const {
    register,
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<CreateProjectInput>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- zod v4 coerce input/output typing bridges react-hook-form Resolver
    resolver: zodResolver(createProjectSchema) as any,
    defaultValues: {
      code: "DXB-NW-05",
      nameEn: "Dubai Creek Harbour Pier 4",
      nameAr: "مرسى خور دبي ٤",
      cityEn: "Dubai Creek",
      countryCode: "AE",
      currencyCode: "AED",
      sanctionedBudget: 95_000_000,
      startDate: "2026-12-01",
      targetFinishDate: "2028-02-28",
    },
  });

  const submitProject = (values: CreateProjectInput) => {
    const created = buildProjectDto(values);
    onCreate(created);
    toast.success(`Project ${created.code} created in mock store`);
    reset();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>New Construction Project</DialogTitle>
          <DialogDescription>
            Country pack defaults set currency, weekend calendar, and billing terminology.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(submitProject)} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <Label htmlFor="np-code">Project Code</Label>
            <Input id="np-code" {...register("code")} />
            {errors.code ? <span className="text-xs text-status-critical">{errors.code.message}</span> : null}
          </div>

          <div className="flex flex-col gap-1">
            <Label htmlFor="np-country">Country Pack</Label>
            <Controller
              name="countryCode"
              control={control}
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={(val) => {
                    const code = val as CountryCode;
                    field.onChange(code);
                    setValue("currencyCode", COUNTRY_PACKS[code].defaultCurrency);
                  }}
                >
                  <SelectTrigger id="np-country">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.values(COUNTRY_PACKS).map((pack) => (
                      <SelectItem key={pack.code} value={pack.code}>
                        {pack.nameEn} ({pack.defaultCurrency})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="flex flex-col gap-1 sm:col-span-2">
            <Label htmlFor="np-name-en">Project Name (English)</Label>
            <Input id="np-name-en" {...register("nameEn")} />
          </div>

          <div className="flex flex-col gap-1 sm:col-span-2">
            <Label htmlFor="np-name-ar">Project Name (Arabic)</Label>
            <Input id="np-name-ar" dir="rtl" {...register("nameAr")} />
          </div>

          <div className="flex flex-col gap-1">
            <Label htmlFor="np-city">City</Label>
            <Input id="np-city" {...register("cityEn")} />
          </div>

          <div className="flex flex-col gap-1">
            <Label htmlFor="np-budget">Sanctioned Budget</Label>
            <Input id="np-budget" type="number" step="0.001" {...register("sanctionedBudget")} />
          </div>

          <DialogFooter className="sm:col-span-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Project</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
