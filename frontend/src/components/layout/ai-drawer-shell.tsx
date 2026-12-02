"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Bot } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { useUiStore } from "@/stores/ui-store";

export function AiDrawerShell({ children }: { children?: React.ReactNode }) {
  const tCommon = useTranslations("common");
  const { aiDrawerOpen, setAiDrawerOpen } = useUiStore();

  return (
    <Sheet open={aiDrawerOpen} onOpenChange={setAiDrawerOpen}>
      <SheetContent side="end" className="w-full max-w-md">
        <SheetHeader>
          <div className="flex items-center gap-2">
            <Bot className="size-4 text-primary" aria-hidden="true" />
            <SheetTitle>{tCommon("aiAssistant")}</SheetTitle>
          </div>
          <SheetDescription>
            <Badge variant="atRisk" className="mt-1">
              {tCommon("aiDraftNotice")}
            </Badge>
          </SheetDescription>
        </SheetHeader>
        <div className="flex flex-1 flex-col gap-3 overflow-y-auto text-xs text-muted-foreground">
          {children ?? (
            <p>
              Ask about critical path slippage, cost variance by WBS code, or regional calendar
              impacts. Interactive streaming & cited answers connect in Phase 13.
            </p>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
