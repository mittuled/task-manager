import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";

// T024: Tests for web Skeleton component — configurable rows and layout (FR-096)

describe("Skeleton Component", () => {
  it("renders default number of skeleton rows", async () => {
    const { Skeleton } = await import("@/components/ui/Skeleton");
    render(<Skeleton />);
    const rows = screen.getAllByTestId("skeleton-row");
    expect(rows.length).toBe(5);
  });

  it("renders custom number of rows", async () => {
    const { Skeleton } = await import("@/components/ui/Skeleton");
    render(<Skeleton rows={3} />);
    const rows = screen.getAllByTestId("skeleton-row");
    expect(rows.length).toBe(3);
  });

  it("renders zero rows when specified", async () => {
    const { Skeleton } = await import("@/components/ui/Skeleton");
    render(<Skeleton rows={0} />);
    const rows = screen.queryAllByTestId("skeleton-row");
    expect(rows.length).toBe(0);
  });

  it("applies animate-pulse class for loading effect", async () => {
    const { Skeleton } = await import("@/components/ui/Skeleton");
    const { container } = render(<Skeleton rows={1} />);
    const row = container.querySelector("[data-testid='skeleton-row']");
    expect(row?.className).toContain("animate-pulse");
  });

  it("accepts custom className", async () => {
    const { Skeleton } = await import("@/components/ui/Skeleton");
    const { container } = render(<Skeleton rows={1} className="custom-class" />);
    expect(container.firstElementChild?.className).toContain("custom-class");
  });
});
