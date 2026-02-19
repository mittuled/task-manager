import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

// T023: Tests for web EmptyState component — illustration, title, subtitle, action button, i18n keys (FR-095)

describe("EmptyState Component", () => {
  it("renders title text", async () => {
    const { EmptyState } = await import("@/components/ui/EmptyState");
    render(<EmptyState title="No tasks yet" subtitle="Create one" />);
    expect(screen.getByText("No tasks yet")).toBeDefined();
  });

  it("renders subtitle text", async () => {
    const { EmptyState } = await import("@/components/ui/EmptyState");
    render(<EmptyState title="Empty" subtitle="Nothing to show" />);
    expect(screen.getByText("Nothing to show")).toBeDefined();
  });

  it("renders action button when provided", async () => {
    const { EmptyState } = await import("@/components/ui/EmptyState");
    const onClick = vi.fn();
    render(
      <EmptyState
        title="Empty"
        subtitle="Nothing"
        actionLabel="Create Task"
        onAction={onClick}
      />
    );
    const button = screen.getByRole("button", { name: "Create Task" });
    expect(button).toBeDefined();
  });

  it("calls action handler when button clicked", async () => {
    const { EmptyState } = await import("@/components/ui/EmptyState");
    const onClick = vi.fn();
    render(
      <EmptyState
        title="Empty"
        subtitle="Nothing"
        actionLabel="Add"
        onAction={onClick}
      />
    );
    fireEvent.click(screen.getByRole("button", { name: "Add" }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("does not render action button when not provided", async () => {
    const { EmptyState } = await import("@/components/ui/EmptyState");
    render(<EmptyState title="Empty" subtitle="Nothing" />);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("renders illustration icon when provided", async () => {
    const { EmptyState } = await import("@/components/ui/EmptyState");
    render(
      <EmptyState title="Empty" subtitle="Nothing" icon="inbox" />
    );
    expect(screen.getByTestId("empty-state-icon")).toBeDefined();
  });
});
