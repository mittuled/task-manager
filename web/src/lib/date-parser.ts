export interface ParsedDate {
  date: Date;
  text: string;
}

const DAY_NAMES: Record<string, number> = {
  sunday: 0,
  monday: 1,
  tuesday: 2,
  wednesday: 3,
  thursday: 4,
  friday: 5,
  saturday: 6,
};

function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

export function parseNaturalDate(input: string): ParsedDate | null {
  const trimmed = input.trim().toLowerCase();

  if (!trimmed) return null;

  if (trimmed === "today") {
    return { date: startOfDay(new Date()), text: "today" };
  }

  if (trimmed === "tomorrow") {
    return { date: startOfDay(addDays(new Date(), 1)), text: "tomorrow" };
  }

  // "next Monday", "next Friday", etc.
  const nextDayMatch = trimmed.match(/^next\s+(\w+)$/);
  if (nextDayMatch) {
    const dayName = nextDayMatch[1];
    const targetDay = DAY_NAMES[dayName];
    if (targetDay !== undefined) {
      const today = new Date();
      const currentDay = today.getDay();
      let daysUntil = targetDay - currentDay;
      if (daysUntil <= 0) daysUntil += 7;
      // Preserve original casing from input
      const originalText = input.trim();
      return { date: startOfDay(addDays(today, daysUntil)), text: originalText };
    }
  }

  // "in N days"
  const inDaysMatch = trimmed.match(/^in\s+(\d+)\s+days?$/);
  if (inDaysMatch) {
    const n = parseInt(inDaysMatch[1], 10);
    return { date: startOfDay(addDays(new Date(), n)), text: input.trim() };
  }

  // "in N week(s)"
  const inWeeksMatch = trimmed.match(/^in\s+(\d+)\s+weeks?$/);
  if (inWeeksMatch) {
    const n = parseInt(inWeeksMatch[1], 10);
    return { date: startOfDay(addDays(new Date(), n * 7)), text: input.trim() };
  }

  return null;
}
