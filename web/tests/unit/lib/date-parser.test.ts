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

function nextDayOfWeek(dayOfWeek: number): Date {
  const today = new Date();
  const currentDay = today.getDay();
  let daysUntil = dayOfWeek - currentDay;
  if (daysUntil <= 0) daysUntil += 7;
  return addDays(today, daysUntil);
}

describe("date-parser", () => {
  let parseNaturalDate: typeof import("@/lib/date-parser").parseNaturalDate;

  beforeEach(async () => {
    vi.resetModules();
    vi.clearAllMocks();
    const mod = await import("@/lib/date-parser");
    parseNaturalDate = mod.parseNaturalDate;
  });

  it("parses 'tomorrow' to tomorrow's date", () => {
    const result = parseNaturalDate("tomorrow");
    expect(result).not.toBeNull();
    expect(result!.text).toBe("tomorrow");
    expect(sameDay(result!.date, addDays(new Date(), 1))).toBe(true);
  });

  it("parses 'today' to today's date", () => {
    const result = parseNaturalDate("today");
    expect(result).not.toBeNull();
    expect(result!.text).toBe("today");
    expect(sameDay(result!.date, new Date())).toBe(true);
  });

  it("parses 'next Monday' to the next Monday from today", () => {
    const result = parseNaturalDate("next Monday");
    expect(result).not.toBeNull();
    expect(result!.text).toBe("next Monday");
    const expectedDate = nextDayOfWeek(1); // Monday = 1
    expect(sameDay(result!.date, expectedDate)).toBe(true);
  });

  it("parses 'next Friday' to the next Friday from today", () => {
    const result = parseNaturalDate("next Friday");
    expect(result).not.toBeNull();
    expect(result!.text).toBe("next Friday");
    const expectedDate = nextDayOfWeek(5); // Friday = 5
    expect(sameDay(result!.date, expectedDate)).toBe(true);
  });

  it("parses 'in 3 days' to 3 days from now", () => {
    const result = parseNaturalDate("in 3 days");
    expect(result).not.toBeNull();
    expect(result!.text).toBe("in 3 days");
    expect(sameDay(result!.date, addDays(new Date(), 3))).toBe(true);
  });

  it("parses 'in 1 week' to 7 days from now", () => {
    const result = parseNaturalDate("in 1 week");
    expect(result).not.toBeNull();
    expect(result!.text).toBe("in 1 week");
    expect(sameDay(result!.date, addDays(new Date(), 7))).toBe(true);
  });

  it("returns null for input with no recognizable date", () => {
    const result = parseNaturalDate("no date here");
    expect(result).toBeNull();
  });

  it("returns null for empty string", () => {
    const result = parseNaturalDate("");
    expect(result).toBeNull();
  });
});
