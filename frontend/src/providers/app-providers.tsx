"use client";

import * as React from "react";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryProvider } from "./query-provider";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <QueryProvider>
      <NuqsAdapter>
        <TooltipProvider delayDuration={200}>{children}</TooltipProvider>
      </NuqsAdapter>
    </QueryProvider>
  );
}
