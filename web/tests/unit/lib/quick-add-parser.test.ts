import { describe, it, expect, beforeEach, vi } from "vitest";

function sameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

describe("quick-add-parser", () => {
  let parseQuickAdd: typeof import("@/lib/quick-add-parser").parseQuickAdd;

  beforeEach(async () => {
    vi.resetModules();
    vi.clearAllMocks();
    const mod = await import("@/lib/quick-add-parser");
    parseQuickAdd = mod.parseQuickAdd;
  });

  it("parses a plain title with no modifiers", () => {
    const result = parseQuickAdd("Buy groceries");
    expect(result.title).toBe("Buy groceries");
    expect(result.priority).toBeUndefined();
    expect(result.labelNames).toEqual([]);
    expect(result.projectName).toBeUndefined();
    expect(result.dueDate).toBeUndefined();
    expect(result.dueDateText).toBeUndefined();
  });

  it("parses priority !1", () => {
    const result = parseQuickAdd("Fix bug !1");
    expect(result.title).toBe("Fix bug");
    expect(result.priority).toBe(1);
  });

  it("parses priority !2", () => {
    const result = parseQuickAdd("Review PR !2");
    expect(result.title).toBe("Review PR");
    expect(result.priority).toBe(2);
  });

  it("parses priority !3", () => {
    const result = parseQuickAdd("Low priority task !3");
    expect(result.title).toBe("Low priority task");
    expect(result.priority).toBe(3);
  });

  it("parses a single label with @name", () => {
    const result = parseQuickAdd("Meeting notes @work");
    expect(result.title).toBe("Meeting notes");
    expect(result.labelNames).toEqual(["work"]);
  });

  it("parses multiple labels", () => {
    const result = parseQuickAdd("Task @work @urgent");
    expect(result.title).toBe("Task");
    expect(result.labelNames).toEqual(["work", "urgent"]);
  });

  it("parses a project with #name", () => {
    const result = parseQuickAdd("Design mockups #website");
    expect(result.title).toBe("Design mockups");
    expect(result.projectName).toBe("website");
  });

  it("parses a natural date like tomorrow", () => {
    const result = parseQuickAdd("Buy milk tomorrow");
    expect(result.title).toBe("Buy milk");
    expect(result.dueDateText).toBe("tomorrow");
    expect(result.dueDate).toBeDefined();
    expect(sameDay(result.dueDate!, addDays(new Date(), 1))).toBe(true);
  });

  it("parses a combined input with all modifiers", () => {
    const result = parseQuickAdd(
      "Buy groceries tomorrow !1 @shopping #personal"
    );
    expect(result.title).toBe("Buy groceries");
    expect(result.priority).toBe(1);
    expect(result.labelNames).toEqual(["shopping"]);
    expect(result.projectName).toBe("personal");
    expect(result.dueDateText).toBe("tomorrow");
    expect(result.dueDate).toBeDefined();
    expect(sameDay(result.dueDate!, addDays(new Date(), 1))).toBe(true);
  });
});
