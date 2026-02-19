// Recurrence logic module (T136)

import type { RecurrenceRule, RecurrenceEndType } from "@/types/models";

/**
 * Calculate the next due date based on current date and recurrence rule.
 */
export function calculateNextDueDate(currentDate: Date, rule: RecurrenceRule): Date {
  const result = new Date(currentDate);

  switch (rule.frequency) {
    case "daily":
      result.setDate(result.getDate() + rule.interval);
      break;
    case "weekly":
      result.setDate(result.getDate() + rule.interval * 7);
      break;
    case "monthly":
      result.setMonth(result.getMonth() + rule.interval);
      break;
    case "yearly":
      result.setFullYear(result.getFullYear() + rule.interval);
      break;
  }

  return result;
}

/**
 * Determine whether a recurrence should continue based on end type/value.
 */
export function shouldRecurrenceContinue(
  rule: RecurrenceRule,
  endType: RecurrenceEndType,
  endValue: string | undefined,
  nextDate: Date,
): boolean {
  switch (endType) {
    case 0: // never
      return true;
    case 1: { // onDate
      const endDate = new Date(endValue!);
      return nextDate <= endDate;
    }
    case 2: { // afterCount
      const count = parseInt(endValue!, 10);
      return count > 0;
    }
    default:
      return true;
  }
}

/**
 * Serialize a RecurrenceRule to a JSON string.
 */
export function serializeRule(rule: RecurrenceRule): string {
  return JSON.stringify(rule);
}

/**
 * Deserialize a JSON string back to a RecurrenceRule.
 */
export function deserializeRule(json: string): RecurrenceRule {
  return JSON.parse(json) as RecurrenceRule;
}
