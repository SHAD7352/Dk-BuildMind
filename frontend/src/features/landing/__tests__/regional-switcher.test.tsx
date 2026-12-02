import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it } from "vitest";
import enMessages from "@/i18n/messages/en.json";
import { RegionalSwitcher } from "../index";

describe("landing RegionalSwitcher", () => {
  it("switches country packs dynamically across UAE, Kuwait (3dp), and India", () => {
    render(
      <NextIntlClientProvider locale="en" messages={enMessages}>
        <RegionalSwitcher locale="en" />
      </NextIntlClientProvider>,
    );

    expect(screen.getByText("AED")).toBeInTheDocument();
    expect(screen.getByText("IPC")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /Kuwait/i }));
    expect(screen.getByText("KWD")).toBeInTheDocument();
    expect(
      screen.getByText((_, el) => el?.tagName === "DIV" && el.textContent === "Minor Units: 3"),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /India/i }));
    expect(screen.getByText("INR")).toBeInTheDocument();
    expect(screen.getByText("RA Bill")).toBeInTheDocument();
    expect(screen.getByText(/GSTIN/)).toBeInTheDocument();
  });
});
