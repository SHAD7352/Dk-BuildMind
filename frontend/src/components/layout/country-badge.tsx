import type { CountryCode } from "@/lib/format/currencies";
import { cn } from "@/lib/utils";

export function CountryBadge({
  countryCode,
  className,
}: {
  countryCode: CountryCode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-5 min-w-7 items-center justify-center rounded-sm border border-border bg-muted px-1.5 font-mono text-xs font-semibold text-foreground",
        className,
      )}
    >
      {countryCode}
    </span>
  );
}
