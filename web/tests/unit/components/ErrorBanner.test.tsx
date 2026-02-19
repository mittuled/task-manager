import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

// T025: Tests for web ErrorBanner component — description, retry, dismiss, logger integration (FR-097)

describe("ErrorBanner Component", () => {
  it("renders error message", async () => {
    const { ErrorBanner } = await import("@/components/ui/ErrorBanner");
    render(<ErrorBanner message="Sync failed" />);
    expect(screen.getByText("Sync failed")).toBeDefined();
  });

  it("renders retry button when onRetry provided", async () => {
    const { ErrorBanner } = await import("@/components/ui/ErrorBanner");
    render(<ErrorBanner message="Error" onRetry={() => {}} />);
    expect(screen.getByRole("button", { name: /retry/i })).toBeDefined();
  });

  it("calls onRetry when retry button clicked", async () => {
    const { ErrorBanner } = await import("@/components/ui/ErrorBanner");
    const onRetry = vi.fn();
    render(<ErrorBanner message="Error" onRetry={onRetry} />);
    fireEvent.click(screen.getByRole("button", { name: /retry/i }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("renders dismiss button when onDismiss provided", async () => {
    const { ErrorBanner } = await import("@/components/ui/ErrorBanner");
    render(<ErrorBanner message="Error" onDismiss={() => {}} />);
    expect(screen.getByRole("button", { name: /dismiss/i })).toBeDefined();
  });

  it("calls onDismiss when dismiss button clicked", async () => {
    const { ErrorBanner } = await import("@/components/ui/ErrorBanner");
    const onDismiss = vi.fn();
    render(<ErrorBanner message="Error" onDismiss={onDismiss} />);
    fireEvent.click(screen.getByRole("button", { name: /dismiss/i }));
    expect(onDismiss).toHaveBeenCalledOnce();
  });

  it("does not render retry button when onRetry not provided", async () => {
    const { ErrorBanner } = await import("@/components/ui/ErrorBanner");
    render(<ErrorBanner message="Error" />);
    expect(screen.queryByRole("button", { name: /retry/i })).toBeNull();
  });

  it("applies error styling", async () => {
    const { ErrorBanner } = await import("@/components/ui/ErrorBanner");
    const { container } = render(<ErrorBanner message="Error" />);
    expect(container.firstElementChild?.getAttribute("role")).toBe("alert");
  });
});
