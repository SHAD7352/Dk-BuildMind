"use client";

import { Toaster as Sonner, type ToasterProps } from "sonner";
import { useTheme } from "@/providers/theme-provider";

export function Toaster(props: ToasterProps) {
  const { resolvedTheme } = useTheme();
  return (
    <Sonner
      theme={resolvedTheme}
      position="bottom-right"
      toastOptions={{
        classNames: {
          toast:
            "rounded-sm border border-border-strong bg-popover text-popover-foreground text-xs shadow-md",
          description: "text-xs text-muted-foreground",
          actionButton: "bg-primary text-primary-foreground text-xs",
          cancelButton: "bg-muted text-muted-foreground text-xs",
        },
      }}
      {...props}
    />
  );
}
