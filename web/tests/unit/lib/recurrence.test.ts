import { describe, it, expect, beforeEach, vi } from "vitest";
import type { RecurrenceRule, RecurrenceEndType } from "@/types/models";

// T125: Recurrence utility tests — RED phase
// Tests reference @/lib/recurrence which does NOT exist yet.
// All tests will fail at import time.

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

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

function addMonths(date: Date, months: number): Date {
  const result = new Date(date);
  result.setMonth(result.getMonth() + months);
  return result;
}

function addYears(date: Date, years: number): Date {
  const result = new Date(date);
  result.setFullYear(result.getFullYear() + years);
  return result;
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("Recurrence utilities (@/lib/recurrence)", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  // -----------------------------------------------------------------------
  // calculateNextDueDate
  // -----------------------------------------------------------------------

  describe("calculateNextDueDate", () => {
    it("daily recurrence: adds interval days to current date", async () => {
      const { calculateNextDueDate } = await import("@/lib/recurrence");

      const baseDate = new Date("2026-03-01T10:00:00Z");
      const rule: RecurrenceRule = { frequency: "daily", interval: 3 };

      const next = calculateNextDueDate(baseDate, rule);
      const expected = addDays(baseDate, 3);

      expect(sameDay(next, expected)).toBe(true);
    });

    it("weekly recurrence: adds interval * 7 days", async () => {
      const { calculateNextDueDate } = await import("@/lib/recurrence");

      const baseDate = new Date("2026-03-01T10:00:00Z");
      const rule: RecurrenceRule = { frequency: "weekly", interval: 2 };

      const next = calculateNextDueDate(baseDate, rule);
      const expected = addDays(baseDate, 2 * 7);

      expect(sameDay(next, expected)).toBe(true);
    });

    it("monthly recurrence: advances by interval months", async () => {
      const { calculateNextDueDate } = await import("@/lib/recurrence");

      const baseDate = new Date("2026-01-15T10:00:00Z");
      const rule: RecurrenceRule = { frequency: "monthly", interval: 1 };

      const next = calculateNextDueDate(baseDate, rule);
      const expected = addMonths(baseDate, 1);

      expect(sameDay(next, expected)).toBe(true);
    });

    it("yearly recurrence: advances by interval years", async () => {
      const { calculateNextDueDate } = await import("@/lib/recurrence");

      const baseDate = new Date("2026-06-10T10:00:00Z");
      const rule: RecurrenceRule = { frequency: "yearly", interval: 1 };

      const next = calculateNextDueDate(baseDate, rule);
      const expected = addYears(baseDate, 1);

      expect(sameDay(next, expected)).toBe(true);
    });
  });

  // -----------------------------------------------------------------------
  // shouldRecurrenceContinue
  // -----------------------------------------------------------------------

  describe("shouldRecurrenceContinue", () => {
    it('returns true for endType "never" (0)', async () => {
      const { shouldRecurrenceContinue } = await import("@/lib/recurrence");

      const rule: RecurrenceRule = { frequency: "daily", interval: 1 };
      const endType: RecurrenceEndType = 0; // never
      const nextDate = new Date("2099-12-31T00:00:00Z");

      const result = shouldRecurrenceContinue(rule, endType, undefined, nextDate);

      expect(result).toBe(true);
    });

    it('returns false for endType "onDate" (1) when next date is past end date', async () => {
      const { shouldRecurrenceContinue } = await import("@/lib/recurrence");

      const rule: RecurrenceRule = { frequency: "daily", interval: 1 };
      const endType: RecurrenceEndType = 1; // onDate
      const endValue = "2026-03-01T00:00:00Z"; // end date
      const nextDate = new Date("2026-03-15T00:00:00Z"); // past end date

      const result = shouldRecurrenceContinue(rule, endType, endValue, nextDate);

      expect(result).toBe(false);
    });

    it('returns false for endType "afterCount" (2) when count limit reached', async () => {
      const { shouldRecurrenceContinue } = await import("@/lib/recurrence");

      const rule: RecurrenceRule = { frequency: "weekly", interval: 1 };
      const endType: RecurrenceEndType = 2; // afterCount
      // endValue encodes the remaining count; "0" means limit reached
      const endValue = "0";
      const nextDate = new Date("2026-04-01T00:00:00Z");

      const result = shouldRecurrenceContinue(rule, endType, endValue, nextDate);

      expect(result).toBe(false);
    });
  });

  // -----------------------------------------------------------------------
  // serialize / deserialize round-trip
  // -----------------------------------------------------------------------

  describe("serializeRule / deserializeRule", () => {
    it("round-trip preserves rule", async () => {
      const { serializeRule, deserializeRule } = await import("@/lib/recurrence");

      const rule: RecurrenceRule = {
        frequency: "weekly",
        interval: 2,
        daysOfWeek: [1, 3, 5],
      };

      const json = serializeRule(rule);
      expect(typeof json).toBe("string");

      const restored = deserializeRule(json);
      expect(restored.frequency).toBe(rule.frequency);
      expect(restored.interval).toBe(rule.interval);
      expect(restored.daysOfWeek).toEqual(rule.daysOfWeek);
    });
  });
});
