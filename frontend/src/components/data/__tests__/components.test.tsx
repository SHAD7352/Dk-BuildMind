import "@testing-library/jest-dom/vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { type ColumnDef } from "@tanstack/react-table";
import { TooltipProvider } from "@/components/ui/tooltip";
import { DataTable, PlannedProgressBar, StatusChip, ErrorState, EmptyState } from "../index";

interface SampleRow {
  code: string;
  budget: number;
}

const columns: ColumnDef<SampleRow>[] = [
  { accessorKey: "code", header: "Code" },
  { accessorKey: "budget", header: "Budget" },
];

describe("shared data components", () => {
  it("renders PlannedProgressBar with accessible progressbar semantics", () => {
    render(
      <TooltipProvider>
        <PlannedProgressBar actualPct={62} plannedPct={64} />
      </TooltipProvider>,
    );
    const bar = screen.getByRole("progressbar");
    expect(bar).toHaveAttribute("aria-valuenow", "62");
    expect(screen.getByText(/Actual: 62%/)).toBeInTheDocument();
    expect(screen.getByText(/Planned: 64%/)).toBeInTheDocument();
  });

  it("renders StatusChip with icon and label", () => {
    render(<StatusChip status="critical" label="Critical Overrun" />);
    expect(screen.getByText("Critical Overrun")).toBeInTheDocument();
  });

  it("supports DataTable sorting, empty state, and error retry", () => {
    const onRetry = vi.fn();
    const { rerender } = render(
      <DataTable
        data={[
          { code: "B", budget: 200 },
          { code: "A", budget: 100 },
        ]}
        columns={columns}
      />,
    );

    const sortBtn = screen.getByRole("button", { name: "Code" });
    fireEvent.click(sortBtn);
    const cells = screen.getAllByRole("cell");
    expect(cells[0]).toHaveTextContent("A");

    rerender(
      <DataTable
        data={[]}
        columns={columns}
        emptyTitle="Nothing here"
        emptyDescription="Reset filters"
      />,
    );
    expect(screen.getByText("Nothing here")).toBeInTheDocument();

    rerender(<DataTable data={[]} columns={columns} error="Network failure" onRetry={onRetry} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Network failure");
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("renders standalone EmptyState and ErrorState", () => {
    render(
      <>
        <EmptyState title="Empty" description="No rows" />
        <ErrorState title="Failed" description="Try again" />
      </>,
    );
    expect(screen.getByText("Empty")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Failed");
  });
});
